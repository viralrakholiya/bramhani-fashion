import Link from 'next/link';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ImageBox } from '@/components/ui/ImageBox';
import { SectionHeading } from '@/components/common/SectionHeading';
import { getCollections } from '@/services/collections';
import { buildMetadata } from '@/lib/seo';
import { getSiteConfig } from '@/config/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const currentSite = await getSiteConfig();
  return buildMetadata(
    {
      title: 'All Collections',
      description: `Browse all curated collections at ${currentSite.brand.name}.`,
      path: '/collections',
    },
    currentSite
  );
}

export default async function CollectionsDirectoryPage() {
  const collections = await getCollections();

  return (
    <Container className="pb-16">
      <Breadcrumb items={[{ label: 'Collections' }]} />
      <SectionHeading
        eyebrow="Browse"
        title="Explore All Collections"
        description="Explore curated collections and product categories across our catalog."
        align="left"
        className="mt-4"
      />

      {collections.length === 0 ? (
        <div className="rounded-theme border border-border bg-surface py-16 px-6 text-center">
          <p className="font-heading text-2xl text-foreground">
            No collections available yet
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            New collections will appear here once published in the store.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((col) => (
            <Link
              key={col.id}
              href={`/collections/${col.slug}`}
              className="group overflow-hidden rounded-theme border border-border bg-surface transition-shadow hover:shadow-editorial"
            >
              <ImageBox
                src={col.image}
                alt={col.title}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="aspect-[4/3]"
                imageClassName="object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading text-xl text-foreground group-hover:text-primary transition-colors">
                    {col.title}
                  </h2>
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {col.productCount ?? 0} items
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {col.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
