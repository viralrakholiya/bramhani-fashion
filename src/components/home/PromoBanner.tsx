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
  image: string;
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
  return (
    <section className="py-10 sm:py-16">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-theme bg-foreground text-background shadow-editorial">
          <ImageBox
            src={image}
            alt={title}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="min-h-[380px] sm:min-h-[480px] lg:col-span-6"
            imageClassName="object-top"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/35 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-foreground/25" />
          </ImageBox>

          <div className="lg:col-span-6 flex flex-col justify-center p-8 sm:p-12 lg:p-16 space-y-6">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-px w-7 bg-accent/80" />
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">
                {eyebrow}
              </p>
            </div>

            <h2 className="font-heading text-3xl sm:text-5xl font-normal leading-[1.12] text-background">
              {title}
            </h2>

            <p className="max-w-lg text-sm sm:text-base leading-relaxed text-background/80">
              {description}
            </p>

            {highlights && highlights.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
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
                <Button
                  variant="primary"
                  size="lg"
                  className="border-background bg-background text-foreground [--btn-fill-color:var(--color-primary)] hover:border-primary hover:text-primary-foreground font-semibold"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              {secondaryCtaLabel && secondaryCtaHref && (
                <Link href={secondaryCtaHref}>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="border-background/40 text-background [--btn-fill-color:var(--color-primary)] hover:border-primary hover:text-primary-foreground"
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
