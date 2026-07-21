import type { TrepsClient } from '../client.js';
import type {
  HostedPageInitRequest,
  HostedPageInitResponseData,
  HostedPageQueryResponseData,
  IFrameInitRequest,
} from '../types/hostedPage.js';

/**
 * Secure Payment Page (Hosted Page) and embedded IFrame checkout — both are the same
 * `/api/payment/hostedpage` endpoint, distinguished only by `iframe_flag`. `create` (Hosted
 * Page) and `createIframe` (embedded) both return a URL/token; Treps then POSTs the result to
 * your `return_url` (verify with `verifyReturnUrlHash`). `query` lets you poll either kind of
 * session's status by its token instead of (or in addition to) relying on the return_url
 * callback.
 */
export class HostedPageResource {
  constructor(private readonly client: TrepsClient) {}

  /** POST /api/payment/hostedpage with iframe_flag: 0 — full-page redirect checkout. */
  create(request: HostedPageInitRequest): Promise<HostedPageInitResponseData> {
    return this.client.request<HostedPageInitResponseData>('POST', '/api/payment/hostedpage', {
      ...request,
      iframe_flag: 0,
    });
  }

  /**
   * POST /api/payment/hostedpage with iframe_flag: 1 — embed the returned `url` in an
   * `<iframe src="...">` on `request.iframe_web_uri` instead of redirecting the whole page.
   */
  createIframe(request: IFrameInitRequest): Promise<HostedPageInitResponseData> {
    return this.client.request<HostedPageInitResponseData>('POST', '/api/payment/hostedpage', {
      ...request,
      iframe_flag: 1,
    });
  }

  /** GET /api/payment/hostedpage/{token} — works for both create() and createIframe() sessions. */
  query(token: string): Promise<HostedPageQueryResponseData> {
    return this.client.request<HostedPageQueryResponseData>(
      'GET',
      `/api/payment/hostedpage/${encodeURIComponent(token)}`,
    );
  }
}
