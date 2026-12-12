import Link from 'next/link';
import { Award, CheckCircle2, MessageCircle, RefreshCw, Truck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ImageBox } from '@/components/ui/ImageBox';
import { getSiteConfig } from '@/config/site';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/types';

export interface CraftBannerProps {
  product: Product;
}

export async function CraftBanner({ product }: CraftBannerProps) {
  const currentSite = await getSiteConfig();
  const material = product.attributes.fabric || 'Quality Materials';
  const occasion = product.attributes.occasion || 'Everyday & Special Occasions';
  const pattern = product.attributes.pattern || 'Refined Finish';
  const freeThresholdLabel = formatPrice(
    currentSite.shipping.freeThreshold,
    currentSite.currency
  );

  const pillars = [
    {
      Icon: Award,
      title: 'Quality Checked',
      desc: 'Every item is carefully inspected for stitching and finish before dispatch.',
    },
    {
      Icon: Truck,
      title: 'Fast & Reliable Shipping',
      desc: `Free shipping on orders above ${freeThresholdLabel} (est. ${currentSite.shipping.defaultEstimatedDays || '4–6 business days'}).`,
    },
    {
      Icon: RefreshCw,
      title: 'Easy Returns & Exchanges',
      desc: 'Hassle-free returns and size exchanges on eligible orders.',
    },
    {
      Icon: MessageCircle,
      title: 'Customer Support',
      desc: `Reach our care team at ${currentSite.contact.email} for sizing or order help.`,
    },
  ];

  return (
    <section
      aria-label="Product Quality & Store Assurances"
      className="mt-16 space-y-10 border-t border-border pt-12"
    >
      {/* 4-Pillar Trust Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {pillars.map(({ Icon, title, desc }) => (
          <div
            key={title}
            className="flex items-start gap-3.5 rounded-theme border border-border bg-surface p-4"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-background text-primary">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
                {title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Editorial Craftsmanship Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-theme bg-foreground text-background shadow-editorial">
        {product.images[0] && (
          <ImageBox
            src={product.images[0]}
            alt={`${product.title} details`}
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="aspect-[4/3] lg:aspect-auto lg:min-h-[340px] lg:col-span-5 bg-background/5"
            imageClassName="object-cover object-center"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/30 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-foreground/20" />
          </ImageBox>
        )}

        <div
          className={
            product.images[0]
              ? 'lg:col-span-7 flex flex-col justify-center p-7 sm:p-10 lg:p-12 space-y-4'
              : 'lg:col-span-12 flex flex-col justify-center p-7 sm:p-10 lg:p-12 space-y-4'
          }
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            Craft &amp; Material · {material}
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-normal leading-snug text-background">
            Thoughtfully Crafted for {occasion}
          </h2>
          <p className="text-sm leading-relaxed text-background/80">
            Designed with {material.toLowerCase()} and {pattern.toLowerCase()}, this{' '}
            {product.category.toLowerCase()} balances lasting comfort with a
            clean, versatile silhouette from {currentSite.brand.name}.
          </p>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-background/90">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span>Comfortable, Breathable Construction</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-accent" />
              <span>Quality-Tested Materials &amp; Finish</span>
            </li>
          </ul>

          <div className="pt-2">
            <Link href={`/collections/${product.categorySlug}`}>
              <Button variant="inverted" size="md" className="font-semibold">
                Explore More {product.category}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
