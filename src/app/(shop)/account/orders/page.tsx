import Link from 'next/link';
import { PackageSearch } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';

export default function AccountOrdersPage() {
  return (
    <Container className="pb-16">
      <Breadcrumb items={[{ label: 'Account' }, { label: 'My Orders' }]} />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-normal text-foreground">
            My Account
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your orders or continue shopping as a guest.
          </p>
        </div>

        <nav className="flex flex-wrap gap-2" aria-label="Account sections">
          <Link href="/account/orders">
            <Button variant="primary" size="sm">
              Orders
            </Button>
          </Link>
          <Link href="/account/addresses">
            <Button variant="secondary" size="sm">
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

      <div className="mt-8 flex flex-col items-center justify-center rounded-theme border border-border bg-surface py-14 px-6 text-center">
        <PackageSearch
          className="h-10 w-10 text-muted-foreground"
          aria-hidden="true"
        />
        <h2 className="mt-4 font-heading text-2xl text-foreground">
          Track Your Order With Your Order Number
        </h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Customer account sign-in is not required to place or track orders. Use
          your order number to view live fulfillment and shipment status.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/track-order">
            <Button variant="primary">Track Order</Button>
          </Link>
          <Link href="/collections/all">
            <Button variant="secondary">Explore Collections</Button>
          </Link>
        </div>
      </div>
    </Container>
  );
}
