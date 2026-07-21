# @treps/node-sdk

Official Node.js / TypeScript SDK for the **Treps Payment Orchestration Platform**.

[![CI](https://github.com/TrepsPaymentOrchestration/node-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/TrepsPaymentOrchestration/node-sdk/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@treps/node-sdk.svg)](https://www.npmjs.com/package/@treps/node-sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

This v0.1 release covers the core integration flows: **Authentication**, **Financial
Transactions** (sale / pre-auth / post-auth / refund / void), **3D Secure**, and the
**Secure Payment Page** (Hosted Page). See [Roadmap](#roadmap) for what's next.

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

Not yet covered by this SDK (planned as fast-follow modules):

- IFrame-embedded checkout (same endpoint as Hosted Page, `iframe_flag: 1`)
- Card operations (tokenized/saved card management)
- Query operations, insurance, and payment links
- Closed Loop Wallet

Contributions and issues are welcome — see [SECURITY.md](./SECURITY.md) for reporting
vulnerabilities specifically.

## License

[MIT](./LICENSE)
