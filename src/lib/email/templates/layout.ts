import type { SiteConfig } from '@/config/site-defaults';
import type { ThemeConfig } from '@/config/theme';
import { formatDate } from '@/lib/format';
import type { Order } from '@/types';
import {
  type EmailAssetResolver,
  type EmailAttachment,
  toAbsoluteEmailUrl,
} from '../assets';

export interface EmailTemplatePayload {
  subject: string;
  html: string;
  text: string;
  attachments?: EmailAttachment[];
}

export function escapeHtml(value: string | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export { toAbsoluteEmailUrl };

export function formatEmailPrice(amount: number, site: SiteConfig): string {
  return new Intl.NumberFormat(site.currency.locale, {
    style: 'currency',
    currency: site.currency.code,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function renderEmailLayout(params: {
  theme: ThemeConfig;
  site: SiteConfig;
  preheader: string;
  heading: string;
  badgeText?: string;
  bodyHtml: string;
  resolveAsset?: EmailAssetResolver;
}): string {
  const {
    theme,
    site,
    preheader,
    heading,
    badgeText,
    bodyHtml,
    resolveAsset = toAbsoluteEmailUrl,
  } = params;
  const c = theme.colors;
  const storeName = escapeHtml(site.brand.name);
  const logoUrl =
    resolveAsset(site.brand.logoDark) || resolveAsset(site.brand.logoLight);
  const contactEmail = escapeHtml(site.contact.email);
  const contactPhone = escapeHtml(site.contact.phone);
  const contactAddress = escapeHtml(site.contact.address);
  const contactHours = escapeHtml(site.contact.hours);

  const logoBlock = logoUrl
    ? `<img src="${escapeHtml(logoUrl)}" alt="${storeName}" height="32" style="display:inline-block;max-height:32px;width:auto;border:0;outline:none;text-decoration:none;margin-bottom:8px;" /><br />`
    : '';

  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:${c.surface};color:${c.foreground};font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <div style="display:none;font-size:1px;color:${c.surface};line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">${escapeHtml(preheader)}</div>
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:${c.surface};border-collapse:collapse;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="600" style="width:100%;max-width:600px;background-color:${c.background};border:1px solid ${c.border};border-collapse:collapse;">
          <tr>
            <td align="center" style="background-color:${c.primary};color:${c.primaryForeground};padding:24px 24px;text-align:center;">
              ${logoBlock}
              <span style="font-size:20px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${c.primaryForeground};">${storeName}</span>
              ${
                badgeText
                  ? `<div style="margin-top:8px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${c.primaryForeground};">${escapeHtml(badgeText)}</div>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding:28px 24px;background-color:${c.background};color:${c.foreground};">
              <h1 style="margin:0 0 16px 0;font-size:22px;line-height:28px;font-weight:bold;color:${c.foreground};">${escapeHtml(heading)}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td align="center" style="background-color:${c.muted};border-top:1px solid ${c.border};padding:20px 24px;font-size:12px;line-height:18px;color:${c.mutedForeground};text-align:center;">
              <div style="font-weight:bold;color:${c.foreground};margin-bottom:4px;">${storeName}</div>
              ${contactAddress ? `<div>${contactAddress}</div>` : ''}
              <div>${contactEmail}${contactPhone ? ` &middot; ${contactPhone}` : ''}</div>
              ${contactHours ? `<div style="margin-top:4px;">${contactHours}</div>` : ''}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderOrderMetaTable(params: {
  order: Order;
  theme: ThemeConfig;
  locale?: string;
  includeCustomerPhone?: boolean;
}): string {
  const { order, theme, locale, includeCustomerPhone = false } = params;
  const c = theme.colors;
  const paymentLabel =
    order.paymentMethod === 'cod'
      ? 'Cash on Delivery (COD)'
      : `Online Payment (${order.paymentStatus === 'PAID' ? 'Paid' : order.paymentStatus || 'Pending'})`;
  const etaLabel = formatDate(order.estimatedDelivery, locale);

  return `
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 20px 0;background-color:${c.surface};border:1px solid ${c.border};border-collapse:collapse;">
    <tr>
      <td style="padding:14px 16px;font-size:13px;line-height:22px;color:${c.foreground};">
        <div><strong>Order Number:</strong> ${escapeHtml(order.orderNumber)}</div>
        <div><strong>Payment Method:</strong> ${escapeHtml(paymentLabel)}</div>
        <div><strong>Estimated Delivery:</strong> ${escapeHtml(etaLabel)}</div>
        ${
          includeCustomerPhone
            ? `<div><strong>Customer Email:</strong> ${escapeHtml(order.shippingAddress.email || 'N/A')}</div>
               <div><strong>Customer Phone:</strong> ${escapeHtml(order.shippingAddress.phone)}</div>`
            : ''
        }
      </td>
    </tr>
  </table>`;
}

export function renderOrderItemsTable(
  order: Order,
  theme: ThemeConfig,
  site: SiteConfig,
  resolveAsset: EmailAssetResolver = toAbsoluteEmailUrl
): string {
  const c = theme.colors;
  const rowsHtml = order.items
    .map((item) => {
      const imgUrl =
        resolveAsset(item.image) ||
        resolveAsset('/images/products/placeholder.jpg');
      const details = [
        item.color ? `Color: ${escapeHtml(item.color)}` : '',
        item.size ? `Size: ${escapeHtml(item.size)}` : '',
      ]
        .filter(Boolean)
        .join(' &middot; ');

      const thumbCell = imgUrl
        ? `<td width="64" valign="top" style="padding:12px 10px 12px 0;border-bottom:1px solid ${c.border};">
            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.title)}" width="56" height="72" style="display:block;width:56px;height:72px;object-fit:cover;border:1px solid ${c.border};background-color:${c.surface};" />
          </td>`
        : '';

      return `
      <tr>
        ${thumbCell}
        <td valign="top" style="padding:12px 8px 12px 0;border-bottom:1px solid ${c.border};font-size:14px;line-height:20px;color:${c.foreground};">
          <div style="font-weight:bold;color:${c.foreground};">${escapeHtml(item.title)}</div>
          ${details ? `<div style="margin-top:4px;font-size:12px;color:${c.mutedForeground};">${details}</div>` : ''}
          <div style="margin-top:4px;font-size:12px;color:${c.mutedForeground};">Qty: ${item.quantity}</div>
        </td>
        <td width="110" valign="top" align="right" style="padding:12px 0;border-bottom:1px solid ${c.border};font-size:14px;font-weight:bold;color:${c.foreground};white-space:nowrap;">
          ${escapeHtml(formatEmailPrice(item.price * item.quantity, site))}
        </td>
      </tr>`;
    })
    .join('');

  return `
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 20px 0;border-top:1px solid ${c.border};border-collapse:collapse;">
    ${rowsHtml}
  </table>
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 20px 0;border-collapse:collapse;">
    <tr>
      <td style="padding:4px 0;font-size:13px;color:${c.mutedForeground};">Subtotal</td>
      <td align="right" style="padding:4px 0;font-size:13px;color:${c.foreground};">${escapeHtml(formatEmailPrice(order.subtotal, site))}</td>
    </tr>
    ${
      order.discount > 0
        ? `<tr>
            <td style="padding:4px 0;font-size:13px;color:${c.success};">Discount${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ''}</td>
            <td align="right" style="padding:4px 0;font-size:13px;color:${c.success};">&minus;${escapeHtml(formatEmailPrice(order.discount, site))}</td>
          </tr>`
        : ''
    }
    <tr>
      <td style="padding:4px 0 10px 0;font-size:13px;color:${c.mutedForeground};">Shipping</td>
      <td align="right" style="padding:4px 0 10px 0;font-size:13px;color:${c.foreground};">${order.shippingFee === 0 ? 'FREE' : escapeHtml(formatEmailPrice(order.shippingFee, site))}</td>
    </tr>
    <tr>
      <td style="padding:12px 0 0 0;border-top:2px solid ${c.border};font-size:15px;font-weight:bold;color:${c.foreground};">Total</td>
      <td align="right" style="padding:12px 0 0 0;border-top:2px solid ${c.border};font-size:15px;font-weight:bold;color:${c.primary};">${escapeHtml(formatEmailPrice(order.total, site))}</td>
    </tr>
  </table>`;
}

export function renderAddressBlock(order: Order, theme: ThemeConfig): string {
  const c = theme.colors;
  const addr = order.shippingAddress;
  return `
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 20px 0;background-color:${c.surface};border:1px solid ${c.border};border-collapse:collapse;">
    <tr>
      <td style="padding:14px 16px;font-size:13px;line-height:20px;color:${c.foreground};">
        <div style="font-size:11px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:${c.mutedForeground};margin-bottom:6px;">Shipping Address</div>
        <div style="font-weight:bold;">${escapeHtml(addr.fullName)}</div>
        <div>${escapeHtml(addr.addressLine1)}${addr.addressLine2 ? `, ${escapeHtml(addr.addressLine2)}` : ''}</div>
        <div>${escapeHtml(addr.city)}, ${escapeHtml(addr.state)} &ndash; ${escapeHtml(addr.pincode)}</div>
        <div>Phone: ${escapeHtml(addr.phone)}</div>
      </td>
    </tr>
  </table>`;
}

export function renderCtaButton(params: {
  href: string;
  label: string;
  theme: ThemeConfig;
}): string {
  const { href, label, theme } = params;
  const c = theme.colors;
  return `
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:24px 0 8px 0;border-collapse:collapse;">
    <tr>
      <td align="center">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
          <tr>
            <td align="center" style="background-color:${c.primary};padding:12px 26px;">
              <a href="${escapeHtml(href)}" target="_blank" style="display:inline-block;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:${c.primaryForeground};text-decoration:none;">${escapeHtml(label)}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`;
}
