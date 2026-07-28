/**
 * Async report generation/download jobs, `/api/downloadjob/*`. Not marketplace-specific by
 * design (see `report_type`), but today the only producer in this SDK is
 * `treps.marketplace.exportSettlementSummary()`.
 */

/** POST /api/downloadjob/search */
export interface DownloadJobSearchRequest {
  /** 1 = SubMerchantSettlement (marketplace hakediş/settlement özeti). */
  report_type?: number;
  /** 0 = Pending, 1 = Processing, 2 = Completed, 3 = Failed, 4 = Cancelling, 5 = Cancelled. */
  job_status?: number;
  page?: number;
  page_size?: number;
}

/**
 * A single job row. Only `id`, `report_type`, and `job_status` are confirmed by the source
 * contract — additional properties (e.g. timestamps, the originating filter) are almost
 * certainly present but unspecified, so they're left as opaque `unknown` values rather than
 * guessed at.
 */
export interface DownloadJobItem {
  id: number;
  report_type: number;
  job_status: number;
  [key: string]: unknown;
}

export interface DownloadJobSearchResponseData {
  items: DownloadJobItem[];
  total_count: number;
  page: number;
  page_size: number;
}
