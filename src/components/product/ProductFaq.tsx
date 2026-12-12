import { Accordion } from '@/components/ui/Accordion';
import { getSiteConfig } from '@/config/site';
import { formatPrice } from '@/lib/format';
import { safeJsonLdStringify } from '@/lib/seo';
import type { Product } from '@/types';

export interface ProductFaqProps {
  product: Product;
}

export async function ProductFaq({ product }: ProductFaqProps) {
  const currentSite = await getSiteConfig();
  const fabric = product.attributes.fabric || 'natural';
  const codEnabled =
    currentSite.payments.codEnabled && currentSite.shipping.codEnabled !== false;
  const codFee = currentSite.shipping.codFee;
  const freeThreshold = formatPrice(
    currentSite.shipping.freeThreshold,
    currentSite.currency
  );

  const faqItems = [
    {
      id: 'faq-fit',
      title: `How does this ${product.category.toLowerCase()} fit?`,
      defaultOpen: true,
      content:
        'Each item is tailored to standard garment sizing. Use the Size Chart above to compare measurements before placing your order.',
    },
    {
      id: 'faq-fabric',
      title: `How should I care for the ${fabric} material?`,
      content:
        product.fabricAndCare[0] ||
        'Follow the garment care instructions listed in the Product Details tab for lasting softness and colour retention.',
    },
    {
      id: 'faq-exchange',
      title: 'What are the delivery, return, and exchange options?',
      content: `Orders typically arrive within ${currentSite.shipping.defaultEstimatedDays || '4–6 business days'}, with complimentary standard shipping above ${freeThreshold}. See our Shipping and Returns pages for full eligibility details.`,
    },
    ...(codEnabled
      ? [
          {
            id: 'faq-cod',
            title: 'Is Cash on Delivery (COD) available?',
            content:
              codFee > 0
                ? `Yes, Cash on Delivery is available with a ${formatPrice(codFee, currentSite.currency)} COD fee. You can verify serviceability using the delivery checker above.`
                : 'Yes, Cash on Delivery is available with no extra COD fee on serviceable postal codes.',
          },
        ]
      : []),
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.title,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.content,
      },
    })),
  };

  return (
    <section
      aria-label="Product Questions and Answers"
      className="mt-16 border-t border-border pt-12"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(faqJsonLd) }}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            Sizing &amp; Care Help
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-normal text-foreground">
            Common Questions
          </h2>
          <p className="text-sm text-muted-foreground">
            Quick answers on fit, fabric transparency, delivery, and exchanges.
          </p>
        </div>
        <div className="lg:col-span-8">
          <Accordion items={faqItems} />
        </div>
      </div>
    </section>
  );
}
