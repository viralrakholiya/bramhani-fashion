import type { NextConfig } from 'next';

function extractHostPattern(raw: string): { protocol: 'http' | 'https'; hostname: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const withProto = trimmed.includes('://') ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProto);
    const hostname = parsed.hostname.trim();
    if (!hostname) return null;
    return {
      protocol: parsed.protocol === 'http:' ? 'http' : 'https',
      hostname,
    };
  } catch {
    return null;
  }
}

const rawImageHosts = [
  process.env.ADMIN_URL,
  process.env.NEXT_PUBLIC_ADMIN_URL,
  ...(process.env.NEXT_PUBLIC_IMAGE_HOST?.split(',') ?? []),
].filter((v): v is string => Boolean(v && v.trim()));

const dynamicRemotePatterns = Array.from(
  new Map(
    rawImageHosts
      .map(extractHostPattern)
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .map((item) => [
        `${item.protocol}://${item.hostname}`,
        {
          protocol: item.protocol,
          hostname: item.hostname,
          pathname: '/**',
        },
      ])
  ).values()
);

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowLocalIP: process.env.NODE_ENV === 'development',
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    formats: ['image/avif', 'image/webp'],
    localPatterns: [
      {
        pathname: '/images/**',
      },
      {
        pathname: '/uploads/**',
      },
    ],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3001',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: '*.public.blob.vercel-storage.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
      ...dynamicRemotePatterns,
    ],
  },
};

export default nextConfig;
