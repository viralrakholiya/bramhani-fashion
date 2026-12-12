import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { ImageBox } from '@/components/ui/ImageBox';
import { SectionHeading } from '@/components/common/SectionHeading';
import { getSiteConfig } from '@/config/site';
import { formatDate } from '@/lib/format';
import { buildMetadata } from '@/lib/seo';
import { getBlogPosts } from '@/services/content';

export async function generateMetadata() {
  const currentSite = await getSiteConfig();
  return buildMetadata(
    {
      title: 'The Journal',
      description: `Editorial stories, style guides, and product care notes from ${currentSite.brand.name}.`,
      path: '/blog',
    },
    currentSite
  );
}

export default async function BlogIndexPage() {
  const [posts, currentSite] = await Promise.all([
    getBlogPosts(),
    getSiteConfig(),
  ]);
  const brandLabel = currentSite.brand.shortName || currentSite.brand.name;

  return (
    <Container className="pb-16">
      <Breadcrumb items={[{ label: 'The Journal' }]} />
      <SectionHeading
        eyebrow="Editorial Notes"
        title={`The ${brandLabel} Journal`}
        description={`Material guides, styling notes, and care rituals from ${currentSite.brand.name}.`}
        align="left"
        className="mt-4"
      />

      {posts.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-theme border border-border bg-surface py-16 px-6 text-center">
          <BookOpen
            className="h-10 w-10 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="mt-4 font-heading text-2xl text-foreground">
            Journal articles coming soon
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            We are curating styling notes, lookbooks, and care guides. In the
            meantime, explore our latest collections.
          </p>
          <Link href="/collections/all" className="mt-6">
            <Button variant="primary">Explore Collections</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group overflow-hidden rounded-theme border border-border bg-surface transition-shadow hover:shadow-editorial"
            >
              <ImageBox
                src={post.image}
                alt={post.title}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="aspect-[16/10]"
                imageClassName="object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-6 space-y-2.5">
                <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-primary">
                  <span>{post.category}</span>
                  <span className="text-border">•</span>
                  <span className="text-muted-foreground">{post.readTime}</span>
                </div>
                <h2 className="font-heading text-2xl text-foreground group-hover:text-primary transition-colors">
                  {post.title}
                </h2>
                <p className="text-sm text-muted-foreground">{post.excerpt}</p>
                <p className="pt-1 text-xs text-muted-foreground">
                  By {post.author} ·{' '}
                  {formatDate(post.publishedAt, currentSite.currency.locale)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
