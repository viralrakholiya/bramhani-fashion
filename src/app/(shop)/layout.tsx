import { AnnouncementBar } from '@/components/layout/AnnouncementBar';
import { Header } from '@/components/layout/Header';
import { MobileMenu } from '@/components/layout/MobileMenu';
import { SearchOverlay } from '@/components/layout/SearchOverlay';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { SiteConfigProvider } from '@/components/providers/SiteConfigProvider';
import { getSiteConfig } from '@/config/site';
import { getCollections } from '@/services/collections';
import { getMenu } from '@/services/content';

export const dynamic = 'force-dynamic';

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [menuItems, currentSiteConfig, collections] = await Promise.all([
    getMenu(),
    getSiteConfig(),
    getCollections(),
  ]);

  const trendingQueries = collections
    .filter((c) => c.slug !== 'all')
    .slice(0, 6)
    .map((c) => c.title);

  return (
    <SiteConfigProvider config={currentSiteConfig}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-btn focus:bg-primary focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <div className="flex min-h-screen flex-col">
        <AnnouncementBar />
        <Header menuItems={menuItems} />
        <MobileMenu menuItems={menuItems} />
        <SearchOverlay trendingQueries={trendingQueries} />
        <CartDrawer />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <WhatsAppButton />
      </div>
    </SiteConfigProvider>
  );
}
