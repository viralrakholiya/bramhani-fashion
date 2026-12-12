'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence } from 'framer-motion';
import {
  Heart,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  User,
} from 'lucide-react';
import { Container } from '@/components/common/Container';
import { MegaMenu } from '@/components/layout/MegaMenu';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { useUIStore } from '@/store/ui';
import { cn } from '@/lib/utils';
import type { MenuItem } from '@/types';

export interface HeaderProps {
  menuItems: MenuItem[];
}

export function Header({ menuItems }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState<MenuItem | null>(null);
  const [failedLogoSrc, setFailedLogoSrc] = useState<string | null>(null);

  const openCart = useUIStore((s) => s.openCart);
  const openMobileMenu = useUIStore((s) => s.openMobileMenu);
  const openSearch = useUIStore((s) => s.openSearch);

  const { itemCount, lastAddedAt } = useCart();
  const { count: wishlistCount } = useWishlist();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 32);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const siteConfig = useSiteConfig();
  const isCenteredLogo = siteConfig.brand.logoPosition === 'center';
  const showLogoImage =
    Boolean(siteConfig.brand.logoLight) &&
    failedLogoSrc !== siteConfig.brand.logoLight;

  return (
    <header
      onMouseLeave={() => setActiveMegaMenu(null)}
      className={cn(
        'sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md transition-all duration-200',
        isScrolled ? 'shadow-card' : ''
      )}
    >
      <Container>
        <div
          className={cn(
            'flex items-center justify-between gap-4 transition-all duration-200',
            isScrolled ? 'h-16 sm:h-[72px]' : 'h-[72px] sm:h-24'
          )}
        >
          {/* Left cluster */}
          <div className="flex items-center gap-5 lg:flex-1">
            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-btn text-foreground hover:text-primary lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            {!isCenteredLogo && (
              <Link
                href="/"
                aria-label={siteConfig.brand.name}
                className="shrink-0"
              >
                {showLogoImage ? (
                  <Image
                    src={siteConfig.brand.logoLight}
                    alt={siteConfig.brand.name}
                    width={220}
                    height={48}
                    priority
                    onError={() => setFailedLogoSrc(siteConfig.brand.logoLight)}
                    className={cn(
                      'w-auto object-contain transition-all duration-200',
                      isScrolled ? 'h-9 sm:h-11' : 'h-10 sm:h-12'
                    )}
                  />
                ) : (
                  <span className="font-heading text-lg sm:text-xl font-semibold uppercase tracking-[0.16em] text-foreground">
                    {siteConfig.brand.name}
                  </span>
                )}
              </Link>
            )}

            <div className="hidden lg:flex items-center gap-5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              <Link
                href="/collections/new-arrivals"
                className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>New Arrivals</span>
              </Link>
              <Link
                href="/track-order"
                className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
              >
                <Package className="h-3.5 w-3.5" />
                <span>Track Order</span>
              </Link>
            </div>
          </div>

          {/* Center logo (when configured) */}
          {isCenteredLogo && (
            <div className="flex items-center justify-center lg:shrink-0">
              <Link href="/" aria-label={siteConfig.brand.name}>
                {showLogoImage ? (
                  <Image
                    src={siteConfig.brand.logoLight}
                    alt={siteConfig.brand.name}
                    width={260}
                    height={56}
                    priority
                    onError={() => setFailedLogoSrc(siteConfig.brand.logoLight)}
                    className={cn(
                      'w-auto object-contain transition-all duration-200',
                      isScrolled ? 'h-10 sm:h-12' : 'h-12 sm:h-14'
                    )}
                  />
                ) : (
                  <span className="font-heading text-lg sm:text-2xl font-semibold uppercase tracking-[0.16em] text-foreground">
                    {siteConfig.brand.name}
                  </span>
                )}
              </Link>
            </div>
          )}

          {/* Right Utility Icons */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 lg:flex-1">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search products"
              className="inline-flex h-10 w-10 items-center justify-center rounded-btn text-foreground hover:text-primary transition-colors"
            >
              <Search className="h-5 w-5" />
            </button>

            <Link
              href="/account/orders"
              aria-label="Account"
              className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-btn text-foreground hover:text-primary transition-colors"
            >
              <User className="h-5 w-5" />
            </Link>

            {siteConfig.features.wishlist && (
              <Link
                href="/wishlist"
                aria-label="Wishlist"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-btn text-foreground hover:text-primary transition-colors"
              >
                <Heart className="h-5 w-5" />
                {wishlistCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label="Shopping bag"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-btn text-foreground hover:text-primary transition-colors"
            >
              <ShoppingBag
                key={lastAddedAt}
                className={cn(
                  'h-5 w-5',
                  lastAddedAt > 0 && 'animate-cart-bump'
                )}
              />
              {itemCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Navigation Bar */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center justify-center gap-8 border-t border-border/60 py-2.5"
        >
          {menuItems.map((item) => {
            const hasMenu = Boolean(
              item.columns?.length || item.featuredImage
            );
            const isCompact =
              hasMenu &&
              (item.columns?.length ?? 0) <= 2 &&
              !item.featuredImage;
            const isOpen = activeMegaMenu?.id === item.id;

            return (
              <div
                key={item.id}
                className={isCompact ? 'relative' : undefined}
                onMouseEnter={() =>
                  setActiveMegaMenu(hasMenu ? item : null)
                }
              >
                <Link
                  href={item.href}
                  onClick={() => setActiveMegaMenu(null)}
                  data-active={isOpen}
                  className="nav-link-underline py-1 text-xs font-medium uppercase tracking-[0.16em] text-foreground hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>

                <AnimatePresence>
                  {isOpen && isCompact && (
                    <MegaMenu
                      item={item}
                      onClose={() => setActiveMegaMenu(null)}
                    />
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>
      </Container>

      <AnimatePresence>
        {activeMegaMenu &&
          !((activeMegaMenu.columns?.length ?? 0) <= 2 &&
            !activeMegaMenu.featuredImage) && (
            <MegaMenu
              item={activeMegaMenu}
              onClose={() => setActiveMegaMenu(null)}
            />
          )}
      </AnimatePresence>
    </header>
  );
}
