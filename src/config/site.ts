import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { resolveImageUrl } from '@/lib/media';
import type {
  FeatureSettings,
  PaymentSettings,
  ShippingSettings,
  SiteSettings,
} from '@/../docs/admin-reference/settings';
import {
  siteConfig,
  type AnnouncementItem,
  type FooterColumn,
  type FooterSeoGroup,
  type SiteConfig,
  type SocialLink,
} from './site-defaults';

export * from './site-defaults';

function nonEmpty(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function numOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

const VALID_SOCIAL_PLATFORMS = new Set<SocialLink['platform']>([
  'instagram',
  'facebook',
  'pinterest',
  'youtube',
  'twitter',
]);

const getCachedSiteConfig = unstable_cache(
  async (): Promise<SiteConfig> => {
    const [settingsRows, footerMenus] = await Promise.all([
      prisma.setting.findMany({
        where: { key: { in: ['site', 'features', 'shipping', 'payments'] } },
        select: { key: true, value: true },
      }),
      prisma.menu.findMany({
        where: { name: { in: ['footer-1', 'footer-2', 'footer-3', 'footer-seo'] } },
        include: {
          items: {
            orderBy: { sortOrder: 'asc' },
          },
        },
      }),
    ]);

    const settingsByKey = new Map(settingsRows.map((r) => [r.key, r.value]));
    const rawSite = settingsByKey.get('site') as Partial<SiteSettings> | undefined;
    const rawFeatures = settingsByKey.get('features') as
      | Partial<FeatureSettings>
      | undefined;
    const rawShipping = settingsByKey.get('shipping') as
      | Partial<ShippingSettings>
      | undefined;
    const rawPayments = settingsByKey.get('payments') as
      | Partial<PaymentSettings>
      | undefined;

    const brandName = nonEmpty(rawSite?.brand?.name, siteConfig.brand.name);
    const brandTagline = nonEmpty(
      rawSite?.brand?.tagline,
      siteConfig.brand.tagline
    );
    const brandDescription = nonEmpty(
      rawSite?.brand?.description,
      siteConfig.brand.description
    );

    const brand: SiteConfig['brand'] = {
      name: brandName,
      shortName: nonEmpty(rawSite?.brand?.shortName, siteConfig.brand.shortName),
      tagline: brandTagline,
      description: brandDescription,
      logoLight: resolveImageUrl(
        rawSite?.brand?.logoLight,
        siteConfig.brand.logoLight
      ),
      logoDark: resolveImageUrl(
        rawSite?.brand?.logoDark,
        siteConfig.brand.logoDark
      ),
      favicon: resolveImageUrl(
        rawSite?.brand?.favicon,
        siteConfig.brand.favicon ?? '/images/brand/favicon.ico'
      ),
      ogImage: resolveImageUrl(
        rawSite?.brand?.ogImage,
        siteConfig.brand.ogImage
      ),
      logoPosition:
        rawSite?.brand?.logoPosition === 'left' ||
        rawSite?.brand?.logoPosition === 'center'
          ? rawSite.brand.logoPosition
          : siteConfig.brand.logoPosition,
    };

    const currency: SiteConfig['currency'] = {
      code: nonEmpty(rawSite?.currency?.code, siteConfig.currency.code),
      symbol: nonEmpty(rawSite?.currency?.symbol, siteConfig.currency.symbol),
      locale: nonEmpty(rawSite?.currency?.locale, siteConfig.currency.locale),
    };

    const contact: SiteConfig['contact'] = {
      email: nonEmpty(rawSite?.contact?.email, siteConfig.contact.email),
      phone: nonEmpty(rawSite?.contact?.phone, siteConfig.contact.phone),
      whatsappNumber: nonEmpty(
        rawSite?.contact?.whatsappNumber,
        siteConfig.contact.whatsappNumber
      ),
      whatsappPrefill: nonEmpty(
        rawSite?.contact?.whatsappPrefill,
        siteConfig.contact.whatsappPrefill
      ),
      address: nonEmpty(rawSite?.contact?.address, siteConfig.contact.address),
      hours: nonEmpty(rawSite?.contact?.hours, siteConfig.contact.hours),
    };

    const announcements: AnnouncementItem[] = Array.isArray(
      rawSite?.announcements
    )
      ? rawSite.announcements
          .filter(
            (a) =>
              a &&
              a.isActive !== false &&
              typeof a.text === 'string' &&
              a.text.trim()
          )
          .map((a) => ({
            id: a.id || a.text,
            text: a.text.trim(),
            href: a.href?.trim() || undefined,
          }))
      : siteConfig.announcements;

    const socialLinks: SocialLink[] = Array.isArray(rawSite?.socialLinks)
      ? rawSite.socialLinks
          .filter(
            (s) =>
              s &&
              VALID_SOCIAL_PLATFORMS.has(s.platform) &&
              typeof s.href === 'string' &&
              s.href.trim()
          )
          .map((s) => ({
            platform: s.platform,
            href: s.href.trim(),
            label: s.label?.trim() || s.platform,
          }))
      : siteConfig.socialLinks;

    const features: SiteConfig['features'] = {
      wishlist: rawFeatures?.wishlist ?? siteConfig.features.wishlist,
      reviews: rawFeatures?.reviews ?? siteConfig.features.reviews,
      pincodeChecker:
        rawFeatures?.pincodeChecker ?? siteConfig.features.pincodeChecker,
      whatsappButton:
        rawFeatures?.whatsappButton ?? siteConfig.features.whatsappButton,
      newsletter: rawFeatures?.newsletter ?? siteConfig.features.newsletter,
      blog: rawFeatures?.blog ?? siteConfig.features.blog,
      quickView: rawFeatures?.quickView ?? siteConfig.features.quickView,
    };

    const shipping: SiteConfig['shipping'] = {
      freeThreshold: numOr(
        rawShipping?.freeThreshold,
        siteConfig.shipping.freeThreshold
      ),
      standardFee: numOr(
        rawShipping?.standardFee,
        siteConfig.shipping.standardFee
      ),
      expressFee: numOr(
        rawShipping?.expressFee,
        siteConfig.shipping.expressFee
      ),
      codFee: numOr(rawShipping?.codFee, siteConfig.shipping.codFee),
      codEnabled: rawShipping?.codEnabled ?? siteConfig.shipping.codEnabled,
      defaultEstimatedDays: nonEmpty(
        rawShipping?.defaultEstimatedDays,
        siteConfig.shipping.defaultEstimatedDays ?? '4–6 business days'
      ),
    };

    const payments: SiteConfig['payments'] = {
      codEnabled:
        typeof rawPayments?.codEnabled === 'boolean'
          ? rawPayments.codEnabled
          : siteConfig.payments.codEnabled,
      onlineEnabled:
        typeof rawPayments?.onlineEnabled === 'boolean'
          ? rawPayments.onlineEnabled
          : siteConfig.payments.onlineEnabled,
      provider:
        rawPayments?.provider === 'razorpay' ||
        rawPayments?.provider === 'stripe' ||
        rawPayments?.provider === 'cashfree' ||
        rawPayments?.provider === 'phonepe' ||
        rawPayments?.provider === 'custom'
          ? rawPayments.provider
          : siteConfig.payments.provider,
      upiEnabled:
        typeof rawPayments?.upiEnabled === 'boolean'
          ? rawPayments.upiEnabled
          : siteConfig.payments.upiEnabled,
    };

    const footer1 = footerMenus.find((m) => m.name === 'footer-1');
    const footer2 = footerMenus.find((m) => m.name === 'footer-2');
    const footer3 = footerMenus.find((m) => m.name === 'footer-3');
    const footerSeoMenu = footerMenus.find((m) => m.name === 'footer-seo');

    const dbFooterColumns: FooterColumn[] = [];
    if (footer1?.items.length) {
      dbFooterColumns.push({
        title: 'Shop',
        links: footer1.items
          .filter((item) => item.parentId === null)
          .map((item) => ({
            label: item.label,
            href: item.link,
          })),
      });
    }
    if (footer2?.items.length) {
      dbFooterColumns.push({
        title: 'Customer Care',
        links: footer2.items
          .filter((item) => item.parentId === null)
          .map((item) => ({
            label: item.label,
            href: item.link,
          })),
      });
    }
    if (footer3?.items.length) {
      dbFooterColumns.push({
        title: 'Company',
        links: footer3.items
          .filter((item) => item.parentId === null)
          .map((item) => ({
            label: item.label,
            href: item.link,
          })),
      });
    }

    const dbFooterSeoGroups: FooterSeoGroup[] = [];
    if (footerSeoMenu?.items.length) {
      const roots = footerSeoMenu.items.filter((i) => i.parentId === null);
      for (const root of roots) {
        const children = footerSeoMenu.items.filter(
          (i) => i.parentId === root.id
        );
        if (children.length > 0) {
          dbFooterSeoGroups.push({
            title: root.label,
            links: children.map((c) => ({ label: c.label, href: c.link })),
          });
        }
      }
    }

    return {
      ...siteConfig,
      brand,
      currency,
      shipping,
      payments,
      contact,
      announcements,
      features,
      footerColumns:
        dbFooterColumns.length > 0 ? dbFooterColumns : siteConfig.footerColumns,
      footerSeoGroups:
        dbFooterSeoGroups.length > 0
          ? dbFooterSeoGroups
          : siteConfig.footerSeoGroups,
      socialLinks,
      defaultSeo: rawSite
        ? {
            titleTemplate: `%s | ${brandName}`,
            defaultTitle: brandTagline
              ? `${brandName} — ${brandTagline}`
              : brandName,
            defaultDescription: brandDescription,
          }
        : siteConfig.defaultSeo,
    };
  },
  ['store-site-config'],
  { tags: ['settings', 'menus'], revalidate: 3600 }
);

/**
 * Loads storefront configuration from Setting rows ("site", "features", "shipping")
 * and footer menus ("footer-1", "footer-2"), falling back to static `siteConfig`.
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    return await getCachedSiteConfig();
  } catch (err) {
    console.warn(
      '[site] Falling back to static siteConfig:',
      err instanceof Error ? err.message : err
    );
    return siteConfig;
  }
}
