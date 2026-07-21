import type { TrepsClient } from '../client.js';
import type {
  HostedPageInitRequest,
  HostedPageInitResponseData,
  HostedPageQueryResponseData,
} from '../types/hostedPage.js';

/**
 * Secure Payment Page (Hosted Page) operations. `create` returns a URL you redirect the
 * customer to; Treps hosts the entire payment form, then POSTs the result to your
 * `return_url` (verify with `verifyReturnUrlHash`). `query` lets you poll a session's status
 * by its token instead of (or in addition to) relying on the return_url callback.
 */
export class HostedPageResource {
  constructor(private readonly client: TrepsClient) {}

  /** POST /api/payment/hostedpage with iframe_flag: 0 */
  create(request: HostedPageInitRequest): Promise<HostedPageInitResponseData> {
    return this.client.request<HostedPageInitResponseData>('POST', '/api/payment/hostedpage', {
      ...request,
      iframe_flag: 0,
    });
  }

  /** GET /api/payment/hostedpage/{token} */
  query(token: string): Promise<HostedPageQueryResponseData> {
    return this.client.request<HostedPageQueryResponseData>(
      'GET',
      `/api/payment/hostedpage/${encodeURIComponent(token)}`,
    );
  }
}
