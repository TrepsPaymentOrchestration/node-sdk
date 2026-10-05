/**
 * Run with: TREPS_USERNAME=... TREPS_PASSWORD=... TREPS_MERCHANT_ID=... npx tsx examples/three-d-secure.ts
 *
 * Demonstrates the full 3D Secure flow:
 *   1. init()               — start the challenge against the sandbox environment
 *   2. decode redirect_content — see the HTML form you'd render to send the browser to the bank
 *   3. handleReturnUrl()    — how to verify + finalize the callback your server receives afterwards
 *
 * Step 3 doesn't require a live redirect to demonstrate — it's shown here against a
 * locally-crafted example payload so you can see `verifyReturnUrlHash` succeed/fail
 * without needing a browser or a running server.
 */
import { TrepsApiError, TrepsClient, verifyReturnUrlHash, type ReturnUrlPayload } from '../src/index.js';

const treps = new TrepsClient({
  username: process.env.TREPS_USERNAME ?? '',
  password: process.env.TREPS_PASSWORD ?? '',
  merchantId: Number(process.env.TREPS_MERCHANT_ID ?? 0),
  environment: 'sandbox',
});

/**
 * Your return_url handler. Wire this into whatever framework you use (Express, Fastify, a
 * plain http.Server, ...) as a POST route — `req.body` becomes `payload` below.
 */
async function handleReturnUrl(payload: ReturnUrlPayload, threeDSecurityKey: string) {
  const isValid = verifyReturnUrlHash(payload, threeDSecurityKey);

  if (!isValid) {
    console.error('Hash verification FAILED — refusing to trust this callback.');
    return;
  }

  if (payload.threeD_status !== 'SUCCESS') {
    console.log('3D Secure challenge did not succeed:', payload.threeD_status);
    return;
  }

  console.log('Hash verified, 3D Secure succeeded — finalizing the charge...');

  const result = await treps.threeDSecure.complete({
    oid: payload.oid,
    payment_id: payload.payment_id,
    transaction_id: payload.transaction_id,
  });

  console.log('Payment finalized:', result.payment_status_message);
}

async function main() {
  const init = await treps.threeDSecure.init({
    external_order_id: `example-3ds-${Date.now()}`,
    amount: 100,
    currency: 'TRY',
    installment: 1,
    client_ip: '127.0.0.1',
    return_url: 'https://your-site.example.com/payment/return',
    card: {
      card_owner_name: 'Mehmet Yılmaz',
      card_number: '5401341234567891',
      card_expire_year: '28',
      card_expire_month: '12',
      card_cvv: '000',
      card_owner_customer_id: 'CUS_EXAMPLE_3DS',
    },
  });

  console.log('Order created:', init.oid, init.external_order_id);

  const formHtml = Buffer.from(init.redirect_content, 'base64').toString('utf8');
  console.log('Decoded auto-submit form (render this in the customer\'s browser):\n', formHtml);

  // --- The rest happens after the bank redirects the browser back to your return_url. ---
  // Demonstrated below against a locally-crafted example payload, since we don't have a
  // live browser/bank round-trip in this script.
  const threeDSecurityKey = process.env.TREPS_3D_SECURITY_KEY ?? 'demo-secret-key';
  const examplePayload: Omit<ReturnUrlPayload, 'hash'> = {
    threeD_status: 'SUCCESS',
    oid: init.oid,
    payment_id: 'PAY-2-example',
    transaction_id: 'TRX-2-example',
    external_order_id: init.external_order_id,
    order_amount: '100.00',
    amount: '100.00',
    installment: '1',
    currency: 'TRY',
    complete_required: 'YES',
    duplicate_request: 'NO',
    payment_status: 4,
    threeD_secure_type: 'FULL',
    return_url: 'https://your-site.example.com/payment/return',
  };

  // In production this hash comes from the bank; here we compute one so the demo is runnable.
  const { createHash } = await import('node:crypto');
  const demoHash = (() => {
    const excluded = new Set(['hash', 'encoding', 'countdown']);
    const keys = Object.keys(examplePayload)
      .filter((k) => !excluded.has(k.toLowerCase()))
      .sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0));
    const escape = (v: unknown) => String(v).replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
    const input =
      keys.map((k) => escape((examplePayload as Record<string, unknown>)[k])).join('|') +
      '|' +
      escape(threeDSecurityKey);
    return createHash('sha512').update(input, 'utf8').digest('base64');
  })();

  await handleReturnUrl({ ...examplePayload, hash: demoHash }, threeDSecurityKey);
}

main().catch((err) => {
  if (err instanceof TrepsApiError) {
    console.error('Treps API error:', err.message, err.errors);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
});
