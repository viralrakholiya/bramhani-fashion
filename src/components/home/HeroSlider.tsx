'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/Button';
import { ImageBox } from '@/components/ui/ImageBox';
import { cn } from '@/lib/utils';

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  titleAccent?: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  image: string;
  textTone: 'light' | 'dark' | string;
}

export interface HeroSliderProps {
  slides: HeroSlide[];
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 5500, stopOnInteraction: false }),
  ]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section aria-label="Featured collections" className="relative overflow-hidden">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {slides.map((slide, index) => {
            const isLightText = slide.textTone === 'light';
            return (
              <div
                key={slide.id}
                className="relative min-w-0 flex-[0_0_100%] min-h-[540px] sm:min-h-[620px] lg:min-h-[680px]"
              >
                <ImageBox
                  src={slide.image}
                  alt={slide.title}
                  priority={index === 0}
                  sizes="100vw"
                  className="absolute inset-0 h-full w-full"
                  imageClassName="object-top"
                />
                {/* Theme-independent editorial scrim for guaranteed text readability */}
                <div
                  className={cn(
                    'absolute inset-0',
                    isLightText
                      ? 'bg-gradient-to-r from-foreground/85 via-foreground/50 to-transparent'
                      : 'bg-gradient-to-r from-background/95 via-background/75 to-transparent'
                  )}
                />

                <Container className="relative z-10 flex h-full min-h-[540px] sm:min-h-[620px] lg:min-h-[680px] items-center py-16">
                  <div className="max-w-xl space-y-5">
                    {slide.eyebrow && (
                      <div
                        className={cn(
                          'inline-flex items-center gap-2.5 rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em]',
                          isLightText
                            ? 'bg-background/15 text-accent backdrop-blur-xs'
                            : 'bg-foreground/10 text-foreground'
                        )}
                      >
                        <span>{slide.eyebrow}</span>
                      </div>
                    )}

                    <h1
                      className={cn(
                        'font-heading text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.1] tracking-tight',
                        isLightText ? 'text-background' : 'text-foreground'
                      )}
                    >
                      {slide.title}{' '}
                      {slide.titleAccent && (
                        <span className="block">{slide.titleAccent}</span>
                      )}
                    </h1>

                    <p
                      className={cn(
                        'max-w-md text-sm sm:text-base leading-relaxed',
                        isLightText
                          ? 'text-background/85'
                          : 'text-muted-foreground'
                      )}
                    >
                      {slide.subtitle}
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5 pt-2">
                      <Link href={slide.ctaHref}>
                        <Button variant="primary" size="lg">
                          <span>{slide.ctaLabel}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                      {slide.secondaryCtaLabel && slide.secondaryCtaHref && (
                        <Link href={slide.secondaryCtaHref}>
                          <Button
                            variant="secondary"
                            size="lg"
                            className={cn(
                              isLightText
                                ? 'border-background/80 bg-background/10 text-background backdrop-blur-xs hover:border-primary hover:bg-primary hover:text-primary-foreground'
                                : 'border-foreground text-foreground'
                            )}
                          >
                            {slide.secondaryCtaLabel}
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </Container>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Previous slide"
            className="hidden sm:inline-flex absolute left-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-background/90 text-foreground shadow-editorial transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Next slide"
            className="hidden sm:inline-flex absolute right-5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center rounded-full bg-background/90 text-foreground shadow-editorial transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => emblaApi?.scrollTo(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  selectedIndex === idx
                    ? 'w-9 bg-background'
                    : 'w-2.5 bg-background/45 hover:bg-background/80'
                )}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
