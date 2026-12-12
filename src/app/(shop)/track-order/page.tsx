import { TrackOrderClient } from '@/components/order/TrackOrderClient';
import { getOrderByIdOrNumber } from '@/services/orders';

export const dynamic = 'force-dynamic';

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;
  const query = typeof order === 'string' ? order.trim() : '';
  const initialOrder = query ? await getOrderByIdOrNumber(query) : null;

  return <TrackOrderClient initialQuery={query} initialOrder={initialOrder} />;
}
