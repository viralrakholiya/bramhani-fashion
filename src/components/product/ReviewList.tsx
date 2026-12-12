'use client';

import { useState } from 'react';
import { Camera, CheckCircle2, MessageSquare } from 'lucide-react';
import { ImageBox } from '@/components/ui/ImageBox';
import { Modal } from '@/components/ui/Modal';
import { Rating } from '@/components/ui/Rating';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Review } from '@/types';

export interface ReviewListProps {
  reviews: Review[];
  average: number;
  totalCount: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export function ReviewList({
  reviews,
  average,
  totalCount,
  distribution,
}: ReviewListProps) {
  const siteConfig = useSiteConfig();
  const [filterMode, setFilterMode] = useState<'all' | 'photos'>('all');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  if (!siteConfig.features.reviews) return null;

  const reviewsWithImages = reviews.filter(
    (r) => Array.isArray(r.images) && r.images.length > 0
  );
  const allReviewPhotos = reviewsWithImages.flatMap((r) => r.images || []);
  const displayedReviews =
    filterMode === 'photos' ? reviewsWithImages : reviews;

  return (
    <section
      id="reviews"
      className="mt-16 border-t border-border pt-12"
      aria-label="Customer Reviews"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Rating Breakdown */}
        <div className="lg:col-span-4 space-y-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            Verified Feedback
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl text-foreground">
            Customer Reviews
          </h2>

          <div className="flex items-baseline gap-3">
            <span className="font-heading text-4xl text-foreground">
              {average.toFixed(1)}
            </span>
            <div>
              <Rating value={average} size="md" />
              <p className="mt-1 text-xs text-muted-foreground">
                Based on {totalCount} verified{' '}
                {totalCount === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {([5, 4, 3, 2, 1] as const).map((star) => {
              const count = distribution[star] || 0;
              const pct = totalCount > 0 ? (count / totalCount) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-8 text-muted-foreground">{star} ★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-muted-foreground">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Customer Photo Gallery Strip */}
          {allReviewPhotos.length > 0 && (
            <div className="space-y-2.5 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Customer Photos ({allReviewPhotos.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {allReviewPhotos.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setLightboxImage(src)}
                    className="relative h-16 w-12 overflow-hidden rounded-theme border border-border bg-surface hover:border-primary transition-colors"
                  >
                    <ImageBox
                      src={src}
                      alt={`Customer look ${idx + 1}`}
                      sizes="48px"
                      className="h-full w-full"
                      imageClassName="object-top"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Review Items + 2 View Options (All vs With Photos) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={cn(
                  'inline-flex items-center gap-2 rounded-btn border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors',
                  filterMode === 'all'
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground hover:border-foreground'
                )}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>All Reviews ({reviews.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setFilterMode('photos')}
                className={cn(
                  'inline-flex items-center gap-2 rounded-btn border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors',
                  filterMode === 'photos'
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground hover:border-foreground'
                )}
              >
                <Camera className="h-3.5 w-3.5" />
                <span>With Photos ({reviewsWithImages.length})</span>
              </button>
            </div>
          </div>

          {displayedReviews.length === 0 ? (
            <div className="rounded-theme border border-border bg-surface p-8 text-center">
              <p className="font-heading text-lg text-foreground">
                {filterMode === 'photos'
                  ? 'No photo reviews yet for this style'
                  : 'Be the first to review this piece'}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Customer impressions and photos uploaded via the store appear
                here once verified orders are delivered.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border border-b border-border">
              {displayedReviews.map((review) => (
                <article key={review.id} className="py-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Rating value={review.rating} />
                    <span className="text-xs text-muted-foreground">
                      {formatDate(review.createdAt, siteConfig.currency.locale)}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-foreground">
                    {review.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </p>

                  {review.images && review.images.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      {review.images.map((imgSrc, i) => (
                        <button
                          key={`${review.id}-img-${i}`}
                          type="button"
                          onClick={() => setLightboxImage(imgSrc)}
                          aria-label="Enlarge customer photo"
                          className="relative h-20 w-16 overflow-hidden rounded-theme border border-border bg-surface hover:border-primary transition-colors"
                        >
                          <ImageBox
                            src={imgSrc}
                            alt={`${review.author} review photo ${i + 1}`}
                            sizes="64px"
                            className="h-full w-full"
                            imageClassName="object-top"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {review.author} · {review.location}
                    </span>
                    {review.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-success">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified Buyer
                      </span>
                    )}
                    {review.sizePurchased && (
                      <span>Size: {review.sizePurchased}</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={Boolean(lightboxImage)}
        onClose={() => setLightboxImage(null)}
        title="Customer Review Photo"
        size="md"
      >
        {lightboxImage && (
          <ImageBox
            src={lightboxImage}
            alt="Customer uploaded review photo"
            sizes="520px"
            className="aspect-[3/4] w-full rounded-theme bg-surface"
            imageClassName="object-top"
          />
        )}
      </Modal>
    </section>
  );
}
