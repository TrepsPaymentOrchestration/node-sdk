import { createHash } from 'node:crypto';

const ALWAYS_EXCLUDED = new Set(['hash', 'encoding', 'countdown']);

function escapeHashValue(value: unknown): string {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|');
}

/**
 * Verifies the `hash` field on a payload posted to your `return_url` (by either the 3D Secure
 * or Hosted Page flow), proving it was not tampered with in transit.
 *
 * Algorithm (must match byte-for-byte, ported from the documented reference implementation):
 * 1. Drop `hash`, `encoding`, `countdown`, and any field with an empty value.
 * 2. Sort the remaining keys alphabetically (case-insensitive, locale "en-US").
 * 3. Escape each value: `\` -> `\\`, `|` -> `\|` (same escaping applied to the secret key).
 * 4. Join the escaped values with `|`, then append the escaped secret key.
 * 5. SHA-512 the resulting string and Base64-encode the digest.
 *
 * @param payload The raw fields exactly as received on your return_url endpoint — do not rename
 *   or remap keys/values before calling this. Accepts any object shape (e.g. a raw `req.body`
 *   or a typed `ReturnUrlPayload`).
 * @param secretKey Your 3D Security Key, from the Treps Portal (Settings).
 * @returns true if the computed hash matches `payload.hash`.
 *
 * @remarks Never trust `threeD_status === 'SUCCESS'` without this check passing.
 */
export function verifyReturnUrlHash(payload: object, secretKey: string): boolean {
  const fields = payload as Record<string, unknown>;
  const providedHash = fields['hash'];
  if (typeof providedHash !== 'string' || providedHash.length === 0) {
    return false;
  }

  const sortedKeys = Object.keys(fields)
    .filter((key) => !ALWAYS_EXCLUDED.has(key.toLowerCase()))
    .filter((key) => {
      const value = fields[key];
      return value !== undefined && value !== null && value !== '';
    })
    .sort((a, b) => a.toLocaleLowerCase('en-US').localeCompare(b.toLocaleLowerCase('en-US')));

  const hashInput =
    sortedKeys.map((key) => escapeHashValue(fields[key])).join('|') + '|' + escapeHashValue(secretKey);

  const calculatedHash = createHash('sha512').update(hashInput, 'utf8').digest('base64');

  return calculatedHash === providedHash;
}
