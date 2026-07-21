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

/**
 * Inline CSS customization for the embedded IFrame payment form. Field naming is inconsistent
 * in the source spec (a mix of underscored tokens and literal hyphenated CSS properties) — kept
 * exactly as documented since that's what the API expects on the wire.
 */
export interface IFrameCssVariables {
  text_color?: string;
  text_font_weight?: string;
  'font-family'?: string;
  'font-size'?: string;
  input_bg?: string;
  input_border?: string;
  input_radius?: string;
  input_padding?: string;
  input_color?: string;
  input_font_weight?: string;
  button_background_color?: string;
  button_background_color_hover?: string;
  button_color?: string;
  button_color_hover?: string;
  button_padding?: string;
  button_border?: string;
  button_border_hover?: string;
  button_width?: string;
  button_max_width?: string;
  button_transition?: string;
  button_container_text_align?: string;
  button_container_margin_top?: string;
  label_margin?: string;
  installment_border_color?: string;
  installment_selected_border_color?: string;
  installment_selected_background_color?: string;
  /** '0' or '1' as a string, matching the documented examples. */
  'hide-installments'?: string;
  /** '0' or '1' as a string, matching the documented examples. */
  'hide-pay-button'?: string;
  /** '0' or '1' as a string, matching the documented examples. */
  'hide-labels'?: string;
}

/** POST /api/payment/hostedpage with iframe_flag: 1 (embedded IFrame checkout). */
export interface IFrameInitRequest {
  /** Unique reference for the order, up to 50 chars. */
  external_order_id: string;
  amount: number;
  /** ISO currency code, e.g. TRY, USD, EUR, GBP. */
  currency: string;
  /** Forces the 3D Secure flow. */
  secure_flag?: number;
  /** Auth=1, PreAuth=2 */
  transaction_type: number;
  min_installment?: number;
  max_installment?: number;
  /** ISO 8601 expiry for the payment link/token. */
  expire_date?: string;
  /** HTTPS callback URL the result is POSTed to. */
  return_url: string;
  /** Retry with an alternate POS on bank failure. */
  retry_fail?: boolean;
  customer_commission_plan_code?: string;
  vpos_code?: string;
  /** The URL of the web page the iframe is embedded into. */
  iframe_web_uri: string;
  /** UI language, e.g. 'tr'. */
  lang?: string;
  'css-variables'?: IFrameCssVariables;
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
