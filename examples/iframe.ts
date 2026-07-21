/**
 * Run with: TREPS_USERNAME=... TREPS_PASSWORD=... TREPS_MERCHANT_ID=... npx tsx examples/iframe.ts
 *
 * Demonstrates the embedded IFrame checkout — the same `/api/payment/hostedpage` endpoint as
 * the Secure Payment Page, but with `iframe_flag: 1` and styling via `css-variables`.
 */
import { TrepsApiError, TrepsClient } from '../src/index.js';

const treps = new TrepsClient({
  username: process.env.TREPS_USERNAME ?? '',
  password: process.env.TREPS_PASSWORD ?? '',
  merchantId: Number(process.env.TREPS_MERCHANT_ID ?? 0),
  environment: 'sandbox',
});

async function main() {
  const session = await treps.hostedPage.createIframe({
    external_order_id: `example-iframe-${Date.now()}`,
    amount: 2500,
    currency: 'TRY',
    transaction_type: 1,
    return_url: 'https://example.com/payment/return',
    iframe_web_uri: 'https://example.com/checkout',
    lang: 'tr',
    'css-variables': {
      'text-color': '#1f2937',
      'font-family': 'Segoe UI, Roboto, sans-serif',
      'font-size': '16px',
      'button-background-color': '#10b981',
      'button-background-color-hover': '#059669',
      'hide-installments': '0',
      'hide-pay-button': '0',
    },
  });

  console.log('Embed this in an <iframe src="...">:', session.url);
  console.log('Session token (for polling):', session.token);

  // query() works the same way for both createIframe() and create() (Hosted Page) sessions.
  const status = await treps.hostedPage.query(session.token);
  console.log('Order completed?', status.order.order_completed);
}

main().catch((err) => {
  if (err instanceof TrepsApiError) {
    console.error('Treps API error:', err.message, err.errors);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
});
