'use client';

import { useEffect } from 'react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/Button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-danger">
        Something went wrong
      </p>
      <h1 className="mt-3 font-heading text-3xl sm:text-4xl text-foreground">
        Unable to load this page
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        An unexpected error occurred while rendering this section. Please try
        refreshing or return to the homepage.
      </p>
      <div className="mt-7 flex gap-3">
        <Button onClick={reset} variant="primary">
          Try Again
        </Button>
      </div>
    </Container>
  );
}
