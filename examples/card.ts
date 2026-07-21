/**
 * Run with: TREPS_USERNAME=... TREPS_PASSWORD=... TREPS_MERCHANT_ID=... npx tsx examples/card.ts
 *
 * Demonstrates saved/tokenized card management: add, update, remove, and (via the query
 * resource) search.
 */
import { TrepsApiError, TrepsClient } from '../src/index.js';

const treps = new TrepsClient({
  username: process.env.TREPS_USERNAME ?? '',
  password: process.env.TREPS_PASSWORD ?? '',
  merchantId: Number(process.env.TREPS_MERCHANT_ID ?? 0),
  environment: 'sandbox',
});

async function main() {
  const customerCode = `example-customer-${Date.now()}`;

  const added = await treps.cards.add({
    card_owner_name: 'Mehmet Yılmaz',
    customer_code: customerCode,
    card_number: '5406675406675403',
    card_expire_date: '12/2040',
    card_alias: 'İş Bankası kartım',
    card_reference_code: `ref-${Date.now()}`,
  });
  console.log('Card added, token:', added.card_token);

  await treps.cards.update({
    customer_code: customerCode,
    card_token: added.card_token,
    card_alias: 'Yeni takma ad',
    card_owner_name: 'Mehmet Yılmaz',
    card_expire_date: '12/2040',
  });
  console.log('Card alias updated');

  const found = await treps.query.cards({ customer_code: customerCode });
  console.log(`Cards for ${customerCode}:`, found.cards.length);

  const removed = await treps.cards.remove({ customer_code: customerCode, card_token: added.card_token });
  console.log('Card removed:', removed.removed);
}

main().catch((err) => {
  if (err instanceof TrepsApiError) {
    console.error('Treps API error:', err.message, err.errors);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
});
