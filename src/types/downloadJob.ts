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

/** A single job row, as returned by POST /api/downloadjob/search. */
export interface DownloadJob {
  id: number;
  report_type: number;
  report_name: string;
  /** 0 = Pending, 1 = Processing, 2 = Completed, 3 = Failed, 4 = Cancelling, 5 = Cancelled. */
  job_status: number;
  total_row_count: number;
  processed_row_count: number;
  progress_percentage: number;
  error_message: string | null;
  /** ISO 8601 datetime. */
  insert_date: string;
  /** ISO 8601 datetime. */
  started_date: string | null;
  /** ISO 8601 datetime. */
  completed_date: string | null;
  /** ISO 8601 datetime. */
  cancelled_date: string | null;
}

export interface DownloadJobSearchResponseData {
  items: DownloadJob[];
  total_count: number;
  page: number;
  page_size: number;
}
