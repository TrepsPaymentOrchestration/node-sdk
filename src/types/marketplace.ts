/**
 * Pazaryeri (Marketplace / Split Payment) — sub-merchant registry, marketplace-wide config,
 * order approve/pay/seize/refund/collect/cancel, and settlement reporting.
 * All request paths are under `/api/marketplace/*`.
 */

// ---- Sub-merchants (/api/marketplace/submerchant/*) ----

/** POST /api/marketplace/submerchant/add */
export interface MarketplaceSubMerchantAddRequest {
  /** Must be unique across all of your sub-merchants. */
  reference_id: string;
  name: string;
  commercial_name?: string;
  /** Legal entity type enum (e.g. sole proprietorship vs. company). */
  sole_prop_flag: number;
  tax_office: string;
  vkn_tckn: string;
  address: string;
  district: string;
  province_code: string;
  /** ISO 3166-1 alpha-3, e.g. "TUR". */
  country_alpha3: string;
  email: string;
  phone: string;
  /** e.g. 1 = IBAN. */
  accounting_transfer_method: number;
  iban_owner_name: string;
  iban: string;
  wallet_account_code?: string;
  contact_name: string;
  contact_surname: string;
  /** Valör (settlement hold) day count. */
  blocked_day_count: number;
  /** 1 = active, 0 = passive. */
  status: number;
}

/** POST /api/marketplace/submerchant/update — every field but `reference_id` is optional. */
export type MarketplaceSubMerchantUpdateRequest = Partial<Omit<MarketplaceSubMerchantAddRequest, 'reference_id'>> & {
  reference_id: string;
};

/** POST /api/marketplace/submerchant/get */
export interface MarketplaceSubMerchantGetRequest {
  reference_id: string;
}

export interface MarketplaceSubMerchant extends MarketplaceSubMerchantAddRequest {
  accounting_transfer_method_desc: string;
  sole_prop_flag_desc: string;
  /** ISO 8601 datetime. */
  insert_date: string;
}

/** POST /api/marketplace/submerchant/find */
export interface MarketplaceSubMerchantFindRequest {
  reference_id?: string;
  reference_ids?: string[];
  name?: string;
  commercial_name?: string;
  /** Legal entity type enum. 1=BIREYSEL, 2=SAHIS, 3=LTD, 4=AS, 5=DERNEK. */
  sole_prop_flag?: number;
  tax_office?: string;
  vkn_tckn?: string;
  district?: string;
  province_code?: string;
  /** ISO 3166-1 alpha-3, e.g. "TUR". */
  country_alpha3?: string;
  email?: string;
  phone?: string;
  /** 1=IBAN, 2=WALLET. */
  accounting_transfer_method?: number;
  iban_owner_name?: string;
  iban?: string;
  wallet_account_code?: string;
  /**
   * 1 = active, 0 = passive. Not reliably honored server-side for filtering — MerchantPanel
   * stopped sending it and filters active/inactive client-side instead. Kept here for
   * completeness.
   */
  status?: number;
  page?: number;
  page_size?: number;
}

export interface MarketplaceSubMerchantFindResponseData {
  items: MarketplaceSubMerchant[];
  total_count: number;
  page: number;
  page_size: number;
}

// ---- Config (/api/marketplace/config) ----

/** POST /api/marketplace/config */
export interface MarketplaceConfigUpdateRequest {
  /** 1 = require manual approval before a marketplace payment transfer executes, 0 = no approval required. */
  payment_transfer_approve_required: number;
}

// ---- Orders (/api/marketplace/order/*) ----

/** One row of the POST /api/marketplace/order/approve batch (the request body is a bare array of these). */
export interface MarketplaceOrderApproveRequest {
  oid: string;
  sub_merchant_reference_id: string;
  partial_approve: boolean;
  approve_amount: number;
}

/** One row of the POST /api/marketplace/order/pay batch (the request body is a bare array of these). */
export interface MarketplaceOrderPayRequest {
  oid: string;
  sub_merchant_reference_id: string;
  partial_pay: boolean;
  pay_amount: number;
  payment_reference_codes: string[];
}

/** One row of the POST /api/marketplace/order/pay/allocate batch (the request body is a bare array of these). */
export interface MarketplaceOrderPayAllocateRequest {
  sub_merchant_reference_id: string;
  amount: number;
  payment_reference_codes: string[];
}

export interface MarketplaceOrderPayAllocation {
  oid: string;
  applied_amount: number;
}

