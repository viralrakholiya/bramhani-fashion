import {
  Award,
  Banknote,
  CreditCard,
  Lock,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Container } from '@/components/common/Container';

export interface UspItem {
  id: string;
  icon: string;
  title: string;
  description: string;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Truck,
  RefreshCw,
  Banknote,
  ShieldCheck,
  Lock,
  Award,
  CreditCard,
};

export interface UspStripProps {
  items: UspItem[];
}

export function UspStrip({ items }: UspStripProps) {
  if (!items || items.length === 0) return null;

  const gridCols =
    items.length === 1
      ? 'grid-cols-1'
      : items.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : items.length === 3
          ? 'grid-cols-1 md:grid-cols-3'
          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section className="border-b border-border bg-surface py-8 sm:py-9">
      <Container>
        <div
          className={`grid ${gridCols} gap-4 sm:gap-5 lg:gap-0 lg:divide-x lg:divide-border`}
        >
          {items.map((item) => {
            const Icon = ICON_MAP[item.icon] || ShieldCheck;
            return (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-xl border border-border/70 bg-background/70 p-4 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-6 lg:py-1 first:lg:pl-0 last:lg:pr-0"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-background text-primary shadow-card">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <h3 className="font-heading text-base sm:text-lg font-semibold tracking-wide text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
