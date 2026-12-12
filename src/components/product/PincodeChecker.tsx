'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, Truck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { formatPrice } from '@/lib/format';
import { useUIStore } from '@/store/ui';

interface PincodeResponse {
  serviceable: boolean;
  pincode?: string;
  city?: string;
  state?: string;
  codAvailable?: boolean;
  estimatedDate?: string;
  message?: string;
}

export function PincodeChecker() {
  const siteConfig = useSiteConfig();
  const savedPincode = useUIStore((s) => s.deliveryPincode);
  const setSavedPincode = useUIStore((s) => s.setDeliveryPincode);
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState<PincodeResponse | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const checkPincode = async (code: string) => {
    const clean = code.trim();
    if (!/^[A-Za-z0-9\s-]{4,10}$/.test(clean)) {
      setError('Enter a valid postal / pincode');
      setResult(null);
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/pincode?pincode=${encodeURIComponent(clean)}`
      );
      const data: PincodeResponse = await res.json();
      if (!res.ok || !data.serviceable) {
        setError(data.message || 'Unable to verify this pincode.');
        setResult(null);
      } else {
        setResult(data);
        setSavedPincode(clean);
      }
    } catch {
      setError('Could not check pincode right now.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!savedPincode || !/^[A-Za-z0-9\s-]{4,10}$/.test(savedPincode)) return;
    let active = true;
    fetch(`/api/pincode?pincode=${encodeURIComponent(savedPincode)}`)
      .then((res) => res.json())
      .then((data: PincodeResponse) => {
        if (active && data.serviceable) {
          setPincode(savedPincode);
          setResult(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [savedPincode]);

  if (!siteConfig.features.pincodeChecker) return null;

  return (
    <div className="rounded-theme border border-border bg-surface p-4 space-y-3">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
        <MapPin className="h-3.5 w-3.5 text-primary" />
        <span>Check Delivery & COD</span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          checkPincode(pincode);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          maxLength={10}
          value={pincode}
          onChange={(e) => setPincode(e.target.value.trim())}
          placeholder="Enter postal / pincode"
          aria-label="Delivery postal code"
          className="h-10 flex-1 rounded-btn border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
        <Button type="submit" size="sm" variant="secondary" isLoading={isLoading}>
          Check
        </Button>
      </form>

      {error && <p className="text-xs text-danger">{error}</p>}

      {result?.serviceable && (
        <div className="space-y-1.5 pt-1 text-xs text-foreground">
          <p className="flex items-center gap-2 font-medium text-success">
            <Truck className="h-3.5 w-3.5" />
            <span>
              Estimated delivery by <strong>{result.estimatedDate}</strong> to{' '}
              {result.city} ({result.pincode})
            </span>
          </p>
          {result.codAvailable &&
            siteConfig.payments.codEnabled &&
            siteConfig.shipping.codEnabled !== false && (
              <p className="flex items-center gap-2 text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                <span>
                  {siteConfig.shipping.codFee > 0
                    ? `Cash on Delivery available (+${formatPrice(siteConfig.shipping.codFee, siteConfig.currency)} COD fee)`
                    : 'Cash on Delivery available with no extra fee'}
                </span>
              </p>
            )}
        </div>
      )}
    </div>
  );
}
