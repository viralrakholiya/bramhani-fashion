import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ImageBox } from '@/components/ui/ImageBox';

export interface OccasionTile {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  image: string;
}

export interface OccasionTilesProps {
  tiles: OccasionTile[];
  eyebrow?: string;
  title?: string;
}

export function OccasionTiles({
  tiles,
  eyebrow = 'Curated Edits',
  title = 'Shop by Occasion',
}: OccasionTilesProps) {
  return (
    <section className="bg-surface py-14 sm:py-18">
      <Container>
        <SectionHeading
          eyebrow={eyebrow || 'Curated Edits'}
          title={title || 'Shop by Occasion'}
          align="center"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {tiles.map((tile) => (
            <Link
              key={tile.id}
              href={tile.href}
              className="group relative block aspect-[3/4] overflow-hidden rounded-theme bg-background"
            >
              <ImageBox
                src={tile.image}
                alt={tile.title}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="h-full w-full"
                imageClassName="object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/20 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between text-background">
                <div>
                  <h3 className="font-heading text-xl font-normal">
                    {tile.title}
                  </h3>
                  <p className="mt-1 text-xs text-background/80">
                    {tile.subtitle}
                  </p>
                </div>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-background/40 transition-colors group-hover:border-primary group-hover:bg-primary">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
