# @treps/node-sdk

Official Node.js / TypeScript SDK for the **Treps Payment Orchestration Platform**.

[![CI](https://github.com/TrepsPaymentOrchestration/node-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/TrepsPaymentOrchestration/node-sdk/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@treps/node-sdk.svg)](https://www.npmjs.com/package/@treps/node-sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

This v0.1 release covers the core integration flows: **Authentication**, **Financial
Transactions** (sale / pre-auth / post-auth / refund / void), **3D Secure**, the
**Secure Payment Page** (Hosted Page) and its **embedded IFrame** variant, **Query
Operations** (BIN lookup, transaction/order detail & reporting, commissions, installments,
saved-card search), **Card Operations** (add / update / remove a tokenized card), **Payment
Links**, **Insurance-sector Payments**, and **Pazaryeri (Marketplace / Split Payment)**
(sub-merchant registry, order approve/pay/seize/refund/collect/cancel, settlement reporting, and
async report downloads). See [Roadmap](#roadmap) for what's next.

Full API reference: **[REPLACE ME: public docs site URL]** (Transaction Types, 3D Secure,
Secure Payment Page, and Hash Verification pages).

## Install

```bash
npm install @treps/node-sdk
```

Requires Node.js 18 or newer (uses the native `fetch` API — zero runtime dependencies).

## Quickstart

```ts
import { TrepsClient } from '@treps/node-sdk';

const treps = new TrepsClient({
  username: process.env.TREPS_USERNAME!,
  password: process.env.TREPS_PASSWORD!,
  merchantId: Number(process.env.TREPS_MERCHANT_ID),
  environment: 'sandbox', // or 'production'
});

const result = await treps.payments.sale({
  external_order_id: 'ORDER-1001',
  amount: 800.5,
  currency: 'TRY',
  installment: 1,
  client_ip: '192.168.1.105',
  card: {
    card_owner_name: 'Mehmet Evirgen',
    card_number: '5401341234567891',
    card_expire_year: '28',
    card_expire_month: '12',
    card_cvv: '000',
    card_owner_customer_id: 'CUS_78945612',
  },
});

console.log(result.payment_status, result.payment_status_message);
```

The client authenticates lazily (on first request) and caches the token, re-authenticating
automatically once it expires — you never call `login()` yourself unless you want to warm the
cache up front.

## Financial transactions

```ts
await treps.payments.sale({ ... });      // direct charge
await treps.payments.preAuth({ ... });   // reserve funds
await treps.payments.postAuth({ transaction_id, external_transaction_id, clientIp });   // capture
await treps.payments.refund({ transaction_id, external_transaction_id, clientIp });     // full/partial refund
await treps.payments.void({ transaction_id, external_transaction_id, clientIp });       // full cancellation
```

`postAuth`, `refund`, and `void` each accept either `payment_id` or `transaction_id` to
identify the original transaction — see the JSDoc on each request type for details.

## 3D Secure

```ts
const init = await treps.threeDSecure.init({
  external_order_id: 'ORDER-1002',
  amount: 100,
  currency: 'TRY',
  installment: 1,
  client_ip: req.ip,
  return_url: 'https://your-site.com/payment/return',
  card: { /* ... */ },
});

// `init.redirect_content` is a base64-encoded HTML auto-submit form.
// Decode it and render it to redirect the customer's browser to their bank.
```

After the bank redirects back to your `return_url`, **verify the callback before trusting
it**, then complete the charge:

```ts
import { verifyReturnUrlHash } from '@treps/node-sdk';

app.post('/payment/return', (req, res) => {
  const isValid = verifyReturnUrlHash(req.body, process.env.TREPS_3D_SECURITY_KEY!);
  if (!isValid || req.body.threeD_status !== 'SUCCESS') {
    return res.redirect('/payment/failed');
  }

  treps.threeDSecure.complete({
    oid: req.body.oid,
    payment_id: req.body.payment_id,
    transaction_id: req.body.transaction_id,
  }).then((result) => {
    // finalize the order using `result`
  });
});
```

> **Never** trust `threeD_status === 'SUCCESS'` without a passing `verifyReturnUrlHash()`
> check first — the callback is a plain HTTP POST from the customer's browser and can be
> forged without it.

## Secure Payment Page (Hosted Page)

Let Treps host the entire payment form — redirect the customer to a URL instead of
collecting card details yourself:

```ts
const session = await treps.hostedPage.create({
  external_order_id: 'ORDER-1003',
  amount: 2500,
  currency: 'TRY',
  transaction_type: 1,
  return_url: 'https://your-site.com/payment/return',
  min_installment: 1,
  expire_date: '2026-12-31T23:59:59Z',
  customer_commission_plan_code: '',
  lang: 'tr',
  return_button_text: 'Return to store',
  return_button_url: 'https://your-site.com',
  redirect_timeout: 5,
});

// redirect the customer to `session.url`
```

The result is POSTed to your `return_url` the same way as the 3D Secure flow above (verify
with `verifyReturnUrlHash` first). You can also poll a session's status directly:

```ts
const status = await treps.hostedPage.query(session.token);
console.log(status.order.order_completed, status.order.order_success_amount);
```

### Embedded IFrame checkout

Same endpoint, `iframe_flag: 1` — embed the returned URL in an `<iframe>` on your own page
instead of redirecting to it, with optional inline styling:

```ts
const session = await treps.hostedPage.createIframe({
  external_order_id: 'ORDER-1004',
  amount: 2500,
  currency: 'TRY',
  transaction_type: 1,
  return_url: 'https://your-site.com/payment/return',
  iframe_web_uri: 'https://your-site.com/checkout',
  lang: 'tr',
  'css-variables': {
    'button-background-color': '#10b981',
    'font-family': 'Segoe UI, Roboto, sans-serif',
  },
});

// <iframe src={session.url}> on your checkout page
```

`query(session.token)` works the same way for both `create()` and `createIframe()` sessions —
it's the same underlying endpoint.

## Query operations

Read-only lookups and reporting — none of these trigger webhooks or change any state:

```ts
// BIN lookup
const bin = await treps.query.bin({ card_bin: '43550843' });

// Transaction / order detail
const tx = await treps.query.transactionDetail({ transaction_id: 'TRX-2-Tf8a6M5YtK' });
const order = await treps.query.orderDetail({ external_order_id: 'ORDER-1001' });

// Paginated reports
const transactions = await treps.query.transactionReport({ page: 1, page_size: 100 });
const orders = await treps.query.orderReport({ page: 1, page_size: 100 });

// Commissions
const schemes = await treps.query.customerCommissions();
const scheme = await treps.query.customerCommissionItems(schemes[0].code);

// Installment options for a card BIN + plan
const installments = await treps.query.installments({
  bin: '48248929',
  currency: 'TRY',
  planCode: 'Mus_01',
});

// Search saved/tokenized cards
const cards = await treps.query.cards({ customer_code: 'CARD10' });
```

## Card operations

Save, update, and remove tokenized cards (searching them is `treps.query.cards()` above,
since it's read-only):

```ts
const card = await treps.cards.add({
  card_owner_name: 'Mehmet Yılmaz',
  customer_code: 'CARD10',
  card_number: '5406675406675403',
  card_expire_date: '12/2040',
  card_alias: 'İş Bankası kartım',
  card_reference_code: 'ref-001',
});

await treps.cards.update({
  customer_code: 'CARD10',
  card_token: card.card_token,
  card_alias: 'New alias',
  card_owner_name: 'Mehmet Yılmaz',
  card_expire_date: '12/2040',
});

await treps.cards.remove({ customer_code: 'CARD10', card_token: card.card_token });
```

## Payment links

Create a shareable link (email/SMS/WhatsApp) that the customer opens to complete payment on a
Treps-hosted page — no card details ever touch your servers:

```ts
const link = await treps.paymentLinks.create({
  name: 'Invoice #1042',
  external_order_id: 'ORDER-1005',
  customer_commission_plan_code: '',
  amount: 2500,
  currency: 'TRY',
  transaction_type: 1,
  min_installment: 1,
  expire_date: '2026-12-31T23:59:59Z',
  onetime_flag: 1, // single-use: can't be paid again once completed
});

console.log(link.token); // share a URL built around this token, or query/list by it
```

```ts
const details = await treps.paymentLinks.get({ token: link.token });
console.log(details.have_completed_order, details.status);

const links = await treps.paymentLinks.list({ status: 1 });
```

> **Note:** the docs describe `status` inconsistently (a reference panel says `1`=active/`2`=expired,
> but real examples only ever show `0`/`1`). Prefer `have_completed_order` and `expire_date` over
> `status` for the checks that actually matter to you.

## Insurance-sector payments

The only endpoint with an insurance-specific request shape is the payment itself — it takes a
tokenized `card_insurance` reference (BIN + last four + the cardholder's tax ID) instead of raw
card details, and `is_moto` is mandatory:

```ts
const result = await treps.insurance.pay({
  external_order_id: 'ORDER-1006',
  amount: 800.5,
  currency: 'TRY',
  installment: 1,
  client_ip: req.ip,
  is_moto: true,
  card_insurance: {
    card_owner_name: 'Mehmet Yılmaz',
    card_bin: '12345678',
    card_last_four: '9876',
    owner_vkn_tckn: '1234567890',
    card_owner_customer_id: 'CUS_78945612',
  },
});
```

Voiding or refunding an insurance payment uses the exact same `treps.payments.void()` /
`treps.payments.refund()` methods as any other transaction — the docs site's "insurance
void/refund" entries are, at the wire level, identical to the regular ones (its "detached
refund" variant is in turn identical to its own regular refund entry, which looks like a
documentation copy/paste rather than an intentionally distinct contract), so nothing
insurance-specific is duplicated here.

## Pazaryeri (Marketplace / Split Payment)

Register sub-merchants, then approve and allocate a split-payment order's funds across them:

```ts
const subMerchant = await treps.marketplace.addSubMerchant({
  reference_id: 'SUB-001',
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

await treps.marketplace.updateSubMerchant({ reference_id: 'SUB-001', blocked_day_count: 5 });
const found = await treps.marketplace.findSubMerchants({ status: 1, page: 1, page_size: 10 });

await treps.marketplace.approveOrders([
  { oid: 'ORDER-OID-1001', sub_merchant_reference_id: 'SUB-001', partial_approve: false, approve_amount: 250 },
]);

const allocation = await treps.marketplace.allocateOrderPayments([
  { sub_merchant_reference_id: 'SUB-001', amount: 250, payment_reference_codes: ['PAY-REF-1'] },
]);
```

> **Atomic batch, read this before relying on `items[].success`:** `allocateOrderPayments` is
> atomic across the *whole* batch. If `allocation.success` is `false`, none of the rows were
> actually applied — the entire list is rolled back — even if some `allocation.items[].success`
> entries individually read `true`. A row only genuinely succeeded when both its own
> `item.success === true` **and** the top-level `allocation.success === true`.

`treps.marketplace.updateConfig({ payment_transfer_approve_required: 1 })` toggles whether
payment transfers require manual approval — there is **no read/GET endpoint** for this setting,
it's write-only.

Settlement (hakediş) reporting:

```ts
const summary = await treps.marketplace.settlementSummary({ sub_merchant_reference_ids: ['SUB-001'] });
const detail = await treps.marketplace.settlementDetail({ sub_merchant_reference_ids: ['SUB-001'], page: 1, page_size: 10 });
```

Split-payment orders can also be refunded/voided per sub-merchant via the regular payment
methods — pass `sub_merchants` (note the field is `reference_id` there, matching the request
shape rather than `sub_merchant_reference_id` used elsewhere):

```ts
await treps.payments.refund({
  transaction_id,
  external_transaction_id: 'REFUND-1001',
  clientIp: req.ip,
  reason: 'Müşteri iadesi',
  sub_merchants: [{ reference_id: 'SUB-001', refund_amount: 100 }],
});
```

Settlement summary exports run asynchronously — kick one off, then poll and download it via
`treps.downloadJobs`:

```ts
await treps.marketplace.exportSettlementSummary({
  report_name: 'settlement-summary-2026-07',
  filter: { sub_merchant_reference_ids: ['SUB-001'] },
});

const jobs = await treps.downloadJobs.search({ report_type: 1 }); // 1 = SubMerchantSettlement
const completed = jobs.items.find((job) => job.job_status === 2); // 2 = Completed

if (completed) {
  const file = await treps.downloadJobs.download(completed.id); // Buffer
}

await treps.downloadJobs.cancel(someJobId); // cancels a pending/in-progress job
```

## Error handling

Any failed request (non-2xx HTTP, or a 2xx response with `status: false`) throws
`TrepsApiError`:

```ts
import { TrepsApiError } from '@treps/node-sdk';

try {
  await treps.payments.sale({ /* ... */ });
} catch (err) {
  if (err instanceof TrepsApiError) {
    console.error(err.message, err.errors, err.httpStatus);
  }
  throw err;
}
```

## Examples

Runnable, self-contained scripts under [`examples/`](./examples):

| File | Demonstrates |
| --- | --- |
| [`quickstart.ts`](./examples/quickstart.ts) | `sale` followed by a `refund` |
| [`three-d-secure.ts`](./examples/three-d-secure.ts) | `threeDSecure.init`, decoding the redirect form, and verifying + completing the `return_url` callback |
| [`hosted-page.ts`](./examples/hosted-page.ts) | Creating a Secure Payment Page session and polling it by token |
| [`iframe.ts`](./examples/iframe.ts) | Embedded IFrame checkout with custom CSS variables |
| [`query.ts`](./examples/query.ts) | BIN lookup, transaction/order detail, reports, commissions, installments, and card search |
| [`card.ts`](./examples/card.ts) | Add, update, search, and remove a saved card |
| [`payment-link.ts`](./examples/payment-link.ts) | Create a payment link, query its status, and list links |
| [`insurance.ts`](./examples/insurance.ts) | An insurance-sector payment, then refunding it via the regular refund endpoint |
| [`marketplace.ts`](./examples/marketplace.ts) | Sub-merchant registration, order approve/allocate, settlement reporting, a split refund, and an async report export/download |

```bash
TREPS_USERNAME=... TREPS_PASSWORD=... TREPS_MERCHANT_ID=... npx tsx examples/quickstart.ts
```

## Environments

| Environment  | Base URL                   |
| ------------ | --------------------------- |
| `sandbox`    | `https://poapi.treps.tr`    |
| `production` | `https://api.treps.io`      |

Pass a custom `baseUrl` instead of `environment` to point at any other host (e.g. a local
mock server in tests).

## Roadmap

Not yet covered by this SDK (planned as fast-follow module):

- Closed Loop Wallet

Contributions and issues are welcome — see [SECURITY.md](./SECURITY.md) for reporting
vulnerabilities specifically.

## License

[MIT](./LICENSE)
