import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface RatingProps {
  value: number;
  count?: number;
  size?: 'sm' | 'md';
  showValue?: boolean;
  className?: string;
}

export function Rating({
  value,
  count,
  size = 'sm',
  showValue = false,
  className,
}: RatingProps) {
  const starSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const rounded = Math.round(value * 2) / 2;

  return (
    <div className={cn('inline-flex items-center gap-1.5', className)}>
      <div className="flex items-center gap-0.5" aria-label={`Rated ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.floor(rounded);
          return (
            <Star
              key={star}
              aria-hidden="true"
              className={cn(
                starSize,
                filled
                  ? 'fill-accent text-accent'
                  : 'fill-transparent text-border'
              )}
            />
          );
        })}
      </div>
      {showValue && (
        <span className="text-xs font-medium text-foreground">
          {value.toFixed(1)}
        </span>
      )}
      {typeof count === 'number' && (
        <span className="text-xs text-muted-foreground">({count})</span>
      )}
    </div>
  );
}
