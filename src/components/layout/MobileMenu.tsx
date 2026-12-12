'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Heart, MapPin, User } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { useUIStore } from '@/store/ui';
import { cn } from '@/lib/utils';
import type { MenuItem } from '@/types';

export interface MobileMenuProps {
  menuItems: MenuItem[];
}

export function MobileMenu({ menuItems }: MobileMenuProps) {
  const siteConfig = useSiteConfig();
  const isOpen = useUIStore((s) => s.isMobileMenuOpen);
  const close = useUIStore((s) => s.closeMobileMenu);
  const deliveryPincode = useUIStore((s) => s.deliveryPincode);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <Drawer
      isOpen={isOpen}
      onClose={close}
      position="left"
      title={siteConfig.brand.name}
    >
      <div className="flex flex-col divide-y divide-border">
        <nav aria-label="Mobile navigation" className="divide-y divide-border">
          {menuItems.map((item) => {
            const hasChildren = Boolean(item.columns?.length);
            const isExpanded = expandedId === item.id;

            return (
              <div key={item.id} className="px-5 py-3.5">
                <div className="flex items-center justify-between">
                  <Link
                    href={item.href}
                    onClick={close}
                    className="text-sm font-medium uppercase tracking-[0.12em] text-foreground hover:text-primary"
                  >
                    {item.label}
                  </Link>
                  {hasChildren && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : item.id)
                      }
                      aria-expanded={isExpanded}
                      aria-label={`Toggle ${item.label} submenu`}
                      className="p-1 text-muted-foreground hover:text-primary"
                    >
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 transition-transform duration-200',
                          isExpanded && 'rotate-180 text-primary'
                        )}
                      />
                    </button>
                  )}
                </div>

                {hasChildren && isExpanded && (
                  <div className="mt-3 space-y-4 border-l border-border pl-4">
                    {item.columns?.map((col) => (
                      <div key={col.title} className="space-y-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                          {col.title}
                        </p>
                        <ul className="space-y-1.5">
                          {col.links.map((link) => (
                            <li key={link.href + link.label}>
                              <Link
                                href={link.href}
                                onClick={close}
                                className="block py-0.5 text-sm text-foreground/85 hover:text-primary"
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="space-y-3 bg-surface px-5 py-5">
          <Link
            href="/account/orders"
            onClick={close}
            className="flex items-center gap-3 text-sm text-foreground hover:text-primary"
          >
            <User className="h-4 w-4" />
            <span>Account & Orders</span>
          </Link>
          {siteConfig.features.wishlist && (
            <Link
              href="/wishlist"
              onClick={close}
              className="flex items-center gap-3 text-sm text-foreground hover:text-primary"
            >
              <Heart className="h-4 w-4" />
              <span>Saved Wishlist</span>
            </Link>
          )}
          <Link
            href="/track-order"
            onClick={close}
            className="flex items-center gap-3 text-sm text-foreground hover:text-primary"
          >
            <MapPin className="h-4 w-4" />
            <span>
              {deliveryPincode
                ? `Delivering to ${deliveryPincode}`
                : 'Track Your Order'}
            </span>
          </Link>
        </div>
      </div>
    </Drawer>
  );
}
