import crypto from 'node:crypto';

/**
 * Constant-time string comparison for webhook/internal API secrets.
 */
export function safeSecretEqual(
  provided: string | null | undefined,
  expected: string | null | undefined
): boolean {
  const a = (provided ?? '').trim();
  const b = (expected ?? '').trim();
  if (!a || !b) return false;

  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) {
    // Perform dummy comparison to keep timing uniform across unequal lengths
    crypto.timingSafeEqual(bBuf, bBuf);
    return false;
  }

  return crypto.timingSafeEqual(aBuf, bBuf);
}
