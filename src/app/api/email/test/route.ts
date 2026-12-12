import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sendSampleOrderEmail } from '@/lib/email/send';
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from '@/lib/rate-limit';

const testEmailSchema = z.object({
  to: z.string().trim().email('Provide a valid recipient email address.'),
});

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`email-test:${ip}`, {
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = testEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message || 'Invalid recipient email.',
        },
        { status: 400 }
      );
    }

    const result = await sendSampleOrderEmail(parsed.data.to);
    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error || 'Failed to send test email.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, to: parsed.data.to });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : 'Unable to send test email.',
      },
      { status: 500 }
    );
  }
}
