import { siteConfig } from '@/config/site-defaults';

export interface FormatCurrencyOptions {
  code?: string;
  locale?: string;
}

export function formatPrice(
  amount: number,
  currency?: FormatCurrencyOptions
): string {
  const locale = currency?.locale?.trim() || siteConfig.currency.locale;
  const code = currency?.code?.trim() || siteConfig.currency.code;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${siteConfig.currency.symbol}${Math.round(amount).toLocaleString()}`;
  }
}

export function formatDate(dateString: string, locale?: string): string {
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return new Intl.DateTimeFormat(locale?.trim() || siteConfig.currency.locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}
