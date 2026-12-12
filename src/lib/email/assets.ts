import fs from 'node:fs';
import path from 'node:path';
import { getSiteUrl } from '@/lib/seo';

export interface EmailAttachment {
  filename: string;
  path: string;
  cid: string;
}

export type EmailAssetResolver = (url: string | null | undefined) => string;

const RASTER_IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
]);

const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;
const MAX_TOTAL_ATTACHMENT_BYTES = 8 * 1024 * 1024;

function stripQueryAndHash(url: string): string {
  return url.split('#')[0].split('?')[0].trim();
}

export function isSvgUrl(url: string | null | undefined): boolean {
  const clean = stripQueryAndHash(url ?? '').toLowerCase();
  return clean.endsWith('.svg') || clean.startsWith('data:image/svg+xml');
}

function isLocalhostUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '::1';
  } catch {
    return false;
  }
}

export function toAbsoluteEmailUrl(url: string | null | undefined): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed || isSvgUrl(trimmed)) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const base = getSiteUrl().replace(/\/+$/, '');
  return `${base}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

function resolveSafeFile(
  baseDir: string,
  relativePathname: string
): { path: string; size: number } | null {
  const cleaned = relativePathname.replace(/^\/+/, '');
  if (!cleaned) return null;

  const resolvedBase = path.resolve(baseDir);
  const candidate = path.resolve(resolvedBase, cleaned);
  if (!candidate.startsWith(resolvedBase + path.sep)) {
    return null;
  }

  const ext = path.extname(candidate).toLowerCase();
  if (!RASTER_IMAGE_EXTENSIONS.has(ext)) {
    return null;
  }

  try {
    const stat = fs.statSync(/*turbopackIgnore: true*/ candidate);
    if (!stat.isFile() || stat.size <= 0 || stat.size > MAX_ATTACHMENT_BYTES) {
      return null;
    }
    return { path: candidate, size: stat.size };
  } catch {
    return null;
  }
}

function findLocalAssetPath(
  rawUrl: string
): { path: string; size: number } | null {
  let pathname = '';
  let isAdminOrigin = false;

  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
    try {
      const parsed = new URL(rawUrl);
      pathname = decodeURIComponent(parsed.pathname);
      isAdminOrigin = parsed.pathname.startsWith('/uploads/');
    } catch {
      return null;
    }
  } else if (rawUrl.startsWith('/')) {
    try {
      pathname = decodeURIComponent(stripQueryAndHash(rawUrl));
      isAdminOrigin = pathname.startsWith('/uploads/');
    } catch {
      return null;
    }
  } else {
    return null;
  }

  const storePublicDir = path.join(process.cwd(), 'public');
  const adminPublicDir = path.resolve(process.cwd(), '../admin/public');

  const searchDirs = isAdminOrigin
    ? [adminPublicDir, storePublicDir]
    : [storePublicDir, adminPublicDir];

  for (const dir of searchDirs) {
    const found = resolveSafeFile(dir, pathname);
    if (found) return found;
  }

  return null;
}

/**
 * Resolves image URLs for transactional emails.
 * - Drops SVG URLs (blocked by Gmail/Outlook).
 * - Attaches local/localhost raster assets as inline CID attachments so images
 *   load cleanly in Gmail/Outlook during local development and when admin uploads
 *   are stored on localhost.
 */
export function createEmailAssetResolver(): {
  resolve: EmailAssetResolver;
  attachments: EmailAttachment[];
} {
  const attachments: EmailAttachment[] = [];
  const cidByFilePath = new Map<string, string>();
  let totalBytes = 0;

  const siteIsLocal = isLocalhostUrl(getSiteUrl());
  const preferLocalCid =
    process.env.NODE_ENV !== 'production' || siteIsLocal;

  const resolve: EmailAssetResolver = (url) => {
    const trimmed = (url ?? '').trim();
    if (!trimmed || isSvgUrl(trimmed)) {
      return '';
    }

    const isHttp =
      trimmed.startsWith('http://') || trimmed.startsWith('https://');
    const isLocalHttp = isHttp && isLocalhostUrl(trimmed);
    const shouldTryLocalCid = isLocalHttp || (trimmed.startsWith('/') && preferLocalCid);

    if (shouldTryLocalCid) {
      const asset = findLocalAssetPath(trimmed);
      if (asset) {
        const existingCid = cidByFilePath.get(asset.path);
        if (existingCid) {
          return `cid:${existingCid}`;
        }

        if (totalBytes + asset.size <= MAX_TOTAL_ATTACHMENT_BYTES) {
          const cid = `asset-${attachments.length + 1}@storefront.email`;
          attachments.push({
            filename: path.basename(asset.path),
            path: asset.path,
            cid,
          });
          cidByFilePath.set(asset.path, cid);
          totalBytes += asset.size;
          return `cid:${cid}`;
        }
      }

      if (isLocalHttp) {
        // Gmail/Outlook image proxies cannot reach localhost URLs.
        return '';
      }
    }

    return toAbsoluteEmailUrl(trimmed);
  };

  return { resolve, attachments };
}
