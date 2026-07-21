/**
 * Standard envelope returned by every Treps API endpoint.
 */
export interface ApiResponse<T> {
  status: boolean;
  message: string | null;
  data: T | null;
  errors: string[] | null;
}

export interface Card {
  /** Token of a previously saved card. When set, card_number/cvv/etc. may be omitted. */
  hosted_card_token?: string;
  card_owner_name: string;
  card_number: string;
  card_expire_year: string;
  card_expire_month: string;
  card_cvv: string;
  card_owner_customer_id: string;
  card_alias?: string;
  card_reference_code?: string;
  /** 1 to tokenize the card for future use. */
  save_card?: number;
}

export interface Buyer {
  id?: number;
  status?: number;
  customer_id?: string;
  name?: string;
  surname?: string;
  citizenship_number?: string;
  email?: string;
  phone_number?: string;
  country?: string;
  city?: string;
  address?: string;
  zip_code?: string;
}

export interface Address {
  name?: string;
  city?: string;
  country?: string;
  address?: string;
  zip_code?: string;
}

export interface Product {
  product_id?: string;
  category?: string;
  name?: string;
  price?: number;
  quantity?: number;
  description?: string;
}

export interface SubMerchant {
  reference_id: string;
  amount: number;
}

/**
 * Shared body fields for `sale`, `preAuth`, and 3D Secure `init` — all three post to
 * an /api/payment/pay* endpoint with this same shape.
 */
export interface PaymentRequestBase {
  /** ManuelPos=1, LinkPayment=2, API=3, Hostedpage=4, IFrame=4 */
  payment_request_type?: number;
  /** Unique id for this transaction, up to 50 chars. */
  external_transaction_id?: string;
  /** Unique id for the order, up to 50 chars. */
  external_order_id: string;
  split_payment?: boolean;
  amount: number;
  /** ISO currency code, e.g. TRY, USD, EUR, GBP. */
  currency: string;
  return_url?: string;
  /** Number of installments. 1 = single payment. */
  installment: number;
  description?: string;
  client_ip: string;
  userId?: number;
  /** Specific VPOS code to route through, as configured in the Treps portal. */
  vpos_code?: string;
  /** Retry with an alternate POS on bank failure. */
  retry_fail?: boolean;
  customer_commission_plan_code?: string;
  /** Mail Order / Telephone Order transaction. Default: false. */
  is_moto?: boolean;
  card: Card;
  buyer?: Buyer;
  products?: Product[];
  billing_address?: Address;
  shipping_address?: Address;
  sub_merchants?: SubMerchant[];
}

/**
 * Shared response fields for `sale`, `preAuth`, and 3D Secure `complete`.
 */
export interface PaymentResponseData {
  oid: string;
  payment_id: string;
  transaction_id: string;
  transaction_type: number;
  secure_flag: number;
  secure_type: string | null;
  bank_vpos_code: string;
  external_transaction_id: string;
  external_order_id: string;
  amount: number;
  card_amount: number;
  point_amount: number;
  interest_amount: number;
  currency: string;
  installment: number;
  cost_rate: number;
  sale_rate: number;
  return_url: string;
  client_ip: string;
  payment_status: number;
  payment_status_code: string;
  payment_status_message: string;
  bank_reference_id: string | null;
  bank_auth_code: string | null;
  bank_batch_number: string | null;
  process_completed_date: string;
  have_sub_merchant_transaction_flag: number;
  created_user_id: number;
  stored_card: unknown;
  insert_date: string;
}
