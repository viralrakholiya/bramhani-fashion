'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { Rating } from '@/components/ui/Rating';

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  location: string;
  productTitle: string;
  rating: number;
}

export interface TestimonialsProps {
  items: TestimonialItem[];
  eyebrow?: string;
  title?: string;
}

export function Testimonials({
  items,
  eyebrow = 'Customer Stories',
  title = 'What Our Customers Say',
}: TestimonialsProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
  });

  if (!items.length) return null;

  return (
    <section className="border-y border-border bg-surface py-14 sm:py-18">
      <Container>
        <SectionHeading
          eyebrow={eyebrow || 'Customer Stories'}
          title={title || 'What Our Customers Say'}
          align="center"
        />

        <div className="relative">
          <div ref={emblaRef} className="overflow-hidden">
            <div className="-ml-5 flex">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="min-w-0 flex-[0_0_100%] pl-5 md:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
                >
                  <blockquote className="flex h-full flex-col justify-between rounded-theme border border-border bg-background p-6 sm:p-7">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Rating value={item.rating} />
                        <Quote className="h-5 w-5 text-accent/60" />
                      </div>
                      <p className="text-sm leading-relaxed text-foreground">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                    </div>
                    <footer className="mt-6 border-t border-border pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                        {item.author} · {item.location}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.productTitle}
                      </p>
                    </footer>
                  </blockquote>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Previous testimonial"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Next testimonial"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
}
