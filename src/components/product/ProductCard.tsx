'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { ImageBox } from '@/components/ui/ImageBox';
import { Price } from '@/components/ui/Price';
import { Rating } from '@/components/ui/Rating';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { cn, getDiscountPercent } from '@/lib/utils';
import type { Product } from '@/types';

export interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const siteConfig = useSiteConfig();
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [heartPop, setHeartPop] = useState(false);

  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const activeColor = product.colors[selectedColorIdx] ?? {
    name: 'Default',
    hex: 'var(--color-primary)',
  };
  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const inStockSizes = product.sizes.filter((s) => s.inStock);
  const defaultSize = inStockSizes[0];
  const isLowStock =
    product.inStock &&
    product.totalStock <= (product.lowStockThreshold ?? 5);

  const primaryImage =
    activeColor.images?.[0] ||
    product.images[0] ||
    '/images/products/placeholder.jpg';
  const secondaryImage =
    activeColor.images?.[1] ||
    product.images[1] ||
    primaryImage;

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHeartPop(true);
    toggleWishlist(product.id, product.title);
    setTimeout(() => setHeartPop(false), 360);
  };

  const handleQuickAdd = (sizeLabel: string, stockCount?: number) => {
    addToCart({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: primaryImage,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      color: activeColor.name,
      colorHex: activeColor.hex,
      size: sizeLabel,
      quantity: 1,
      maxStock: stockCount ?? product.totalStock ?? 10,
    });
  };

  return (
    <article className="group relative flex flex-col">
      {/* 3:4 Editorial Image Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-theme bg-surface">
        <Link
          href={`/products/${product.slug}`}
          className="relative block h-full w-full"
          aria-label={product.title}
        >
          <ImageBox
            src={primaryImage}
            alt={product.title}
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="h-full w-full"
            imageClassName="object-top transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-0 motion-reduce:transition-none"
          />
          <ImageBox
            src={secondaryImage}
            alt={`${product.title} alternate view`}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="absolute inset-0 h-full w-full opacity-0 transition-all duration-500 ease-out group-hover:opacity-100 motion-reduce:transition-none"
            imageClassName="object-top scale-105 transition-transform duration-500 ease-out group-hover:scale-100 motion-reduce:transition-none"
          />
        </Link>

        {/* Top-left refined editorial tag (single tag, clean typography) */}
        {(product.isNew || product.isBestseller) && (
          <div className="pointer-events-none absolute left-2.5 top-2.5 z-10">
            <span
              className={cn(
                'inline-flex items-center px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] shadow-xs',
                product.isNew
                  ? 'bg-background/95 text-foreground'
                  : 'bg-primary text-primary-foreground'
              )}
            >
              {product.isNew ? 'New In' : 'Bestseller'}
            </span>
          </div>
        )}

        {/* Top-right Wishlist Heart with guaranteed solid white circular background */}
        {siteConfig.features.wishlist && (
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="absolute right-2.5 top-2.5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-background text-foreground shadow-editorial ring-1 ring-foreground/10 transition-transform duration-200 hover:scale-105 hover:text-primary"
          >
            <Heart
              className={cn(
                'h-4 w-4 transition-colors',
                wishlisted && 'fill-primary text-primary',
                heartPop && 'animate-heart-pop'
              )}
            />
          </button>
        )}

        {/* Subtle bottom-left discount pill when no hover action covers it */}
        {discount > 0 && (
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 transition-opacity duration-200 group-hover:opacity-0">
            <span className="inline-flex items-center rounded-full bg-sale px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-primary-foreground shadow-xs">
              {discount}% OFF
            </span>
          </div>
        )}

        {/* Quick-Add Slide-Up Bar */}
        {product.inStock && inStockSizes.length > 0 && (
          <div className="absolute inset-x-2.5 bottom-2.5 z-10 translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transition-none">
            {inStockSizes.length === 1 ? (
              <button
                type="button"
                onClick={() =>
                  handleQuickAdd(defaultSize.label, defaultSize.stockCount)
                }
                className="flex h-9 w-full items-center justify-center gap-2 rounded-btn bg-background px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground shadow-editorial transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Quick Add</span>
              </button>
            ) : (
              <div className="rounded-btn bg-background/95 p-2 shadow-editorial backdrop-blur-xs">
                <p className="mb-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Quick Add Size
                </p>
                <div className="flex flex-wrap justify-center gap-1">
                  {product.sizes.map((size) => (
                    <button
                      key={size.label}
                      type="button"
                      disabled={!size.inStock}
                      onClick={() =>
                        handleQuickAdd(size.label, size.stockCount)
                      }
                      className="min-w-[28px] rounded-theme border border-border px-1.5 py-1 text-[10px] font-medium text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through"
                    >
                      {size.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="mt-3 flex flex-1 flex-col space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            {product.attributes.fabric || product.category}
          </span>
          {siteConfig.features.reviews && (
            <Rating value={product.rating} count={product.reviewCount} />
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 text-sm font-medium leading-snug text-foreground hover:text-primary transition-colors"
        >
          {product.title}
        </Link>

        <Price
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          size="sm"
        />

        {/* Swatches + Low Stock Hint */}
        <div className="flex items-center justify-between pt-1.5 pb-1">
          {product.colors.length > 0 && (
            <div className="flex items-center gap-2 px-1 py-0.5">
              {product.colors.map((color, idx) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColorIdx(idx)}
                  aria-label={`Select color ${color.name}`}
                  title={color.name}
                  className={cn(
                    'h-4 w-4 rounded-full border transition-transform',
                    selectedColorIdx === idx
                      ? 'scale-105 border-foreground ring-1 ring-foreground ring-offset-1'
                      : 'border-border hover:scale-105'
                  )}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          )}

          {isLowStock && (
            <span className="text-[10px] font-semibold uppercase tracking-wider text-sale">
              Only {product.totalStock} left
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
