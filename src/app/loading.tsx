import { Container } from '@/components/common/Container';
import { ProductCardSkeleton, Skeleton } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <Container className="py-12 space-y-10">
      <Skeleton className="h-[340px] w-full" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </div>
    </Container>
  );
}
