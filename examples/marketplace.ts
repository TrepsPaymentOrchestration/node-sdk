/**
 * Run with: TREPS_USERNAME=... TREPS_PASSWORD=... TREPS_MERCHANT_ID=... npx tsx examples/marketplace.ts
 *
 * Demonstrates Pazaryeri (Marketplace / Split Payment): registering a sub-merchant, approving
 * and allocating an order's split payment, settlement reporting, and exporting/downloading a
 * settlement report via the async download job resource.
 */
import { TrepsApiError, TrepsClient } from '../src/index.js';

const treps = new TrepsClient({
  username: process.env.TREPS_USERNAME ?? '',
  password: process.env.TREPS_PASSWORD ?? '',
  merchantId: Number(process.env.TREPS_MERCHANT_ID ?? 0),
  environment: 'sandbox',
});

async function main() {
  const referenceId = `example-submerchant-${Date.now()}`;

  const subMerchant = await treps.marketplace.addSubMerchant({
    reference_id: referenceId,
    name: 'Örnek Mağaza A.Ş.',
    sole_prop_flag: 0,
    tax_office: 'Kadıköy',
    vkn_tckn: '1234567890',
    address: 'Örnek Mahallesi No:1',
    district: 'Kadıköy',
    province_code: '34',
    country_alpha3: 'TUR',
    email: 'ornek@example.com',
    phone: '+905551234567',
    accounting_transfer_method: 1,
    iban_owner_name: 'Örnek Mağaza A.Ş.',
    iban: 'TR000006100000000000000001',
    contact_name: 'Ayşe',
    contact_surname: 'Yılmaz',
    blocked_day_count: 3,
    status: 1,
  });
  console.log('Sub-merchant registered:', subMerchant.reference_id, subMerchant.sole_prop_flag_desc);

  await treps.marketplace.updateSubMerchant({ reference_id: referenceId, blocked_day_count: 5 });
  console.log('Sub-merchant updated (blocked_day_count -> 5)');

  const found = await treps.marketplace.findSubMerchants({ status: 1, page: 1, page_size: 10 });
  console.log(`Active sub-merchants: ${found.total_count}`);

  // Require manual approval before marketplace payment transfers execute. No read endpoint
  // exists for this setting — track what you set on your own side.
  await treps.marketplace.updateConfig({ payment_transfer_approve_required: 1 });

  // Approve a split-payment order's allocation for this sub-merchant, then release it.
  await treps.marketplace.approveOrders([
    { oid: 'ORDER-OID-1001', sub_merchant_reference_id: referenceId, partial_approve: false, approve_amount: 250 },
  ]);

  const allocation = await treps.marketplace.allocateOrderPayments([
    { sub_merchant_reference_id: referenceId, amount: 250, payment_reference_codes: ['PAY-REF-1'] },
  ]);
  // IMPORTANT: this call is atomic across the whole batch — if `allocation.success` is false,
  // NONE of the rows were applied, even ones whose own `item.success` reads true.
  if (allocation.success) {
    console.log('Allocation applied:', allocation.items.map((item) => item.sub_merchant_reference_id));
  } else {
    console.error('Allocation rolled back entirely:', allocation.message);
  }

  const summary = await treps.marketplace.settlementSummary({ sub_merchant_reference_ids: [referenceId] });
  console.log('Settlement summary:', summary.items[0]?.net_balance);

  const detail = await treps.marketplace.settlementDetail({ sub_merchant_reference_ids: [referenceId], page: 1, page_size: 10 });
  console.log(`Settlement detail rows: ${detail.total_count}`);

  // A refund that's split back across the sub-merchants that were paid on the original order.
  await treps.payments.refund({
    transaction_id: 'TRX-EXAMPLE',
    external_transaction_id: 'REFUND-1001',
    clientIp: '192.168.1.105',
    reason: 'Müşteri iadesi',
    sub_merchants: [{ reference_id: referenceId, refund_amount: 100 }],
  });

  // Export the settlement summary report asynchronously, then poll and download it.
  await treps.marketplace.exportSettlementSummary({
    report_name: `settlement-summary-${Date.now()}`,
    filter: { sub_merchant_reference_ids: [referenceId] },
  });

  const jobs = await treps.downloadJobs.search({ report_type: 1, page: 1, page_size: 5 });
  const completedJob = jobs.items.find((job) => job.job_status === 2);
  if (completedJob) {
    const file = await treps.downloadJobs.download(completedJob.id);
    console.log(`Downloaded report: ${file.byteLength} bytes`);
  } else {
    console.log('No completed download job yet — poll downloadJobs.search() again shortly.');
  }
}

main().catch((err) => {
  if (err instanceof TrepsApiError) {
    console.error('Treps API error:', err.message, err.errors);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
});
