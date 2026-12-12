import nodemailer from 'nodemailer';
import { getSiteConfig, type SiteConfig } from '@/config/site';
import { getTheme, type ThemeConfig } from '@/config/theme';
import type { Order } from '@/types';
import type { EmailAttachment } from './assets';
import { buildOrderConfirmationEmail } from './templates/order-confirmation';
import { buildOrderShippedEmail } from './templates/order-shipped';
import { buildOwnerNewOrderEmail } from './templates/owner-new-order';

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  fromName?: string;
  attachments?: EmailAttachment[];
}

export interface SendEmailResult {
  ok: boolean;
  skipped?: boolean;
  error?: string;
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || '';
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || '';
  const fromName = process.env.EMAIL_FROM_NAME?.trim() || '';

  return { host, port, user, pass, fromName };
}

function formatFromHeader(fromName: string, fromEmail: string): string {
  const safeName = fromName.replace(/["\r\n]/g, '').trim();
  return safeName ? `"${safeName}" <${fromEmail}>` : fromEmail;
}

export async function sendMail(input: SendEmailInput): Promise<SendEmailResult> {
  try {
    const to = input.to.replace(/[\r\n]+/g, '').trim();
    if (!to) {
      return { ok: false, skipped: true, error: 'Recipient email is missing.' };
    }
    const safeSubject = input.subject.replace(/[\r\n]+/g, ' ').trim();

    const { host, port, user, pass, fromName } = getSmtpConfig();
    if (!host || !user || !pass) {
      console.warn('[email] SMTP settings not configured; skipping email.');
      return { ok: false, skipped: true, error: 'SMTP settings not configured.' };
    }

    const transporter = nodemailer.createTransport({
      host,
      port: Number.isFinite(port) && port > 0 ? port : 587,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });

    const senderName = fromName || input.fromName || '';
    await transporter.sendMail({
      from: formatFromHeader(senderName, user),
      to,
      subject: safeSubject,
      html: input.html,
      text: input.text,
      attachments: input.attachments?.length ? input.attachments : undefined,
    });

    return { ok: true };
  } catch (err) {
    console.warn(
      '[email] Failed to send email:',
      err instanceof Error ? err.message : 'Send failed'
    );
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to send email.',
    };
  }
}

export async function sendOrderCreatedEmails(order: Order): Promise<void> {
  try {
    const [theme, site] = await Promise.all([getTheme(), getSiteConfig()]);
    const tasks: Promise<unknown>[] = [];

    const customerEmail = order.shippingAddress.email?.trim();
    if (customerEmail) {
      const customerPayload = buildOrderConfirmationEmail({
        order,
        theme,
        site,
      });
      tasks.push(
        sendMail({
          to: customerEmail,
          fromName: site.brand.name,
          ...customerPayload,
        })
      );
    }

    const ownerEmail =
      process.env.OWNER_NOTIFY_EMAIL?.trim() || site.contact.email?.trim();
    if (ownerEmail) {
      const ownerPayload = buildOwnerNewOrderEmail({
        order,
        theme,
        site,
      });
      tasks.push(
        sendMail({
          to: ownerEmail,
          fromName: site.brand.name,
          ...ownerPayload,
        })
      );
    }

    await Promise.allSettled(tasks);
  } catch (err) {
    console.warn(
      '[email] Order email dispatch failed:',
      err instanceof Error ? err.message : 'Unknown error'
    );
  }
}

export async function sendOrderShippedEmail(order: Order): Promise<{
  ok: boolean;
}> {
  try {
    const customerEmail = order.shippingAddress.email?.trim();
    if (!customerEmail) {
      return { ok: false };
    }

    const [theme, site] = await Promise.all([getTheme(), getSiteConfig()]);
    const payload = buildOrderShippedEmail({ order, theme, site });
    const res = await sendMail({
      to: customerEmail,
      fromName: site.brand.name,
      ...payload,
    });
    return { ok: res.ok };
  } catch (err) {
    console.warn(
      '[email] Shipped email dispatch failed:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    return { ok: false };
  }
}

export async function sendSampleOrderEmail(to: string): Promise<SendEmailResult> {
  const [theme, site] = await Promise.all([getTheme(), getSiteConfig()]);
  const sampleOrder = buildSampleOrder(site, theme);
  const payload = buildOrderConfirmationEmail({
    order: {
      ...sampleOrder,
      shippingAddress: {
        ...sampleOrder.shippingAddress,
        email: to,
      },
    },
    theme,
    site,
  });

  return sendMail({
    to,
    fromName: site.brand.name,
    subject: `[Test] ${payload.subject}`,
    html: payload.html,
    text: payload.text,
    attachments: payload.attachments,
  });
}

function buildSampleOrder(site: SiteConfig, theme: ThemeConfig): Order {
  const eta = new Date();
  eta.setDate(eta.getDate() + 4);

  return {
    id: 'sample-test-order',
    orderNumber: 'ORD-TEST-1001',
    createdAt: new Date().toISOString(),
    items: [
      {
        id: 'sample-item-1',
        productId: 'sample-prod-1',
        slug: 'sample-product',
        title: 'Sample Signature Apparel Item',
        image: '/images/products/placeholder.jpg',
        price: 2499,
        color: 'Classic',
        colorHex: theme.colors.primary,
        size: 'M',
        quantity: 1,
        maxStock: 5,
      },
    ],
    shippingAddress: {
      fullName: 'Test Customer',
      phone: '9876543210',
      email: site.contact.email,
      pincode: '400001',
      addressLine1: '101 Sample Street, Commerce Park',
      city: 'Mumbai',
      state: 'Maharashtra',
    },
    shippingMethod: 'standard',
    paymentMethod: 'cod',
    paymentStatus: 'PENDING',
    subtotal: 2499,
    discount: 0,
    shippingFee: 0,
    total: 2499,
    status: 'confirmed',
    estimatedDelivery: eta.toISOString().split('T')[0],
    timeline: [],
  };
}
