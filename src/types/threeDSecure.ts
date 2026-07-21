import type { PaymentRequestBase, PaymentResponseData } from './common.js';

/** POST /api/payment/pay3d — same body as `sale`, but return_url is required. */
export interface ThreeDSecureInitRequest extends PaymentRequestBase {
  transaction_type?: 1 | 2;
  return_url: string;
}

export interface ThreeDSecureInitResponseData {
  /** Base64-encoded HTML auto-submit form that POSTs the customer's browser to the bank's 3DS page. */
  redirect_content: string;
  oid: string;
  external_order_id: string;
}

/** POST /api/payment/pay3d/complete */
export interface ThreeDSecureCompleteRequest {
  oid: string;
  payment_id: string;
  transaction_id: string;
}

export type ThreeDSecureCompleteResponseData = PaymentResponseData;

/**
 * Fields posted by the bank to the merchant's `return_url` after a 3D Secure (or Hosted Page)
 * flow completes. Verify the `hash` field with `verifyReturnUrlHash()` before trusting any of
 * these values — never trust `threeD_status === 'SUCCESS'` alone.
 */
export interface ReturnUrlPayload {
  threeD_status: 'SUCCESS' | 'FAIL';
  oid: string;
  payment_id: string;
  transaction_id: string;
  external_order_id?: string;
  external_transaction_id?: string;
  order_amount: string;
  amount: string;
  card_amount?: string;
  interest_amount?: string;
  point_amount?: string;
  wallet_amount?: string;
  external_wallet_account_id?: string;
  wallet_payment_id?: string;
  wallet_cashback?: string;
  installment: string;
  currency: string;
  complete_required: 'YES' | 'NO';
  duplicate_request: 'YES' | 'NO';
  payment_status: number;
  threeD_secure_type: 'FULL' | 'HALF' | 'CANCEL' | 'NONE';
  return_url: string;
  retry_fail?: 'TRUE' | 'FALSE';
  retry_count?: string;
  hash: string;
  [key: string]: string | number | undefined;
}
