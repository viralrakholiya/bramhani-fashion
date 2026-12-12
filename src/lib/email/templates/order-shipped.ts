import type { SiteConfig } from '@/config/site-defaults';
import type { ThemeConfig } from '@/config/theme';
import { getSiteUrl } from '@/lib/seo';
import type { Order } from '@/types';
import { createEmailAssetResolver } from '../assets';
import {
  escapeHtml,
  renderAddressBlock,
  renderCtaButton,
  renderEmailLayout,
  renderOrderItemsTable,
  type EmailTemplatePayload,
} from './layout';

export function buildOrderShippedEmail(params: {
  order: Order;
  theme: ThemeConfig;
  site: SiteConfig;
}): EmailTemplatePayload {
  const { order, theme, site } = params;
  const c = theme.colors;
  const assets = createEmailAssetResolver();
  const trackUrl = `${getSiteUrl()}/track-order?order=${encodeURIComponent(order.orderNumber)}`;

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:14px;line-height:22px;color:${c.foreground};">
      Great news, ${escapeHtml(order.shippingAddress.fullName)}! Your order <strong>${escapeHtml(order.orderNumber)}</strong> from <strong>${escapeHtml(site.brand.name)}</strong> has been shipped.
    </p>
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:0 0 20px 0;background-color:${c.surface};border:1px solid ${c.accent};border-collapse:collapse;">
      <tr>
        <td style="padding:14px 16px;font-size:13px;line-height:22px;color:${c.foreground};">
          <div><strong>Status:</strong> Shipped</div>
          ${order.courier ? `<div><strong>Courier Partner:</strong> ${escapeHtml(order.courier)}</div>` : ''}
          ${order.trackingId ? `<div><strong>Tracking ID:</strong> <span style="font-family:monospace;font-weight:bold;">${escapeHtml(order.trackingId)}</span></div>` : ''}
          ${
            !order.courier && !order.trackingId
              ? `<div>Tracking details will update shortly on your order tracking page.</div>`
              : ''
          }
        </td>
      </tr>
    </table>
    ${renderOrderItemsTable(order, theme, site, assets.resolve)}
    ${renderAddressBlock(order, theme)}
    ${renderCtaButton({
      href: trackUrl,
      label: 'Track Shipment',
      theme,
    })}`;

  const text = [
    `${site.brand.name} — Your Order Has Shipped`,
    '',
    `Order Number: ${order.orderNumber}`,
    ...(order.courier ? [`Courier: ${order.courier}`] : []),
    ...(order.trackingId ? [`Tracking ID: ${order.trackingId}`] : []),
    `Track your order: ${trackUrl}`,
  ].join('\n');

  return {
    subject: `Your Order ${order.orderNumber} Has Shipped | ${site.brand.name}`,
    html: renderEmailLayout({
      theme,
      site,
      preheader: `Order ${order.orderNumber} is on its way${order.courier ? ` via ${order.courier}` : ''}.`,
      heading: 'Your order is on the way!',
      badgeText: `Order ${order.orderNumber} · Shipped`,
      bodyHtml,
      resolveAsset: assets.resolve,
    }),
    text,
    attachments: assets.attachments,
  };
}
