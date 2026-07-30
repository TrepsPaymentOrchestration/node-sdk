import type { TrepsClient } from '../client.js';
import type {
  MarketplaceConfigUpdateRequest,
  MarketplaceOrderApproveRequest,
  MarketplaceOrderCancelRequest,
  MarketplaceOrderCollectDeptRequest,
  MarketplaceOrderPayAllocateRequest,
  MarketplaceOrderPayAllocateResponseData,
  MarketplaceOrderPayRequest,
  MarketplaceOrderRefundRequest,
  MarketplaceOrderSeizeRequest,
  MarketplaceSettlementDetailRequest,
  MarketplaceSettlementDetailResponseData,
  MarketplaceSettlementSummaryExportRequest,
  MarketplaceSettlementSummaryRequest,
  MarketplaceSettlementSummaryResponseData,
  MarketplaceSubMerchant,
  MarketplaceSubMerchantAddRequest,
  MarketplaceSubMerchantFindRequest,
  MarketplaceSubMerchantFindResponseData,
  MarketplaceSubMerchantGetRequest,
  MarketplaceSubMerchantUpdateRequest,
} from '../types/marketplace.js';

/**
 * Pazaryeri (Marketplace / Split Payment) operations: sub-merchant registry, marketplace-wide
 * config, order approve/pay/seize/refund/collect/cancel, and settlement reporting. All map to
 * `/api/marketplace/*`. Async settlement report exports are tracked separately via
 * `treps.downloadJobs`.
 */
export class MarketplaceResource {
  constructor(private readonly client: TrepsClient) {}

  // ---- Sub-merchants ----

  /** POST /api/marketplace/submerchant/add — registers a new sub-merchant. `reference_id` must be unique. */
  addSubMerchant(request: MarketplaceSubMerchantAddRequest): Promise<MarketplaceSubMerchant> {
    return this.client.request<MarketplaceSubMerchant>('POST', '/api/marketplace/submerchant/add', request);
  }

  /** POST /api/marketplace/submerchant/update — every field but `reference_id` is optional. */
  updateSubMerchant(request: MarketplaceSubMerchantUpdateRequest): Promise<MarketplaceSubMerchant> {
    return this.client.request<MarketplaceSubMerchant>('POST', '/api/marketplace/submerchant/update', request);
  }

  /** POST /api/marketplace/submerchant/get */
  getSubMerchant(request: MarketplaceSubMerchantGetRequest): Promise<MarketplaceSubMerchant> {
    return this.client.request<MarketplaceSubMerchant>('POST', '/api/marketplace/submerchant/get', request);
  }

  /** POST /api/marketplace/submerchant/find — paginated, filterable sub-merchant search. */
  findSubMerchants(
    request: MarketplaceSubMerchantFindRequest = {},
  ): Promise<MarketplaceSubMerchantFindResponseData> {
    return this.client.request<MarketplaceSubMerchantFindResponseData>(
      'POST',
      '/api/marketplace/submerchant/find',
      request,
    );
  }

  /**
   * POST /api/marketplace/submerchant/import — bulk-registers sub-merchants in a single call.
   * The response shape isn't specified by the source contract — treat the resolved value as
   * opaque (likely a per-row result summary) until confirmed against a live response.
   */
  importSubMerchants(requests: MarketplaceSubMerchantAddRequest[]): Promise<unknown> {
    return this.client.request<unknown>('POST', '/api/marketplace/submerchant/import', requests);
  }

  // ---- Config ----

  /**
   * POST /api/marketplace/config — sets marketplace-wide settings, currently just whether
   * payment transfers require manual approval. There is NO read/GET endpoint for this value —
   * it's write-only, so keep track of what you set on your own side if you need to read it back.
   */
  updateConfig(request: MarketplaceConfigUpdateRequest): Promise<unknown> {
    return this.client.request<unknown>('POST', '/api/marketplace/config', request);
  }

  // ---- Orders ----

