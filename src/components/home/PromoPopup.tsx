'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ImageBox } from '@/components/ui/ImageBox';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { newsletterSchema, type NewsletterFormValues } from '@/lib/validators';
import { useUIStore } from '@/store/ui';

const emptySubscribe = () => () => {};
const popupState = { dismissed: false };

function markPopupDismissed() {
  popupState.dismissed = true;
}

export interface PromoPopupBannerData {
  title?: string;
  subtitle?: string;
  image?: string;
  ctaText?: string;
}

export interface PromoPopupProps {
  banner?: PromoPopupBannerData;
}

export function PromoPopup({ banner }: PromoPopupProps) {
  const siteConfig = useSiteConfig();
  const addToast = useUIStore((s) => s.addToast);
  const [isOpen, setIsOpen] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterFormValues>({
    resolver: zodResolver(newsletterSchema),
  });

  useEffect(() => {
    if (popupState.dismissed || !siteConfig.features.newsletter) return;

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 2500);

    return () => clearTimeout(timer);
  }, [siteConfig.features.newsletter]);

  const handleClose = () => {
    markPopupDismissed();
    setIsOpen(false);
  };

  const onSubmit = async (data: NewsletterFormValues) => {
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Unable to subscribe.');
      }

      setSubscribed(true);
      markPopupDismissed();
      reset();
      addToast({
        title: 'Subscribed successfully',
        description: `${data.email} added to store updates.`,
        variant: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Subscription failed',
        description:
          err instanceof Error ? err.message : 'Please check your email.',
        variant: 'error',
      });
    }
  };

  if (!mounted || !siteConfig.features.newsletter) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Subscribe for Updates"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-foreground/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 grid w-full max-w-3xl grid-cols-1 md:grid-cols-12 overflow-hidden rounded-theme border border-border bg-background shadow-editorial"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close popup"
              className="absolute right-3 top-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-card hover:text-primary"
            >
              <X className="h-4 w-4" />
            </button>

            <ImageBox
              src={banner?.image || '/images/products/placeholder.jpg'}
              alt={banner?.title || siteConfig.brand.name}
              sizes="300px"
              className="hidden md:block md:col-span-5 min-h-[360px] bg-surface"
              imageClassName="object-top"
            />

            <div className="md:col-span-7 flex flex-col justify-center p-7 sm:p-9 space-y-5">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{siteConfig.brand.name}</span>
              </div>

              <h2 className="font-heading text-2xl sm:text-3xl font-medium leading-tight text-foreground">
                {banner?.title || 'Subscribe for New Arrivals & Store Updates'}
              </h2>

              <p className="text-sm leading-relaxed text-muted-foreground">
                {banner?.subtitle ||
                  'Be the first to know about new seasonal collections, restocks, and curated wardrobe edits delivered to your inbox.'}
              </p>

              {subscribed ? (
                <div className="flex items-center gap-2.5 rounded-theme border border-success/30 bg-success/5 px-4 py-3 text-sm font-medium text-success">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    You&apos;re subscribed! Watch your inbox for our latest
                    updates.
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-3 pt-1"
                >
                  <div>
                    <input
                      type="email"
                      aria-label="Email address"
                      placeholder="Enter your email address"
                      {...register('email')}
                      className="h-11 w-full rounded-btn border border-border bg-surface px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-danger">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    isLoading={isSubmitting}
                  >
                    <span>{banner?.ctaText || 'Subscribe'}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
