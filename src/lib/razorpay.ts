import crypto from 'node:crypto';

export interface RazorpayCredentials {
  keyId: string;
  keySecret: string;
}

export interface CreateRazorpayOrderInput {
  amountPaise: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export function getRazorpayCredentials(): RazorpayCredentials {
  const keyId =
    process.env.RAZORPAY_KEY_ID?.trim() ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';

  if (
    !keyId ||
    !keySecret ||
    keyId === 'rzp_test_placeholder' ||
    keySecret === 'rzp_secret_placeholder'
  ) {
    throw new Error('Online payment gateway is not configured.');
  }

  return { keyId, keySecret };
}

function safeHexEqual(aHex: string, bHex: string): boolean {
  const aClean = aHex.trim().toLowerCase();
  const bClean = bHex.trim().toLowerCase();
  if (!aClean || aClean.length !== bClean.length) {
    return false;
  }
  const aBuf = Buffer.from(aClean, 'utf8');
  const bBuf = Buffer.from(bClean, 'utf8');
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export async function createRazorpayOrder(
  input: CreateRazorpayOrderInput
): Promise<RazorpayOrderResponse> {
  const { keyId, keySecret } = getRazorpayCredentials();

  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: input.amountPaise,
        currency: input.currency,
        receipt: input.receipt,
        notes: input.notes ?? {},
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Razorpay order creation failed with HTTP ${res.status}.`);
    }

    const data = (await res.json()) as Partial<RazorpayOrderResponse>;
    if (!data.id || typeof data.amount !== 'number') {
      throw new Error('Invalid response received from Razorpay.');
    }

    return {
      id: data.id,
      amount: data.amount,
      currency: data.currency || input.currency,
      receipt: data.receipt || input.receipt,
      status: data.status || 'created',
    };
  } finally {
    clearTimeout(timer);
  }
}

export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret || keySecret === 'rzp_secret_placeholder') {
    return false;
  }

  const payload = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(payload)
    .digest('hex');

  return safeHexEqual(expected, params.razorpaySignature);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string | null
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret || !signatureHeader) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  return safeHexEqual(expected, signatureHeader);
}
