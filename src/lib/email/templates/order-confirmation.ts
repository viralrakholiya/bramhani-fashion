import type { SiteConfig } from '@/config/site-defaults';
import type { ThemeConfig } from '@/config/theme';
import { formatDate } from '@/lib/format';
import { getSiteUrl } from '@/lib/seo';
import type { Order } from '@/types';
import { createEmailAssetResolver } from '../assets';
import {
  escapeHtml,
  formatEmailPrice,
  renderAddressBlock,
  renderCtaButton,
  renderEmailLayout,
  renderOrderItemsTable,
  renderOrderMetaTable,
  type EmailTemplatePayload,
} from './layout';

export function buildOrderConfirmationEmail(params: {
  order: Order;
  theme: ThemeConfig;
  site: SiteConfig;
}): EmailTemplatePayload {
  const { order, theme, site } = params;
  const c = theme.colors;
  const assets = createEmailAssetResolver();
  const trackUrl = `${getSiteUrl()}/track-order?order=${encodeURIComponent(order.orderNumber)}`;
  const paymentLabel =
    order.paymentMethod === 'cod'
      ? 'Cash on Delivery (COD)'
      : `Online Payment (${order.paymentStatus === 'PAID' ? 'Paid' : order.paymentStatus || 'Pending'})`;
  const etaLabel = formatDate(order.estimatedDelivery, site.currency.locale);

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:14px;line-height:22px;color:${c.foreground};">
      Hi ${escapeHtml(order.shippingAddress.fullName)}, thank you for shopping with <strong>${escapeHtml(site.brand.name)}</strong>. We have received your order and will notify you as soon as it ships.
    </p>
    ${renderOrderMetaTable({ order, theme, locale: site.currency.locale })}
    ${renderOrderItemsTable(order, theme, site, assets.resolve)}
    ${renderAddressBlock(order, theme)}
    ${renderCtaButton({
      href: trackUrl,
      label: 'Track Your Order',
      theme,
    })}`;

  const itemsText = order.items
    .map(
      (i) =>
        `- ${i.title} (${i.color}, ${i.size}) x${i.quantity}: ${formatEmailPrice(i.price * i.quantity, site)}`
    )
    .join('\n');

  const addr = order.shippingAddress;
  const text = [
    `${site.brand.name} — Order Confirmation`,
    '',
    `Hi ${addr.fullName}, thank you for your order!`,
    `Order Number: ${order.orderNumber}`,
    `Payment Method: ${paymentLabel}`,
    `Estimated Delivery: ${etaLabel}`,
    '',
    'Items:',
    itemsText,
    '',
    `Subtotal: ${formatEmailPrice(order.subtotal, site)}`,
    ...(order.discount > 0
      ? [
          `Discount${order.couponCode ? ` (${order.couponCode})` : ''}: -${formatEmailPrice(order.discount, site)}`,
        ]
      : []),
    `Shipping: ${order.shippingFee === 0 ? 'FREE' : formatEmailPrice(order.shippingFee, site)}`,
    `Total: ${formatEmailPrice(order.total, site)}`,
    '',
    'Shipping Address:',
    `${addr.fullName}`,
    `${addr.addressLine1}${addr.addressLine2 ? `, ${addr.addressLine2}` : ''}`,
    `${addr.city}, ${addr.state} - ${addr.pincode}`,
    `Phone: ${addr.phone}`,
    '',
    `Track your order: ${trackUrl}`,
  ].join('\n');

  return {
    subject: `Order Confirmed — ${order.orderNumber} | ${site.brand.name}`,
    html: renderEmailLayout({
      theme,
      site,
      preheader: `Order ${order.orderNumber} received. Estimated delivery: ${etaLabel}.`,
      heading: `Thank you for your order, ${order.shippingAddress.fullName}!`,
      badgeText: `Order ${order.orderNumber}`,
      bodyHtml,
      resolveAsset: assets.resolve,
    }),
    text,
    attachments: assets.attachments,
  };
}
