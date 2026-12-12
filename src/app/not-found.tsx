import Link from 'next/link';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
        404 — Page Not Found
      </p>
      <h1 className="mt-3 font-heading text-3xl sm:text-5xl text-foreground">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-4 max-w-md text-sm text-muted-foreground">
        The piece or page you are looking for may have moved or sold out.
        Explore our latest curated collections instead.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link href="/collections/all">
          <Button variant="primary">Explore Collections</Button>
        </Link>
        <Link href="/">
          <Button variant="secondary">Return Home</Button>
        </Link>
      </div>
    </Container>
  );
}
