'use client';

import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { AppliedCoupon } from '@/types';

export interface CouponInputProps {
  coupon: AppliedCoupon | null;
  onApply: (
    code: string
  ) =>
    | Promise<{ success: boolean; message: string }>
    | { success: boolean; message: string };
  onRemove: () => void;
}

export function CouponInput({ coupon, onApply, onRemove }: CouponInputProps) {
  const [code, setCode] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const applyCurrentCode = async () => {
    if (!code.trim() || isApplying) return;
    setIsApplying(true);
    try {
      const res = await onApply(code);
      setFeedback({
        type: res.success ? 'success' : 'error',
        message: res.message,
      });
      if (res.success) setCode('');
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="space-y-2">
      {coupon ? (
        <div className="flex items-center justify-between rounded-theme border border-success/40 bg-success/5 px-3 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-success font-medium">
            <Tag className="h-3.5 w-3.5" />
            <span>
              <strong>{coupon.code}</strong> · {coupon.description}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onRemove();
              setFeedback(null);
            }}
            aria-label="Remove coupon"
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void applyCurrentCode();
              }
            }}
            placeholder="Enter coupon code"
            aria-label="Coupon code"
            className="h-10 flex-1 rounded-btn border border-border bg-background px-3 text-xs uppercase tracking-wider text-foreground placeholder:normal-case placeholder:tracking-normal placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            isLoading={isApplying}
            onClick={() => void applyCurrentCode()}
          >
            Apply
          </Button>
        </div>
      )}

      {feedback && !coupon && (
        <p
          className={
            feedback.type === 'error'
              ? 'text-xs text-danger'
              : 'text-xs text-success'
          }
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}
