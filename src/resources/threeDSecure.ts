import type { TrepsClient } from '../client.js';
import type {
  ThreeDSecureCompleteRequest,
  ThreeDSecureCompleteResponseData,
  ThreeDSecureInitRequest,
  ThreeDSecureInitResponseData,
} from '../types/threeDSecure.js';

/**
 * 3D Secure operations. `init` starts the challenge (returns an HTML form to redirect the
 * customer's browser to their bank); after the bank redirects back to your `return_url`
 * (verify with `verifyReturnUrlHash`), call `complete` to finalize the charge.
 */
export class ThreeDSecureResource {
  constructor(private readonly client: TrepsClient) {}

  /** POST /api/payment/pay3d */
  init(request: ThreeDSecureInitRequest): Promise<ThreeDSecureInitResponseData> {
    return this.client.request<ThreeDSecureInitResponseData>('POST', '/api/payment/pay3d', request);
  }

  /** POST /api/payment/pay3d/complete */
  complete(request: ThreeDSecureCompleteRequest): Promise<ThreeDSecureCompleteResponseData> {
    return this.client.request<ThreeDSecureCompleteResponseData>(
      'POST',
      '/api/payment/pay3d/complete',
      request,
    );
  }
}
