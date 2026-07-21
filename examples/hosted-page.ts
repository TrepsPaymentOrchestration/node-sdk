/**
 * Run with: TREPS_USERNAME=... TREPS_PASSWORD=... TREPS_MERCHANT_ID=... npx tsx examples/hosted-page.ts
 *
 * Demonstrates creating a Secure Payment Page (Hosted Page) session and then polling its
 * status by token — an alternative (or complement) to relying solely on the return_url callback.
 */
import { TrepsClient } from '../src/index.js';

const treps = new TrepsClient({
  username: process.env.TREPS_USERNAME ?? '',
  password: process.env.TREPS_PASSWORD ?? '',
  merchantId: Number(process.env.TREPS_MERCHANT_ID ?? 0),
  environment: 'sandbox',
});

async function main() {
  const session = await treps.hostedPage.create({
    external_order_id: `example-hpp-${Date.now()}`,
    amount: 2500,
    currency: 'TRY',
    transaction_type: 1,
    return_url: 'https://example.com/payment/return',
    min_installment: 1,
    expire_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    customer_commission_plan_code: '',
    lang: 'tr',
    return_button_text: 'Return to store',
    return_button_url: 'https://example.com',
    redirect_timeout: 5,
  });

  console.log('Redirect the customer to:', session.url);
  console.log('Session token (for polling):', session.token);

  const status = await treps.hostedPage.query(session.token);
  console.log('Order completed?', status.order.order_completed);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
