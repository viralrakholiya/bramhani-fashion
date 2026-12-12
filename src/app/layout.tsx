import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { getSiteConfig } from '@/config/site';
import { getTheme, themeToCssVariables } from '@/config/theme';
import { ToastViewport } from '@/components/ui/Toast';
import { buildMetadata } from '@/lib/seo';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-heading',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const currentSite = await getSiteConfig();
  return {
    ...buildMetadata({}, currentSite),
    title: {
      default: currentSite.defaultSeo.defaultTitle,
      template: currentSite.defaultSeo.titleTemplate,
    },
    icons: {
      icon: currentSite.brand.favicon || '/images/brand/favicon.ico',
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = await getTheme();
  const cssVars = themeToCssVariables(theme);

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable}`}
      style={cssVars as React.CSSProperties}
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased selection:bg-primary/15 selection:text-foreground">
        {children}
        <ToastViewport />
      </body>
    </html>
  );
}
