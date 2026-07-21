import type { Address, Buyer, Product } from './common.js';

/** POST /api/payment/hostedpage with iframe_flag: 0 (Secure Payment Page / Hosted Page). */
export interface HostedPageInitRequest {
  /** Unique reference for the order, up to 72 chars. Critical for duplicate detection. */
  external_order_id: string;
  /** Decimal amount. Use a dot as the decimal separator, not a comma. */
  amount: number;
  /** ISO currency code, e.g. TRY, USD, EUR, GBP. */
  currency: string;
  /** Auth=1, PreAuth=2 */
  transaction_type: number;
  /** HTTPS callback URL the result is POSTed to. HTTP is not supported. */
  return_url: string;
  min_installment: number;
  max_installment?: number;
  /** ISO 8601 expiry for the payment link/token. */
  expire_date: string;
  customer_commission_plan_code: string;
  lang: string;
  /** Label for the "back to store" button shown after payment completes. */
  return_button_text: string;
  /** Required when return_button_text is set. */
  return_button_url: string;
  /** Seconds to wait before auto-redirecting after payment completes. */
  redirect_timeout: number;
  /** Forces the 3D Secure flow. If the portal requires 3D, secure_flag: 0 is rejected. */
  secure_flag?: number;
  /** Require SMS OTP when paying with a saved card (only meaningful with save_card: true). */
  stored_card_sms_otp?: boolean;
  /** Offer the customer the option to save their card. 1 requires card_owner_customer_id. */
  save_card?: number;
  /** Retry with an alternate POS on bank failure/timeout. Recommended. */
  retry_fail?: boolean;
  vpos_code?: string;
  /** Must be 0 for the Hosted Page flow (1 renders it inside an iframe instead). */
  iframe_flag?: number;
  /** 1 = always redirect to return_url; 0 = keep the customer on the payment page after a failure. */
  redirect_after_fail_payment?: number;
  buyer?: Buyer;
  products?: Product[];
  billing_address?: Address;
  shipping_address?: Address;
}

export interface HostedPageInitResponseData {
  /** URL to redirect the customer's browser to. */
  url: string;
  /** Token identifying this Hosted Page session; also usable to query its status. */
  token: string;
  expire_date: string;
}

export interface HostedPageTransaction {
  transaction_id: string;
  transaction_amount: number;
  transaction_status: number;
  transaction_status_code: string;
  result_code: string;
  result_message: string;
}

export interface HostedPagePayment {
  payment_id: string;
  transaction_type: number;
  amount: number;
  payment_status: number;
  payment_status_code: string;
  payment_status_message: string;
  bank_auth_code: string;
  transactions: HostedPageTransaction[];
}

/** GET /api/payment/hostedpage/{token} */
export interface HostedPageQueryResponseData {
  token: string;
  external_order_id: string;
  oid: string;
  amount: number;
  currency: string;
  order: {
    payments: HostedPagePayment[];
    order_completed: boolean;
    order_success_amount: number;
  };
}
