'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/Button';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { newsletterSchema, type NewsletterFormValues } from '@/lib/validators';
import { useUIStore } from '@/store/ui';

export interface NewsletterProps {
  eyebrow?: string;
  title?: string;
  description?: string;
}

export function Newsletter({
  eyebrow = 'Newsletter',
  title = 'Subscribe for New Arrivals & Store Updates',
  description = 'Get early access to new seasonal launches, restocks, and styling notes straight to your inbox.',
}: NewsletterProps) {
  const siteConfig = useSiteConfig();
  const [submitted, setSubmitted] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterFormValues>({
    resolver: zodResolver(newsletterSchema),
  });

  if (!siteConfig.features.newsletter) return null;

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
      setSubmitted(true);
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

  return (
    <section className="border-t border-border bg-surface py-16 sm:py-20">
      <Container size="narrow">
        <div className="rounded-theme border border-primary/15 bg-background p-8 sm:p-12 text-center shadow-card">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{eyebrow}</span>
          </div>

          <h2 className="mt-4 font-heading text-3xl sm:text-5xl font-medium text-foreground">
            {title}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-muted-foreground">
            {description}
          </p>

          {submitted ? (
            <div className="mt-7 inline-flex rounded-theme border border-success/30 bg-success/5 px-6 py-3 text-sm font-medium text-success">
              You&apos;re subscribed! Watch your inbox for our latest updates.
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mx-auto mt-8 flex max-w-lg flex-col sm:flex-row gap-3"
            >
              <div className="flex-1 text-left">
                <input
                  type="email"
                  aria-label="Email address"
                  placeholder="Enter your email address"
                  {...register('email')}
                  className="h-12 w-full rounded-btn border border-border bg-surface px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-background focus:outline-none focus:ring-1 focus:ring-primary"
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
                isLoading={isSubmitting}
              >
                <span>Subscribe</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          )}
        </div>
      </Container>
    </section>
  );
}
