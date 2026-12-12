import { Banknote, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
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
};

export interface UspStripProps {
  items: UspItem[];
}

export function UspStrip({ items }: UspStripProps) {
  return (
    <section className="border-b border-border bg-surface py-8 sm:py-9">
      <Container>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-border">
          {items.map((item) => {
            const Icon = ICON_MAP[item.icon] || ShieldCheck;
            return (
              <div
                key={item.id}
                className="flex items-center gap-4 lg:px-6 first:lg:pl-0 last:lg:pr-0"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-background text-primary shadow-card">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-0.5">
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
