import type { TrepsClient } from '../client.js';
import type { PaymentResponseData } from '../types/common.js';
import type {
  PostAuthRequest,
  PostAuthResponseData,
  PreAuthRequest,
  RefundOrVoidResponseData,
  RefundRequest,
  SaleRequest,
  VoidRequest,
} from '../types/payments.js';

/**
 * Financial transaction operations: sale, pre-authorization, post-authorization (capture),
 * refund, and void. All map to `/api/payment/*`.
 */
export class PaymentsResource {
  constructor(private readonly client: TrepsClient) {}

  /** POST /api/payment/pay with transaction_type: 1 — a direct, single-step charge. */
  sale(request: SaleRequest): Promise<PaymentResponseData> {
    return this.client.request<PaymentResponseData>('POST', '/api/payment/pay', {
      ...request,
      transaction_type: 1,
    });
  }

  /** POST /api/payment/pay with transaction_type: 2 — reserves funds without capturing them. */
  preAuth(request: PreAuthRequest): Promise<PaymentResponseData> {
    return this.client.request<PaymentResponseData>('POST', '/api/payment/pay', {
      ...request,
      transaction_type: 2,
    });
  }

  /** POST /api/payment/postauth — captures a previous PreAuth, fully or partially. */
  postAuth(request: PostAuthRequest): Promise<PostAuthResponseData> {
    return this.client.request<PostAuthResponseData>('POST', '/api/payment/postauth', request);
  }

  /** POST /api/payment/refund — refunds a previous sale/postAuth, fully or partially. */
  refund(request: RefundRequest): Promise<RefundOrVoidResponseData> {
    return this.client.request<RefundOrVoidResponseData>('POST', '/api/payment/refund', request);
  }

  /** POST /api/payment/void — fully cancels a previous sale/preAuth. */
  void(request: VoidRequest): Promise<RefundOrVoidResponseData> {
    return this.client.request<RefundOrVoidResponseData>('POST', '/api/payment/void', request);
  }
}
