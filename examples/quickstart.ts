/**
 * Run with: TREPS_USERNAME=... TREPS_PASSWORD=... TREPS_MERCHANT_ID=... npx tsx examples/quickstart.ts
 *
 * Demonstrates a direct sale followed by a full refund against the sandbox environment.
 */
import { TrepsApiError, TrepsClient } from '../src/index.js';

const treps = new TrepsClient({
  username: process.env.TREPS_USERNAME ?? '',
  password: process.env.TREPS_PASSWORD ?? '',
  merchantId: Number(process.env.TREPS_MERCHANT_ID ?? 0),
  environment: 'sandbox',
});

async function main() {
  const externalOrderId = `example-order-${Date.now()}`;

  const sale = await treps.payments.sale({
    external_order_id: externalOrderId,
    amount: 10.5,
    currency: 'TRY',
    installment: 1,
    client_ip: '127.0.0.1',
    card: {
      card_owner_name: 'Mehmet Yılmaz',
      card_number: '5401341234567891',
      card_expire_year: '28',
      card_expire_month: '12',
      card_cvv: '000',
      card_owner_customer_id: 'CUS_EXAMPLE_1',
    },
  });

  console.log('Sale result:', sale.payment_status_message, sale.transaction_id);

  const refund = await treps.payments.refund({
    transaction_id: sale.transaction_id,
    external_transaction_id: `${externalOrderId}-refund`,
    clientIp: '127.0.0.1',
  });

  console.log('Refund result:', refund.result_message);
}

main().catch((err) => {
  if (err instanceof TrepsApiError) {
    console.error('Treps API error:', err.message, err.errors);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
});
