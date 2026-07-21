export interface PaymentLinkBuyer {
  customer_id?: string;
  name?: string;
  surname?: string;
  email?: string;
  phone_number?: string;
}

export interface PaymentLinkProduct {
  product_id?: string;
  category?: string;
  name?: string;
  price?: number;
  quantity?: number;
  description?: string;
}

/** POST /api/payment/createpaylink */
export interface PaymentLinkCreateRequest {
  /** Label/name for the link. */
  name: string;
  /** Unique reference for the order, up to 72 chars. */
  external_order_id: string;
  customer_commission_plan_code: string;
  amount: number;
  /** ISO currency code, e.g. TRY, USD, EUR, GBP. */
  currency: string;
  /** Auth=1, PreAuth=2 */
  transaction_type: number;
  min_installment: number;
  /** ISO 8601 expiry for the link. */
  expire_date: string;
  /** Forces the 3D Secure flow. */
  secure_flag?: number;
  max_installment?: number;
  /** 1 = single-use (cannot be reused after a successful payment), 0 = multi-use. */
  onetime_flag?: number;
  vpos_code?: string;
  buyer?: PaymentLinkBuyer;
  /** Singular, unlike the `products[]` array used by sale/hostedpage requests. */
  product?: PaymentLinkProduct;
}

export interface PaymentLinkCreateResponseData {
  token: string;
}

/** POST /api/payment/getpaylink */
export interface PaymentLinkQueryRequest {
  token: string;
}

export interface PaymentLinkQueryProduct extends PaymentLinkProduct {
  link_payment_id: number;
}

export interface PaymentLinkQueryBuyer extends PaymentLinkBuyer {
  link_payment_id: number;
  citizenship_number?: string;
}

export interface PaymentLinkQueryResponseData {
  name: string;
  external_order_id: string;
  token: string;
  transaction_type: number;
  secure_flag: number;
  merchant_id: number;
  amount: number;
  customer_commission_plan_code: string;
  expire_date: string;
  onetime_flag: number;
  created_user_id: number;
  installment_options: unknown | null;
  min_installment: number;
  max_installment: number;
  currency: string;
  reseller_id: number | null;
  sub_reseller_id: number | null;
  order_ids: string[];
  /** true once at least one successful payment has been made on this link. */
  have_completed_order: boolean;
  products: PaymentLinkQueryProduct[];
  buyer: PaymentLinkQueryBuyer;
  id: number;
  /**
   * The docs are inconsistent about this enum: a reference panel describes 1=active/2=expired,
   * but request examples and the `list()` filter only ever show 0/1 in practice. Treated as a
   * plain number — prefer `have_completed_order` and `expire_date` for real status checks.
   */
  status: number;
  insert_date: string;
}

/** POST /api/payment/listpaylinks — all filters are optional. */
export interface PaymentLinkListRequest {
  /** ISO 8601. */
  start_date?: string;
  /** ISO 8601. */
  end_date?: string;
  /** See the `status` caveat on `PaymentLinkQueryResponseData`. */
  status?: number;
  external_order_id?: string;
  link_payment_id?: number;
  token?: string;
}

export interface PaymentLinkListItem {
  id: number;
  external_order_id: string;
  buyer_name: string;
  buyer_surname: string;
  amount: number;
  currency: string;
  token: string;
  name: string;
  reseller_id: number | null;
  sub_reseller_id: number | null;
  have_completed_order: boolean;
  expire_date: string;
  status: number;
  onetime_flag: number;
}

export interface PaymentLinkListResponseData {
  page: number;
  page_size: number;
  total_count: number;
  data: PaymentLinkListItem[];
}
