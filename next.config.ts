import type { NextConfig } from 'next';

const productionImageHost = process.env.NEXT_PUBLIC_IMAGE_HOST?.trim();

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
      // Production image domain (set NEXT_PUBLIC_IMAGE_HOST in .env or add your CDN/admin domain below)
      ...(productionImageHost
        ? [
            {
              protocol: 'https' as const,
              hostname: productionImageHost,
              pathname: '/**',
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
