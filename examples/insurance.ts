/**
 * Run with: TREPS_USERNAME=... TREPS_PASSWORD=... TREPS_MERCHANT_ID=... npx tsx examples/insurance.ts
 *
 * Demonstrates an insurance-sector payment. Note this is the only insurance-specific endpoint —
 * voiding or refunding an insurance payment uses treps.payments.void()/refund() exactly like any
 * other transaction (see quickstart.ts).
 */
import { TrepsApiError, TrepsClient } from '../src/index.js';

const treps = new TrepsClient({
  username: process.env.TREPS_USERNAME ?? '',
  password: process.env.TREPS_PASSWORD ?? '',
  merchantId: Number(process.env.TREPS_MERCHANT_ID ?? 0),
  environment: 'sandbox',
});

async function main() {
  const result = await treps.insurance.pay({
    external_order_id: `example-insurance-${Date.now()}`,
    amount: 800.5,
    currency: 'TRY',
    installment: 1,
    client_ip: '127.0.0.1',
    is_moto: true,
    card_insurance: {
      card_owner_name: 'Mehmet Yılmaz',
      card_bin: '12345678',
      card_last_four: '9876',
      owner_vkn_tckn: '1234567890',
      card_owner_customer_id: 'CUS_EXAMPLE_INS',
    },
  });

  console.log('Insurance payment result:', result.payment_status_message, result.transaction_id);

  // Refunding/voiding uses the exact same endpoints as a regular payment:
  const refund = await treps.payments.refund({
    transaction_id: result.transaction_id,
    external_transaction_id: `${result.external_transaction_id}-refund`,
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
