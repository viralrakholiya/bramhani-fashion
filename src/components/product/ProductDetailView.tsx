'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Share2, ShieldCheck, ShoppingBag, Zap } from 'lucide-react';
import { ProductGallery } from '@/components/product/ProductGallery';
import { VariantSelector } from '@/components/product/VariantSelector';
import { SizeChartModal } from '@/components/product/SizeChartModal';
import { PincodeChecker } from '@/components/product/PincodeChecker';
import { StickyAddToCart } from '@/components/product/StickyAddToCart';
import { Accordion } from '@/components/ui/Accordion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { Rating } from '@/components/ui/Rating';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import { useUIStore } from '@/store/ui';
import { formatPrice } from '@/lib/format';
import { cn, getDiscountPercent } from '@/lib/utils';
import type { Product } from '@/types';

export interface ProductDetailViewProps {
  product: Product;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const siteConfig = useSiteConfig();
  const router = useRouter();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const addToast = useUIStore((s) => s.addToast);

  const [selectedColor, setSelectedColor] = useState(
    product.colors[0] ?? { name: 'Standard', hex: 'var(--color-primary)' }
  );
  const firstAvailableSize =
    product.sizes.find((s) => s.inStock)?.label ??
    product.sizes[0]?.label ??
    '';
  const [selectedSize, setSelectedSize] = useState(firstAvailableSize);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState('');
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const selectedSizeObj = product.sizes.find((s) => s.label === selectedSize);
  const maxStock = selectedSizeObj?.stockCount ?? product.totalStock ?? 10;

  const validateAndBuildCartItem = () => {
    if (product.sizes.length > 0 && !selectedSize) {
      setSizeError('Please select a size before adding to bag');
      return null;
    }
    setSizeError('');
    return {
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image: selectedColor.images?.[0] || product.images[0],
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      color: selectedColor.name,
      colorHex: selectedColor.hex,
      size: selectedSize || 'Free Size',
      quantity,
      maxStock,
    };
  };

  const handleAddToCart = () => {
    const item = validateAndBuildCartItem();
    if (!item) return;
    addToCart(item);
  };

  const handleBuyNow = () => {
    const item = validateAndBuildCartItem();
    if (!item) return;
    addToCart(item, { openDrawer: false });
    router.push('/checkout');
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.title, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      addToast({
        title: 'Link copied',
        description: 'Product link copied to your clipboard.',
        variant: 'success',
      });
    } catch {
      addToast({
        title: 'Share',
        description: url,
      });
    }
  };

  const accordionItems = [
    {
      id: 'desc',
      title: 'Description & Craftsmanship',
      defaultOpen: true,
      content: (
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-foreground/85">
            {product.description}
          </p>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 border-t border-border/70 pt-4 text-xs">
            {Object.entries(product.attributes).map(([key, val]) =>
              val ? (
                <div
                  key={key}
                  className="flex items-baseline justify-between gap-4 border-b border-border/60 py-2"
                >
                  <dt className="shrink-0 uppercase tracking-wider text-muted-foreground">
                    {key.replace(/([A-Z])/g, ' $1')}
                  </dt>
                  <dd className="text-right font-medium text-foreground">
                    {val}
                  </dd>
                </div>
              ) : null
            )}
          </dl>
        </div>
      ),
    },
    {
      id: 'care',
      title: 'Fabric & Care',
      content: (
        <ul className="list-disc pl-4 space-y-1.5">
          {product.fabricAndCare.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      ),
    },
    {
      id: 'shipping',
      title: 'Shipping & Returns',
      content: (
        <ul className="list-disc pl-4 space-y-1.5">
          {product.shippingAndReturns.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Gallery */}
        <div className="lg:col-span-7">
          <ProductGallery
            images={selectedColor.images || product.images}
            title={product.title}
          />
        </div>

        {/* Right Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 border-b border-border pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                {product.category}
              </span>
              {product.isNew && <Badge variant="new">New Arrival</Badge>}
              {discount > 0 && <Badge variant="sale">Save {discount}%</Badge>}
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-normal leading-tight text-foreground">
              {product.title}
            </h1>

            {product.subtitle && (
              <p className="text-sm text-muted-foreground">{product.subtitle}</p>
            )}

            {siteConfig.features.reviews && (
              <a href="#reviews" className="inline-block pt-1">
                <Rating
                  value={product.rating}
                  count={product.reviewCount}
                  size="md"
                  showValue
                />
              </a>
            )}
          </div>

          <div className="space-y-1">
            <Price
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              size="lg"
            />
            <p className="text-xs text-muted-foreground">
              Inclusive of all taxes. Free shipping on orders above{' '}
              {formatPrice(siteConfig.shipping.freeThreshold, siteConfig.currency)}.
            </p>
          </div>

          <VariantSelector
            colors={product.colors}
            selectedColor={selectedColor}
            onSelectColor={setSelectedColor}
            sizes={product.sizes}
            selectedSize={selectedSize}
            onSelectSize={(size) => {
              setSelectedSize(size);
              setSizeError('');
            }}
            quantity={quantity}
            maxQuantity={maxStock}
            onQuantityChange={setQuantity}
            onOpenSizeChart={() => setIsSizeChartOpen(true)}
            sizeError={sizeError}
          />

          {/* Action Buttons */}
          <div className="space-y-3 pt-1">
            <div className="flex gap-3">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={!product.inStock}
                onClick={handleAddToCart}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{product.inStock ? 'Add to Bag' : 'Out of Stock'}</span>
              </Button>

              {siteConfig.features.wishlist && (
                <Button
                  variant="icon"
                  size="lg"
                  aria-label={
                    wishlisted ? 'Remove from wishlist' : 'Save to wishlist'
                  }
                  onClick={() => toggleWishlist(product.id, product.title)}
                >
                  <Heart
                    className={cn(
                      'h-5 w-5',
                      wishlisted && 'fill-primary text-primary'
                    )}
                  />
                </Button>
              )}

              <Button
                variant="icon"
                size="lg"
                aria-label="Share product"
                onClick={handleShare}
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>

            <Button
              variant="secondary"
              size="lg"
              fullWidth
              disabled={!product.inStock}
              onClick={handleBuyNow}
            >
              <Zap className="h-4 w-4" />
              <span>Buy It Now</span>
            </Button>
          </div>

          <PincodeChecker />

          <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
            <span>
              100% Authentic Craft · Quality-inspected at our studio before
              dispatch
            </span>
          </div>

          <Accordion items={accordionItems} />
        </div>
      </div>

      <SizeChartModal
        isOpen={isSizeChartOpen}
        onClose={() => setIsSizeChartOpen(false)}
        categorySlug={product.categorySlug}
      />

      <StickyAddToCart
        title={product.title}
        price={product.price}
        selectedSize={selectedSize}
        inStock={product.inStock}
        onAddToCart={handleAddToCart}
      />
    </>
  );
}
