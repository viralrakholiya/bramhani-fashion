import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';

export default function AccountAddressesPage() {
  return (
    <Container className="pb-16">
      <Breadcrumb
        items={[
          { label: 'Account', href: '/account/orders' },
          { label: 'Addresses' },
        ]}
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <h1 className="font-heading text-3xl sm:text-4xl font-normal text-foreground">
          Saved Addresses
        </h1>
        <nav className="flex flex-wrap gap-2" aria-label="Account sections">
          <Link href="/account/orders">
            <Button variant="secondary" size="sm">
              Orders
            </Button>
          </Link>
          <Link href="/account/addresses">
            <Button variant="primary" size="sm">
              Addresses
            </Button>
          </Link>
          <Link href="/account/profile">
            <Button variant="secondary" size="sm">
              Profile
            </Button>
          </Link>
        </nav>
      </div>

      <div className="mt-8 max-w-xl rounded-theme border border-border bg-surface p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Enter delivery addresses at checkout</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Saved customer address books require customer login. You can enter any
          delivery address directly during guest checkout.
        </p>
        <Link href="/collections/all" className="inline-block">
          <Button variant="primary" size="sm">
            Continue Shopping
          </Button>
        </Link>
      </div>
    </Container>
  );
}
