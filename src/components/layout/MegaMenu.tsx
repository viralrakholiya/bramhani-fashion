'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Badge } from '@/components/ui/Badge';
import { ImageBox } from '@/components/ui/ImageBox';
import type { MenuItem } from '@/types';

export interface MegaMenuProps {
  item: MenuItem;
  onClose: () => void;
}

export function MegaMenu({ item, onClose }: MegaMenuProps) {
  const columns = item.columns ?? [];
  if (!columns.length && !item.featuredImage) return null;

  const isCompact = columns.length <= 2 && !item.featuredImage;
  const colsGridClass =
    columns.length === 1
      ? 'grid-cols-1'
      : columns.length === 2
        ? 'grid-cols-2'
        : columns.length === 3
          ? 'grid-cols-2 lg:grid-cols-3'
          : 'grid-cols-2 lg:grid-cols-4';

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={
        isCompact
          ? 'absolute left-1/2 top-full z-50 pt-2.5 -translate-x-1/2'
          : 'absolute left-0 right-0 top-full z-40 border-b border-t border-border bg-background shadow-editorial'
      }
    >
      {isCompact ? (
        <div
          className={
            columns.length === 1
              ? 'min-w-[220px] rounded-theme border border-border bg-background p-5 shadow-editorial'
              : 'min-w-[400px] rounded-theme border border-border bg-background p-6 shadow-editorial'
          }
        >
          <div className={`grid gap-6 ${colsGridClass}`}>
            {columns.map((col) => (
              <div key={col.title} className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {col.title}
                </p>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        href={link.href}
                        onClick={onClose}
                        className="group inline-flex items-center gap-2 whitespace-nowrap text-sm text-foreground hover:text-primary transition-colors"
                      >
                        <span className="nav-link-underline">{link.label}</span>
                        {link.badge && (
                          <Badge variant="primary">{link.badge}</Badge>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <Container className="py-8">
          <div className="grid grid-cols-12 gap-8">
            <div
              className={
                item.featuredImage
                  ? 'col-span-8 grid grid-cols-2 lg:grid-cols-3 gap-8'
                  : `col-span-12 grid gap-8 ${colsGridClass}`
              }
            >
              {columns.map((col) => (
                <div key={col.title} className="space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    {col.title}
                  </p>
                  <ul className="space-y-2.5">
                    {col.links.map((link) => (
                      <li key={link.href + link.label}>
                        <Link
                          href={link.href}
                          onClick={onClose}
                          className="group inline-flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors"
                        >
                          <span className="nav-link-underline">
                            {link.label}
                          </span>
                          {link.badge && (
                            <Badge variant="primary">{link.badge}</Badge>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {item.featuredImage && (
              <div className="col-span-4">
                <Link
                  href={item.featuredImage.href}
                  onClick={onClose}
                  className="group block overflow-hidden rounded-theme border border-border bg-surface"
                >
                  <ImageBox
                    src={item.featuredImage.src}
                    alt={item.featuredImage.alt}
                    sizes="360px"
                    className="aspect-[4/3]"
                    imageClassName="object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
                        Curated Edit
                      </p>
                      <p className="font-heading text-base text-foreground">
                        {item.featuredImage.title}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                  </div>
                </Link>
              </div>
            )}
          </div>
        </Container>
      )}
    </motion.div>
  );
}
