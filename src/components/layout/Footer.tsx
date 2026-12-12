'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Bookmark, Camera, Globe, Play } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/Button';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { newsletterSchema, type NewsletterFormValues } from '@/lib/validators';
import { useUIStore } from '@/store/ui';

const SOCIAL_ICONS = {
  instagram: Camera,
  facebook: Globe,
  pinterest: Bookmark,
  youtube: Play,
  twitter: Globe,
};

export function Footer() {
  const siteConfig = useSiteConfig();
  const addToast = useUIStore((s) => s.addToast);
  const [subscribed, setSubscribed] = useState(false);
  const [failedLogoSrc, setFailedLogoSrc] = useState<string | null>(null);
  const showDarkLogo =
    Boolean(siteConfig.brand.logoDark) &&
    failedLogoSrc !== siteConfig.brand.logoDark;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterFormValues>({
    resolver: zodResolver(newsletterSchema),
  });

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
      reset();
      addToast({
        title: `Welcome to ${siteConfig.brand.name}`,
        description: `Subscribed ${data.email} for store updates & new arrivals.`,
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
    <footer className="border-t border-border bg-foreground text-background">
      <Container className="py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand + Newsletter */}
          <div className="lg:col-span-5 space-y-5">
            <Link href="/" className="inline-block">
              {showDarkLogo ? (
                <Image
                  src={siteConfig.brand.logoDark}
                  alt={siteConfig.brand.name}
                  width={190}
                  height={36}
                  onError={() => setFailedLogoSrc(siteConfig.brand.logoDark)}
                  className="h-9 w-auto"
                />
              ) : (
                <span className="font-heading text-2xl font-semibold uppercase tracking-[0.16em] text-background">
                  {siteConfig.brand.name}
                </span>
              )}
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-background/80">
              {siteConfig.brand.description}
            </p>

            {siteConfig.features.newsletter && (
              <div className="pt-2">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-background/60">
                  Subscribe for Updates
                </p>
                {subscribed ? (
                  <p className="text-sm text-background">
                    Thank you for subscribing! We&apos;ll keep you updated with
                    new arrivals and restocks.
                  </p>
                ) : (
                  <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex max-w-md flex-col sm:flex-row gap-2"
                  >
                    <div className="flex-1">
                      <input
                        type="email"
                        aria-label="Email address for newsletter"
                        placeholder="Enter your email"
                        {...register('email')}
                        className="h-11 w-full rounded-btn border border-background/20 bg-background/10 px-3.5 text-sm text-background placeholder:text-background/50 focus:border-background focus:outline-none"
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
                      isLoading={isSubmitting}
                      className="border-background bg-background text-foreground [--btn-fill-color:var(--color-primary)] hover:border-primary hover:text-primary-foreground font-semibold"
                    >
                      Subscribe
                    </Button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Footer Link Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {siteConfig.footerColumns.map((col) => (
              <div key={col.title} className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-background/60">
                  {col.title}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-background/80 hover:text-background transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* SEO Popular Searches & Keyword Directory */}
        {siteConfig.footerSeoGroups && siteConfig.footerSeoGroups.length > 0 && (
          <div className="mt-12 border-t border-background/15 pt-8 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-background/60">
              Popular Searches
            </p>
            <div className="space-y-2.5 text-xs text-background/60">
              {siteConfig.footerSeoGroups.map((group) => (
                <div key={group.title} className="leading-relaxed">
                  <span className="mr-2 font-semibold text-background/85">
                    {group.title}:
                  </span>
                  {group.links.map((link, idx) => (
                    <span key={link.href + link.label}>
                      <Link
                        href={link.href}
                        className="hover:text-background transition-colors"
                      >
                        {link.label}
                      </Link>
                      {idx < group.links.length - 1 && (
                        <span className="mx-2 text-background/35">|</span>
                      )}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col gap-6 border-t border-background/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1 text-xs text-background/60">
            <p>
              © {new Date().getFullYear()} {siteConfig.brand.name}. All rights
              reserved.
            </p>
            {(siteConfig.contact.address || siteConfig.contact.email) && (
              <p>
                {[siteConfig.contact.address, siteConfig.contact.email]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              {siteConfig.paymentIcons.map((icon) => (
                <Image
                  key={icon.name}
                  src={icon.src}
                  alt={icon.name}
                  width={48}
                  height={24}
                  className="h-6 w-auto"
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              {siteConfig.socialLinks.map((social) => {
                const Icon = SOCIAL_ICONS[social.platform] ?? Globe;
                return (
                  <a
                    key={social.platform}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-background/20 text-background/80 hover:border-background hover:text-background transition-colors"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
