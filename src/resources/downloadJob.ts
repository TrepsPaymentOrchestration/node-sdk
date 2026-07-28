import type { TrepsClient } from '../client.js';
import type { DownloadJobSearchRequest, DownloadJobSearchResponseData } from '../types/downloadJob.js';

/**
 * Async report generation/download jobs (`/api/downloadjob/*`). Today the only producer in this
 * SDK is `treps.marketplace.exportSettlementSummary()`, but the endpoint itself isn't
 * marketplace-specific (see `report_type`), so it's exposed as its own top-level resource.
 */
export class DownloadJobResource {
  constructor(private readonly client: TrepsClient) {}

  /** POST /api/downloadjob/search — paginated, filterable list of report jobs. */
  search(request: DownloadJobSearchRequest = {}): Promise<DownloadJobSearchResponseData> {
    return this.client.request<DownloadJobSearchResponseData>('POST', '/api/downloadjob/search', request);
  }

  /**
   * GET /api/downloadjob/{id}/download — downloads the finished file for a job whose
   * `job_status` is `2` (Completed). Resolves with the raw file bytes; write them to disk or
   * pipe them onward however your app needs.
   */
  download(id: number): Promise<Buffer> {
    return this.client.requestBinary('GET', `/api/downloadjob/${encodeURIComponent(String(id))}/download`);
  }

  /** DELETE /api/downloadjob/{id}/cancel — cancels a pending or in-progress job. */
  cancel(id: number): Promise<unknown> {
    return this.client.request<unknown>('DELETE', `/api/downloadjob/${encodeURIComponent(String(id))}/cancel`);
  }
}
