import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSiteConfig } from '@/config/site';
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from '@/lib/rate-limit';
import type { ShippingSettings } from '@/../docs/admin-reference/settings';

const PINCODE_PREFIX_REGIONS: Record<
  string,
  { city: string; state: string; days: number }
> = {
  '1': { city: 'New Delhi', state: 'Delhi', days: 3 },
  '2': { city: 'Lucknow', state: 'Uttar Pradesh', days: 4 },
  '3': { city: 'Surat / Ahmedabad', state: 'Gujarat', days: 2 },
  '4': { city: 'Mumbai / Pune', state: 'Maharashtra', days: 2 },
  '5': { city: 'Bengaluru / Hyderabad', state: 'Karnataka', days: 3 },
  '6': { city: 'Chennai / Kochi', state: 'Tamil Nadu', days: 4 },
  '7': { city: 'Kolkata', state: 'West Bengal', days: 4 },
  '8': { city: 'Patna / Ranchi', state: 'Bihar', days: 5 },
};

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`pincode:${ip}`, {
    limit: 60,
    windowMs: 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  const { searchParams } = new URL(request.url);
  const pincode = (searchParams.get('pincode') || '').trim();

  if (!/^[A-Za-z0-9\s-]{4,10}$/.test(pincode)) {
    return NextResponse.json(
      { serviceable: false, message: 'Please enter a valid postal / pincode.' },
      { status: 400 }
    );
  }

  let shippingSettings: Partial<ShippingSettings> | null = null;
  try {
    const row = await prisma.setting.findUnique({
      where: { key: 'shipping' },
      select: { value: true },
    });
    if (row?.value && typeof row.value === 'object') {
      shippingSettings = row.value as Partial<ShippingSettings>;
    }
  } catch {
    // Fallback to prefix region table
  }

  const site = await getSiteConfig();
  const rule = Array.isArray(shippingSettings?.pincodeRules)
    ? shippingSettings.pincodeRules.find(
        (r) => r.pincode.trim().toLowerCase() === pincode.toLowerCase()
      )
    : undefined;

  if (rule && !rule.serviceable) {
    return NextResponse.json({
      serviceable: false,
      pincode,
      message: 'Delivery is currently unavailable for this postal code.',
    });
  }

  const isSixDigitNumeric = /^\d{6}$/.test(pincode);
  if (!rule && !isSixDigitNumeric) {
    return NextResponse.json(
      { serviceable: false, message: 'Please enter a valid 6-digit pincode.' },
      { status: 400 }
    );
  }

  const region = PINCODE_PREFIX_REGIONS[pincode[0]] || {
    city: 'Serviceable Area',
    state: 'Serviceable Zone',
    days: 5,
  };

  const eta = new Date();
  eta.setDate(eta.getDate() + region.days);
  const formattedDate = eta.toLocaleDateString(site.currency.locale || 'en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return NextResponse.json({
    serviceable: true,
    pincode,
    city: region.city,
    state: region.state,
    codAvailable:
      rule?.codAvailable ?? shippingSettings?.codEnabled ?? true,
    estimatedDate:
      rule?.estimatedDays ||
      shippingSettings?.defaultEstimatedDays ||
      formattedDate,
    expressAvailable: region.days <= 3,
  });
}