export interface MarketplaceOrderPayAllocateResultItem {
  sub_merchant_reference_id: string;
  success: boolean;
  error: string | null;
  allocations: MarketplaceOrderPayAllocation[];
}

/**
 * IMPORTANT — this operation is atomic across the *entire* batch. When the top-level `success`
 * is `false`, NONE of the rows were actually applied and the whole list is rolled back, even if
 * some `items[].success` entries individually read `true`. A row only genuinely succeeded when
 * BOTH its own `item.success === true` AND this top-level `success === true`.
 */
export interface MarketplaceOrderPayAllocateResponseData {
  success: boolean;
  message: string | null;
  items: MarketplaceOrderPayAllocateResultItem[];
}

/** POST /api/marketplace/order/seized */
export interface MarketplaceOrderSeizeRequest {
  oid: string;
  sub_merchant_reference_id: string;
  seized_amount: number;
  seized_reason: string;
}

/** POST /api/marketplace/order/refund */
export interface MarketplaceOrderRefundRequest {
  oid: string;
  sub_merchant_reference_id: string;
  refund_amount: number;
  reason: string;
}

/** POST /api/marketplace/order/collectdept */
export interface MarketplaceOrderCollectDeptRequest {
  oid: string;
  sub_merchant_reference_id: string;
  collected_amount: number;
}

/** POST /api/marketplace/order/cancel */
export interface MarketplaceOrderCancelRequest {
  oid: string;
}

// ---- Settlement reporting (/api/marketplace/settlement/*) ----

/** POST /api/marketplace/settlement/summary */
export interface MarketplaceSettlementSummaryRequest {
  sub_merchant_reference_ids?: string[];
  page?: number;
  page_size?: number;
}

export interface MarketplaceSettlementSummaryItem {
  sub_merchant_reference_id: string;
  total_amount: number;
  total_approved: number;
  total_seized: number;
  total_refunded: number;
  total_paid: number;
  net_balance: number;
  earned_balance: number;
  not_earned_balance: number;
}

export interface MarketplaceSettlementSummaryResponseData {
  items: MarketplaceSettlementSummaryItem[];
  total_count: number;
  page: number;
  page_size: number;
}

/** POST /api/marketplace/settlement/summary/export — kicks off an async download job. */
export interface MarketplaceSettlementSummaryExportRequest {
  report_name: string;
  filter: {
    sub_merchant_reference_ids?: string[];
  };
}

/** POST /api/marketplace/settlement/detail */
export interface MarketplaceSettlementDetailRequest {
  sub_merchant_reference_ids?: string[];
  oid?: string;
  /** 0 = Tümü (all), 1 = Ödendi (paid), 2 = Ödenmedi (unpaid), 3 = Valör Bekliyor (awaiting settlement date). */
  status_filter?: number;
  /** ISO 8601 datetime. */
  order_date_from?: string;
  /** ISO 8601 datetime. */
  order_date_to?: string;
  approval_status_filter?: number;
  min_unpaid_amount?: number;
  max_unpaid_amount?: number;
  has_seized?: boolean;
  has_refunded?: boolean;
  payment_reference_code?: string;
  page?: number;
  page_size?: number;
}

export interface MarketplaceSettlementDetailItem {
  sub_merchant_reference_id: string;
  oid: string;
  amount: number;
  approval_amount: number;
  /** 0 = Yok (none), 1 = Tam (full), 2 = Kısmi (partial). */
  approval_status: number;
  seized_amount: number;
  refunded_amount: number;
  paid_amount: number;
  /** 0 = Yok (none), 1 = Tam (full), 2 = Kısmi (partial). */
  paid_status: number;
  unpaid_amount: number;
  /** ISO 8601 datetime. */
  insert_date: string;
  /** ISO 8601 datetime. */
  earned_date: string;
  is_earned: boolean;
  payment_reference_numbers: string[];
}

export interface MarketplaceSettlementDetailResponseData {
  items: MarketplaceSettlementDetailItem[];
  total_count: number;
  page: number;
  page_size: number;
}

// ---- Shared by payments.refund / payments.void on split-payment orders ----

/**
 * Per-sub-merchant refund/void breakdown, used by `treps.payments.refund()` and
 * `treps.payments.void()` on Pazaryeri (split payment) orders. NOTE: the field here is
 * genuinely `reference_id` (not `sub_merchant_reference_id`, as used in most other marketplace
 * response payloads) — that's how the backend's request side names it.
 */
export interface MarketplaceRefundSubMerchant {
  reference_id: string;
  refund_amount: number;
}
