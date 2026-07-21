/**
 * Run with: TREPS_USERNAME=... TREPS_PASSWORD=... TREPS_MERCHANT_ID=... npx tsx examples/payment-link.ts
 *
 * Demonstrates creating a shareable payment link, querying its status, and listing links.
 */
import { TrepsApiError, TrepsClient } from '../src/index.js';

const treps = new TrepsClient({
  username: process.env.TREPS_USERNAME ?? '',
  password: process.env.TREPS_PASSWORD ?? '',
  merchantId: Number(process.env.TREPS_MERCHANT_ID ?? 0),
  environment: 'sandbox',
});

async function main() {
  const link = await treps.paymentLinks.create({
    name: 'Example invoice',
    external_order_id: `example-link-${Date.now()}`,
    customer_commission_plan_code: '',
    amount: 2500,
    currency: 'TRY',
    transaction_type: 1,
    min_installment: 1,
    expire_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    // Single-use: the link can't be paid again once completed.
    onetime_flag: 1,
    buyer: {
      customer_id: 'CUST-EXAMPLE',
      name: 'Mehmet',
      surname: 'Yılmaz',
      email: 'mehmet.yilmaz@example.com',
      phone_number: '5324567890',
    },
  });

  console.log('Share this link (token):', link.token);

  const details = await treps.paymentLinks.get({ token: link.token });
  console.log('have_completed_order:', details.have_completed_order, '| status:', details.status);

  const list = await treps.paymentLinks.list({ token: link.token });
  console.log(`Payment links matching this token: ${list.total_count} total`);
}

main().catch((err) => {
  if (err instanceof TrepsApiError) {
    console.error('Treps API error:', err.message, err.errors);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
});
