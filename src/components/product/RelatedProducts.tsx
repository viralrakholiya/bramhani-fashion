import { SectionHeading } from '@/components/common/SectionHeading';
import { ProductCard } from '@/components/product/ProductCard';
import type { Product } from '@/types';

export interface RelatedProductsProps {
  title?: string;
  eyebrow?: string;
  products: Product[];
}

export function RelatedProducts({
  title = 'You May Also Like',
  eyebrow = 'Curated Pairings',
  products,
}: RelatedProductsProps) {
  if (!products.length) return null;

  return (
    <section className="mt-16 border-t border-border pt-12">
      <SectionHeading eyebrow={eyebrow} title={title} align="left" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
