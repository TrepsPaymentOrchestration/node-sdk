import type { TrepsClient } from '../client.js';
import type {
  PaymentLinkCreateRequest,
  PaymentLinkCreateResponseData,
  PaymentLinkListRequest,
  PaymentLinkListResponseData,
  PaymentLinkQueryRequest,
  PaymentLinkQueryResponseData,
} from '../types/paymentLink.js';

/**
 * Shareable payment links (email/SMS/WhatsApp) — the customer completes payment on a Treps-
 * hosted page reached via the link, no card details ever touch your servers.
 */
export class PaymentLinkResource {
  constructor(private readonly client: TrepsClient) {}

  /** POST /api/payment/createpaylink */
  create(request: PaymentLinkCreateRequest): Promise<PaymentLinkCreateResponseData> {
    return this.client.request<PaymentLinkCreateResponseData>(
      'POST',
      '/api/payment/createpaylink',
      request,
    );
  }

  /** POST /api/payment/getpaylink — full details + payment status for a link, by its token. */
  get(request: PaymentLinkQueryRequest): Promise<PaymentLinkQueryResponseData> {
    return this.client.request<PaymentLinkQueryResponseData>('POST', '/api/payment/getpaylink', request);
  }

  /** POST /api/payment/listpaylinks — paginated, filterable list of payment links. */
  list(request: PaymentLinkListRequest = {}): Promise<PaymentLinkListResponseData> {
    return this.client.request<PaymentLinkListResponseData>('POST', '/api/payment/listpaylinks', request);
  }
}
