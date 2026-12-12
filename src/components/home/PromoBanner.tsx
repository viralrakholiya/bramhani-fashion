import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/Button';
import { ImageBox } from '@/components/ui/ImageBox';

export interface PromoBannerProps {
  eyebrow: string;
  title: string;
  description: string;
  highlights?: string[];
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  image?: string;
}

export function PromoBanner({
  eyebrow,
  title,
  description,
  highlights,
  ctaLabel,
  ctaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
  image,
}: PromoBannerProps) {
  const hasImage = Boolean(image && image.trim());

  return (
    <section className="py-10 sm:py-16">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-theme bg-foreground text-background shadow-editorial">
          {hasImage && (
            <ImageBox
              src={image}
              alt={title}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="aspect-[4/3] lg:aspect-auto lg:min-h-[420px] lg:col-span-6 bg-background/5"
              imageClassName="object-cover object-center"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/30 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-foreground/20" />
            </ImageBox>
          )}

          <div
            className={
              hasImage
                ? 'lg:col-span-6 flex flex-col justify-center p-8 sm:p-12 lg:p-16 space-y-6'
                : 'lg:col-span-12 flex flex-col items-center text-center justify-center p-10 sm:p-14 lg:p-16 space-y-6'
            }
          >
            <div className="inline-flex items-center gap-2.5">
              <span className="h-px w-7 bg-accent/80" />
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">
                {eyebrow}
              </p>
              {!hasImage && <span className="h-px w-7 bg-accent/80" />}
            </div>

            <h2
              className={
                hasImage
                  ? 'font-heading text-3xl sm:text-5xl font-normal leading-[1.12] text-background'
                  : 'max-w-3xl font-heading text-3xl sm:text-5xl font-normal leading-[1.12] text-background'
              }
            >
              {title}
            </h2>

            <p
              className={
                hasImage
                  ? 'max-w-lg text-sm sm:text-base leading-relaxed text-background/80'
                  : 'max-w-2xl text-sm sm:text-base leading-relaxed text-background/80'
              }
            >
              {description}
            </p>

            {highlights && highlights.length > 0 && (
              <ul
                className={
                  hasImage
                    ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1'
                    : 'flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 pt-1'
                }
              >
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-xs font-medium text-background/90"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href={ctaHref}>
                <Button variant="inverted" size="lg" className="font-semibold">
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              {secondaryCtaLabel && secondaryCtaHref && (
                <Link href={secondaryCtaHref}>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="border-background/40 text-background [--btn-fill-color:var(--color-accent)] hover:border-accent hover:text-accent-foreground"
                  >
                    {secondaryCtaLabel}
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
