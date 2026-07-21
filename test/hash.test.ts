import { describe, expect, it } from 'vitest';
import { verifyReturnUrlHash } from '../src/hash.js';
import { createHash } from 'node:crypto';

function escapeHashValue(value: unknown): string {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|');
}

/** Independently re-implements the algorithm to compute a valid hash for test fixtures. */
function computeHash(payload: Record<string, unknown>, secretKey: string): string {
  const excluded = new Set(['hash', 'encoding', 'countdown']);
  const sortedKeys = Object.keys(payload)
    .filter((key) => !excluded.has(key.toLowerCase()))
    .filter((key) => payload[key] !== undefined && payload[key] !== null && payload[key] !== '')
    .sort((a, b) => a.toLocaleLowerCase('en-US').localeCompare(b.toLocaleLowerCase('en-US')));

  const input = sortedKeys.map((key) => escapeHashValue(payload[key])).join('|') + '|' + escapeHashValue(secretKey);
  return createHash('sha512').update(input, 'utf8').digest('base64');
}

describe('verifyReturnUrlHash', () => {
  const secretKey = 'test-3d-security-key';

  const basePayload = {
    threeD_status: 'SUCCESS',
    oid: 'ORD-2-s5R6Bm',
    payment_id: 'PAY-2-o5MKk8e',
    transaction_id: 'TRX-2-n4T1Fti5DE',
    amount: '301.77',
    currency: 'TRY',
    installment: '1',
  };

  it('returns true for a correctly computed hash', () => {
    const hash = computeHash(basePayload, secretKey);
    const payload = { ...basePayload, hash };

    expect(verifyReturnUrlHash(payload, secretKey)).toBe(true);
  });

  it('returns false when any field value is tampered with', () => {
    const hash = computeHash(basePayload, secretKey);
    const tampered = { ...basePayload, amount: '999.99', hash };

    expect(verifyReturnUrlHash(tampered, secretKey)).toBe(false);
  });

  it('returns false when the secret key is wrong', () => {
    const hash = computeHash(basePayload, secretKey);
    const payload = { ...basePayload, hash };

    expect(verifyReturnUrlHash(payload, 'wrong-secret')).toBe(false);
  });

  it('returns false when hash is missing or empty', () => {
    expect(verifyReturnUrlHash({ ...basePayload, hash: '' }, secretKey)).toBe(false);
    expect(verifyReturnUrlHash({ ...basePayload }, secretKey)).toBe(false);
  });

  it('ignores hash, encoding, and countdown fields when computing the digest', () => {
    const hash = computeHash(basePayload, secretKey);
    // Adding excluded fields with arbitrary values must not change whether it verifies.
    const payload = { ...basePayload, hash, encoding: 'utf-8', countdown: '30' };

    expect(verifyReturnUrlHash(payload, secretKey)).toBe(true);
  });

  it('ignores fields with empty string values', () => {
    const withEmpty = { ...basePayload, external_transaction_id: '' };
    const hash = computeHash(withEmpty, secretKey);
    const payload = { ...withEmpty, hash };

    expect(verifyReturnUrlHash(payload, secretKey)).toBe(true);

    // Since the empty field was excluded from hashing, giving it a non-empty value later
    // must invalidate the previously-computed hash.
    const mutated = { ...payload, external_transaction_id: 'now-not-empty' };
    expect(verifyReturnUrlHash(mutated, secretKey)).toBe(false);
  });

  it('escapes backslash and pipe characters in values before joining', () => {
    const payloadWithSpecialChars = {
      ...basePayload,
      return_url: 'https://example.com/cb?a=1|2&b=x\\y',
    };
    const hash = computeHash(payloadWithSpecialChars, secretKey);
    const payload = { ...payloadWithSpecialChars, hash };

    expect(verifyReturnUrlHash(payload, secretKey)).toBe(true);
  });
});