  /** POST /api/marketplace/order/approve — batch operation; the request body is a bare array, not a wrapper object. */
  approveOrders(requests: MarketplaceOrderApproveRequest[]): Promise<unknown> {
    return this.client.request<unknown>('POST', '/api/marketplace/order/approve', requests);
  }

  /** POST /api/marketplace/order/pay — batch operation; the request body is a bare array, not a wrapper object. */
  payOrders(requests: MarketplaceOrderPayRequest[]): Promise<unknown> {
    return this.client.request<unknown>('POST', '/api/marketplace/order/pay', requests);
  }

  /**
   * POST /api/marketplace/order/pay/allocate — batch operation; the request body is a bare
   * array, not a wrapper object.
   *
   * IMPORTANT: this operation is ATOMIC across the entire batch. When `data.success` is
   * `false`, NONE of the rows were actually applied — the whole list is rolled back — even if
   * some `data.items[].success` entries individually read `true`. Only treat a row as genuinely
   * successful when BOTH its own `item.success === true` AND the top-level `data.success ===
   * true`.
   */
  allocateOrderPayments(
    requests: MarketplaceOrderPayAllocateRequest[],
  ): Promise<MarketplaceOrderPayAllocateResponseData> {
    return this.client.request<MarketplaceOrderPayAllocateResponseData>(
      'POST',
      '/api/marketplace/order/pay/allocate',
      requests,
    );
  }

  /** POST /api/marketplace/order/seized — marks (part of) an order's funds as seized. */
  seizeOrder(request: MarketplaceOrderSeizeRequest): Promise<unknown> {
    return this.client.request<unknown>('POST', '/api/marketplace/order/seized', request);
  }

  /**
   * POST /api/marketplace/order/refund — refunds (part of) an order back to the buyer at the
   * sub-merchant level. Note: the reference MerchantPanel app doesn't use this endpoint — it
   * refunds marketplace orders via `payments.refund()`'s `sub_merchants` field instead.
   */
  refundOrder(request: MarketplaceOrderRefundRequest): Promise<unknown> {
    return this.client.request<unknown>('POST', '/api/marketplace/order/refund', request);
  }

  /** POST /api/marketplace/order/collectdept — collects an outstanding debt against an order. */
  collectOrderDebt(request: MarketplaceOrderCollectDeptRequest): Promise<unknown> {
    return this.client.request<unknown>('POST', '/api/marketplace/order/collectdept', request);
  }

  /**
   * POST /api/marketplace/order/cancel — cancels/voids an order at the sub-merchant level.
   * Note: the reference MerchantPanel app doesn't use this endpoint — it cancels/voids
   * marketplace orders via `payments.void()`'s `sub_merchants` field instead.
   */
  cancelOrder(request: MarketplaceOrderCancelRequest): Promise<unknown> {
    return this.client.request<unknown>('POST', '/api/marketplace/order/cancel', request);
  }

  // ---- Settlement reporting ----

  /** POST /api/marketplace/settlement/summary — paginated, per-sub-merchant settlement totals. */
  settlementSummary(
    request: MarketplaceSettlementSummaryRequest = {},
  ): Promise<MarketplaceSettlementSummaryResponseData> {
    return this.client.request<MarketplaceSettlementSummaryResponseData>(
      'POST',
      '/api/marketplace/settlement/summary',
      request,
    );
  }

  /**
   * POST /api/marketplace/settlement/summary/export — kicks off an async export job for the
   * settlement summary report. Track/download it via `treps.downloadJobs.search()` and
   * `treps.downloadJobs.download()`.
   */
  exportSettlementSummary(request: MarketplaceSettlementSummaryExportRequest): Promise<unknown> {
    return this.client.request<unknown>('POST', '/api/marketplace/settlement/summary/export', request);
  }

  /** POST /api/marketplace/settlement/detail — paginated, filterable per-order settlement detail. */
  settlementDetail(
    request: MarketplaceSettlementDetailRequest = {},
  ): Promise<MarketplaceSettlementDetailResponseData> {
    return this.client.request<MarketplaceSettlementDetailResponseData>(
      'POST',
      '/api/marketplace/settlement/detail',
      request,
    );
  }
}
