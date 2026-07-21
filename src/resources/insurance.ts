import type { TrepsClient } from '../client.js';
import type { InsurancePaymentRequest, InsurancePaymentResponseData } from '../types/insurance.js';

/**
 * Insurance-sector payments. Per the docs site, only the initial payment (`pay`) has an
 * insurance-specific request shape (a tokenized `card_insurance` reference instead of raw card
 * details, plus mandatory `is_moto`). Voiding or refunding an insurance payment uses the exact
 * same endpoints and request/response shapes as any other payment — use
 * `treps.payments.void()` / `treps.payments.refund()` for those; there is nothing
 * insurance-specific to wrap. (The docs site's "detached refund" entry for insurance is, as of
 * this writing, byte-for-byte identical to its regular refund entry — likely a documentation
 * copy/paste rather than a distinct contract — so it isn't exposed as a separate method here.)
 */
export class InsuranceResource {
  constructor(private readonly client: TrepsClient) {}

  /** POST /api/payment/pay-insurance */
  pay(request: InsurancePaymentRequest): Promise<InsurancePaymentResponseData> {
    return this.client.request<InsurancePaymentResponseData>('POST', '/api/payment/pay-insurance', request);
  }
}
