import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ImageBox } from '@/components/ui/ImageBox';
import { formatDate } from '@/lib/format';
import { buildMetadata } from '@/lib/seo';
import { getBlogPostBySlug, getBlogPosts } from '@/services/content';

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return buildMetadata({ title: 'Article Not Found' });
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.image,
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <Container size="narrow" className="pb-16">
      <Breadcrumb
        items={[
          { label: 'The Journal', href: '/blog' },
          { label: post.title },
        ]}
      />

      <article className="mt-4 space-y-6">
        <header className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            {post.category} · {post.readTime}
          </p>
          <h1 className="font-heading text-3xl sm:text-5xl font-normal leading-tight text-foreground">
            {post.title}
          </h1>
          <p className="text-xs text-muted-foreground">
            By {post.author} · Published {formatDate(post.publishedAt)}
          </p>
        </header>

        <ImageBox
          src={post.image}
          alt={post.title}
          priority
          sizes="(max-width: 768px) 100vw, 800px"
          className="aspect-[16/9] rounded-theme bg-surface"
          imageClassName="object-top"
        />

        <div className="space-y-5 pt-2">
          {post.content.map((para, idx) => (
            <p
              key={idx}
              className="text-base leading-relaxed text-foreground/90"
            >
              {para}
            </p>
          ))}
        </div>
      </article>
    </Container>
  );
}
