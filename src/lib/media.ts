const DEFAULT_ADMIN_URL = 'http://localhost:3001';

export function getAdminBaseUrl(): string {
  const raw =
    process.env.ADMIN_URL ||
    process.env.NEXT_PUBLIC_ADMIN_URL ||
    DEFAULT_ADMIN_URL;
  return raw.trim().replace(/\/+$/, '');
}

/**
 * Resolves image URLs stored by the admin (e.g. `/uploads/...`) to the admin
 * origin so Next.js Image optimization fetches them via `images.remotePatterns`.
 * Local storefront assets (`/images/...`) and absolute URLs are returned as-is.
 */
export function resolveImageUrl(url: string | null | undefined, fallback = ''): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads/')) {
    return `${getAdminBaseUrl()}${trimmed}`;
  }
  return trimmed;
}
