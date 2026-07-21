/**
 * Run with: TREPS_USERNAME=... TREPS_PASSWORD=... TREPS_MERCHANT_ID=... npx tsx examples/query.ts
 *
 * Demonstrates the read-only query/reporting operations: BIN lookup, transaction and order
 * detail, paginated reports, commission schemes, installment options, and saved-card search.
 */
import { TrepsApiError, TrepsClient } from '../src/index.js';

const treps = new TrepsClient({
  username: process.env.TREPS_USERNAME ?? '',
  password: process.env.TREPS_PASSWORD ?? '',
  merchantId: Number(process.env.TREPS_MERCHANT_ID ?? 0),
  environment: 'sandbox',
});

async function main() {
  const bin = await treps.query.bin({ card_bin: '43550843' });
  console.log('BIN lookup:', bin.card_brand, bin.card_network, bin.card_country);

  const report = await treps.query.transactionReport({ page: 1, page_size: 10 });
  console.log(`Transaction report: ${report.length} transaction(s) on this page`);

  if (report[0]) {
    const detail = await treps.query.transactionDetail({ transaction_id: report[0].transaction_id });
    console.log('Transaction detail:', detail.transaction_id, detail.result_message ?? detail.transaction_status);
  }

  const orders = await treps.query.orderReport({ page: 1, page_size: 10 });
  console.log(`Order report: ${orders.total_count} order(s) total`);

  if (orders.data[0]) {
    const orderDetail = await treps.query.orderDetail({ external_order_id: orders.data[0].external_order_id });
    console.log('Order detail products:', orderDetail.order.products.map((p) => p.name));
  }

  const schemes = await treps.query.customerCommissions();
  console.log(`Commission schemes: ${schemes.length}`);

  if (schemes[0]) {
    const items = await treps.query.customerCommissionItems(schemes[0].code);
    console.log('Commission items for', schemes[0].code, ':', items.items.length);
  }

  const installments = await treps.query.installments({
    bin: '48248929',
    amount: 100,
    currency: 'TRY',
    planCode: 'Mus_01',
  });
  console.log('Installment options:', installments.installments);

  const cards = await treps.query.cards({ customer_code: 'CARD10' });
  console.log(`Saved cards for CARD10: ${cards.cards.length}`);
}

main().catch((err) => {
  if (err instanceof TrepsApiError) {
    console.error('Treps API error:', err.message, err.errors);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
});
