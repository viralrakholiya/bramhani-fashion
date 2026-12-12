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

export function buildOwnerNewOrderEmail(params: {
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
      : `Online Payment (${order.paymentStatus || 'PENDING'})`;
  const etaLabel = formatDate(order.estimatedDelivery, site.currency.locale);

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:14px;line-height:22px;color:${c.foreground};">
      A new order has been placed on <strong>${escapeHtml(site.brand.name)}</strong>.
    </p>
    ${renderOrderMetaTable({
      order,
      theme,
      locale: site.currency.locale,
      includeCustomerPhone: true,
    })}
    ${renderOrderItemsTable(order, theme, site, assets.resolve)}
    ${renderAddressBlock(order, theme)}
    ${renderCtaButton({
      href: trackUrl,
      label: 'View Order Status',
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
    `New Order — ${site.brand.name}`,
    '',
    `Order Number: ${order.orderNumber}`,
    `Customer: ${addr.fullName}`,
    `Email: ${addr.email || 'N/A'}`,
    `Phone: ${addr.phone}`,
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
    `Track order: ${trackUrl}`,
  ].join('\n');

  return {
    subject: `New order ${order.orderNumber} (${formatEmailPrice(order.total, site)}) — ${site.brand.name}`,
    html: renderEmailLayout({
      theme,
      site,
      preheader: `New order ${order.orderNumber} from ${addr.fullName} (${addr.phone}).`,
      heading: `New Order: ${order.orderNumber}`,
      badgeText: 'Store Owner Notification',
      bodyHtml,
      resolveAsset: assets.resolve,
    }),
    text,
    attachments: assets.attachments,
  };
}
