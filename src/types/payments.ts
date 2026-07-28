import type { PaymentRequestBase, PaymentResponseData } from './common.js';
import type { MarketplaceRefundSubMerchant } from './marketplace.js';

/** POST /api/payment/pay — transaction_type: 1 (Auth) */
export interface SaleRequest extends PaymentRequestBase {
  transaction_type?: 1;
}

/** POST /api/payment/pay — transaction_type: 2 (PreAuth) */
export interface PreAuthRequest extends PaymentRequestBase {
  transaction_type?: 2;
}

/** POST /api/payment/postauth */
export interface PostAuthRequest {
  /** Payment ID of the original sale/preAuth. Required if transaction_id is omitted. */
  payment_id?: string;
  /** Transaction ID of the original sale/preAuth. Required if payment_id is omitted. */
  transaction_id?: string;
  external_transaction_id: string;
  /** Amount to capture. Omit to capture the full original PreAuth amount. */
  amount?: number;
  clientIp: string;
}

/** POST /api/payment/refund */
export interface RefundRequest {
  /** Payment ID of the original sale/postAuth. Required if transaction_id is omitted. */
  payment_id?: string;
  /** Transaction ID of the original sale/postAuth. Required if payment_id is omitted. */
  transaction_id?: string;
  external_transaction_id: string;
  /** Amount to refund. Omit to refund the full original amount. */
  amount?: number;
  reason?: string;
  /**
   * Pazaryeri (split payment) orders only — per-sub-merchant breakdown of how this refund is
   * allocated. Omit to refund the full amount as a single transaction. See
   * `MarketplaceRefundSubMerchant` for a note on its `reference_id` field naming.
   */
  sub_merchants?: MarketplaceRefundSubMerchant[];
  clientIp: string;
}

/** POST /api/payment/void */
export interface VoidRequest {
  /** Payment ID of the original sale/preAuth. Required if transaction_id is omitted. */
  payment_id?: string;
  /** Transaction ID of the original sale/preAuth. Required if payment_id is omitted. */
  transaction_id?: string;
  external_transaction_id: string;
  reason?: string;
  /**
   * Pazaryeri (split payment) orders only — per-sub-merchant breakdown of how this void is
   * allocated. Omit to void the full amount as a single transaction. See
   * `MarketplaceRefundSubMerchant` for a note on its `reference_id` field naming.
   */
  sub_merchants?: MarketplaceRefundSubMerchant[];
  clientIp: string;
}

export interface PostAuthResponseData {
  status: boolean;
  vpos_payment_id: string;
  oid: string;
  transaction_id: string;
  merchant_id: number;
  transaction_type: number;
  external_transaction_id: string;
  external_order_id: string;
  amount: number;
  preauth_amount: number;
  total_postauth_amount: number;
  transaction_status: number;
  transaction_status_code: string;
  bank_reference_id: string | null;
  bank_batch_number: string | null;
  result_code: string;
  result_message: string | null;
  parent_transaction_sub_id: number;
  created_user_id: number;
}

export interface RefundOrVoidResponseData {
  vpos_payment_id: string;
  oid: string;
  transaction_id: string;
  merchant_id: number;
  transaction_type: number;
  external_transaction_id: string;
  external_order_id: string;
  transaction_status: number;
  transaction_status_code: string;
  bank_reference_id: string | null;
  bank_batch_number: string | null;
  result_code: string;
  result_message: string | null;
  parent_transaction_sub_id: number;
  created_user_id: number;
}

export type { PaymentResponseData };
