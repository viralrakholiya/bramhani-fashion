import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { ContactForm } from '@/components/common/ContactForm';
import { Accordion } from '@/components/ui/Accordion';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { getSiteConfig } from '@/config/site';
import { buildMetadata } from '@/lib/seo';
import { getAllStaticPages, getStaticPage } from '@/services/content';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  const pages = await getAllStaticPages();
  return pages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [page, currentSite] = await Promise.all([
    getStaticPage(slug),
    getSiteConfig(),
  ]);
  if (!page) return buildMetadata({ title: 'Page Not Found' }, currentSite);
  return buildMetadata(
    {
      title: page.seoTitle || page.title,
      description: page.seoDesc || page.subtitle,
      path: `/pages/${page.slug}`,
    },
    currentSite
  );
}

export default async function StaticContentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [page, currentSite] = await Promise.all([
    getStaticPage(slug),
    getSiteConfig(),
  ]);
  if (!page) {
    notFound();
  }

  return (
    <Container size="narrow" className="pb-16">
      <Breadcrumb items={[{ label: page.title }]} />

      <header className="mt-4 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
          {currentSite.brand.name}
        </p>
        <h1 className="mt-2 font-heading text-3xl sm:text-5xl font-normal text-foreground">
          {page.title}
        </h1>
        {page.subtitle && (
          <p className="mt-3 text-base text-muted-foreground">
            {page.subtitle}
          </p>
        )}
      </header>

      <div className="mt-8 space-y-8">
        {page.sections.map((section, index) => (
          <section
            key={section.heading || `section-${index}`}
            className="space-y-3"
          >
            {section.heading && (
              <h2 className="font-heading text-2xl font-normal text-foreground">
                {section.heading}
              </h2>
            )}
            {section.body.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-sm sm:text-base leading-relaxed text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        {page.faqs && page.faqs.length > 0 && (
          <Accordion
            items={page.faqs.map((faq, idx) => ({
              id: `faq-${idx}`,
              title: faq.question,
              content: faq.answer,
              defaultOpen: idx === 0,
            }))}
          />
        )}

        {page.slug === 'contact' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-4">
            <div className="md:col-span-5 space-y-4 rounded-theme border border-border bg-surface p-6 text-sm">
              <h2 className="font-heading text-xl text-foreground">
                Studio Concierge
              </h2>
              <div className="flex items-start gap-2.5 text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{currentSite.contact.address}</span>
              </div>
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <span>{currentSite.contact.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-muted-foreground">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <span>{currentSite.contact.email}</span>
              </div>
              <p className="pt-2 text-xs text-muted-foreground">
                Hours: {currentSite.contact.hours}
              </p>
            </div>
            <div className="md:col-span-7">
              <ContactForm />
            </div>
          </div>
        )}
      </div>
    </Container>
  );
}
