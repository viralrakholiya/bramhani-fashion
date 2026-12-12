import Link from 'next/link';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';

export default function AccountProfilePage() {
  return (
    <Container className="pb-16">
      <Breadcrumb
        items={[
          { label: 'Account', href: '/account/orders' },
          { label: 'Profile' },
        ]}
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <h1 className="font-heading text-3xl sm:text-4xl font-normal text-foreground">
          Profile Settings
        </h1>
        <nav className="flex flex-wrap gap-2" aria-label="Account sections">
          <Link href="/account/orders">
            <Button variant="secondary" size="sm">
              Orders
            </Button>
          </Link>
          <Link href="/account/addresses">
            <Button variant="secondary" size="sm">
              Addresses
            </Button>
          </Link>
          <Link href="/account/profile">
            <Button variant="primary" size="sm">
              Profile
            </Button>
          </Link>
        </nav>
      </div>

      <div className="mt-8 max-w-xl rounded-theme border border-border bg-surface p-6 space-y-4">
        <p className="text-sm text-muted-foreground">
          We currently support fast guest checkout without requiring an account.
          Your contact details are entered securely at checkout.
        </p>
        <Link href="/checkout" className="inline-block">
          <Button variant="primary" size="sm">
            Go to Checkout
          </Button>
        </Link>
      </div>
    </Container>
  );
}
