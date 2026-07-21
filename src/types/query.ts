/** POST /api/references/bin */
export interface BinQueryRequest {
  /** The card's BIN, first 6-8 digits. */
  card_bin: string;
}

export interface BinQueryResponseData {
  bank_bic: string;
  card_brand: string;
  card_network: string;
  card_country: string;
  card_type: string;
  business_card: boolean;
  virtual_card: boolean;
  is_installment_supported: boolean;
}

/** POST /api/report/transaction-detail */
export interface TransactionDetailQueryRequest {
  transaction_id: string;
}

export interface TransactionDetailQueryResponseData {
  vpos_payment_id: string;
  oid: string;
  transaction_id: string;
  merchant_id: number;
  transaction_type: number;
  secure_flag: number;
  hosted_card_token: string;
  external_transaction_id: string;
  external_order_id: string;
  transaction_amount: number;
  transaction_status: number;
  transaction_status_code: string | null;
  bank_reference_id: string | null;
  bank_batch_number: string | null;
  result_code: string | null;
  result_message: string | null;
  parent_transaction_sub_id: number;
  created_user_id: number;
  id: number;
  status: number;
  insert_date: string;
  card_owner_name: string;
  card_bank_owner_name: string;
  card_bin: string;
  card_last_four: string;
  card_number: string | null;
  card_country_code: string;
  card_bank_code: string;
  card_type: string;
  card_network: string;
  bank_id: number;
  bank_vpos_id: number;
  bank_vpos_code: string;
  customer_id: string | null;
}

/** POST /api/report/transaction-report */
export interface TransactionReportQueryRequest {
  page?: number;
  page_size?: number;
  /** ISO 8601. */
  start_date?: string;
  /** ISO 8601. */
  end_date?: string;
  /** e.g. 1 = Sale. */
  transaction_type?: number;
  /** e.g. 10 = Successful. */
  transaction_status?: number;
  card_bin?: string;
  card_last_four?: string;
  /** 1 = yes, 0 = no. */
  is_3d?: number;
  /** 1 = yes, 0 = no. */
  is_savedCard?: number;
  vpos_id?: string;
}

export interface TransactionReportItem {
  merchant_id: number;
  transaction_type: string;
  vpos_id: string;
  transaction_id: string;
  vpos_code: string;
  external_oid: string;
  oid: string;
  bank_auth_code: string;
  bank_batch_number: string;
  status: string;
  payment_status: string;
  payment_id: string;
  transaction_date: string;
  order_date: string;
  payment_date: string;
  transaction_amount: number;
  total: number;
  customer_id: string | null;
  customer_email: string | null;
  customer_name: string | null;
  card_bank: string;
  card_type: string;
  card_bin: string;
  card_last_four: string;
  is_saved_card: boolean;
  is_secure: number;
  secure_result: string | null;
  result_code: string;
  result_message: string;
  bank_reference_id: string;
  bank_id: number;
  currency: string;
}

export type TransactionReportQueryResponseData = TransactionReportItem[];

/** POST /api/report/order-detail */
export interface OrderDetailQueryRequest {
  /** Required if `order_id` is omitted. */
  external_order_id?: string;
  /** Required if `external_order_id` is omitted. */
  order_id?: string;
}

export interface OrderDetailAddress {
  order_id: number;
  /** Address type, e.g. 1 = billing. */
  type: number;
  city: string;
  country: string;
  address: string;
}

export interface OrderDetailProduct {
  order_id: number;
  product_id: string;
  category: string;
  name: string;
  price: number;
  quantity: number;
}

export interface OrderDetailPayment {
  bank_reference_id: string | null;
  bank_batch_number: string | null;
  payment_request_type: number;
  created_user_id: number;
  order_db_id: number;
  oid: string;
  merchant_id: number;
  interest_amount: number;
  result_message2: string | null;
  card_network: string;
  card_owner_name: string;
  secure_flag: number;
  bank_id: number | null;
  payment_id: string;
  external_transaction_id: string;
  card_last_four: string;
  payment_status_code: string;
  payment_status_message: string | null;
  amount: number;
  payment_date: string;
  card_bin: string;
  sale_rate: number;
  result_message: string;
  bank_auth_code: string;
  payment_status: number;
  payment_type: number;
  is_saved_card: boolean;
}

export interface OrderDetailQueryResponseData {
  order: {
    oid: string;
    external_order_id: string;
    buyer: {
      order_id: number;
      customer_id: string | null;
      email: string | null;
      phone_number: string | null;
      country: string | null;
      city: string | null;
    };
    addresses: OrderDetailAddress[];
    products: OrderDetailProduct[];
    sub_merchants: unknown[];
    /** Always empty in practice — the populated list is `payments` at the top level below. */
    payments: OrderDetailPayment[];
    order_db_id: number;
    order_date: string;
    merchant_id: number;
  };
  payments: OrderDetailPayment[];
}

/** POST /api/report/order-report */
export interface OrderReportQueryRequest {
  page?: number;
  page_size?: number;
  external_order_id?: string;
  /** ISO 8601. */
  start_date?: string;
  /** ISO 8601. */
  end_date?: string;
}

export interface OrderReportItem {
  merchant_id: number | null;
  external_order_id: string;
  oid: string;
  bank_batch_number: string | null;
  payment_status: number;
  secure_flag: number;
  payment_id: string;
  payment_type: number;
  order_date: string;
  payment_date: string;
  amount: number;
  customer_id: string | null;
  customer_email: string | null;
  card_holder_name: string;
  bank_reference_id: string | null;
  currency: string;
  bank_vpos_code: string;
  bank_vpos_id: number;
}

export interface OrderReportQueryResponseData {
  total_count: number;
  data: OrderReportItem[];
}

export interface CustomerCommissionScheme {
  id: number;
  entity_id: number;
  merchant_id: number;
  name: string;
  code: string;
  separate_card_brands_flag: number;
  eff_start_date: string;
  eff_end_date: string;
  items: unknown | null;
}

/** GET /api/commission/customercommission — no parameters. */
export type CustomerCommissionQueryResponseData = CustomerCommissionScheme[];

export interface CustomerCommissionItem {
  currency: string;
  installment_cnt: number;
  card_brand_code: string;
  card_network: string;
  card_country_code: string;
  commission_rate: number;
}

/** GET /api/commission/customercommissionitemcode/{code} */
export interface CustomerCommissionItemQueryResponseData extends Omit<CustomerCommissionScheme, 'items'> {
  items: CustomerCommissionItem[];
}

/** POST /api/commission/getinstallmentinfo */
export interface InstallmentQueryRequest {
  /** Card BIN, first 6-8 digits. Documented as `number` but examples send it as a string — use a string. */
  bin: string;
  amount?: number;
  /** e.g. TRY, USD, EUR, GBP. */
  currency: string;
  /** Customer's installment plan code. Omit to only get the single-payment (peşin) option. */
  planCode: string;
  /** Restrict to a specific VPOS's installment options. */
  vposCode?: string;
}

export interface InstallmentOption {
  installment_price: number;
  total_price: number;
  installment_cnt: number;
}

export interface InstallmentQueryResponseData {
  amount: number;
  brand: string;
  network: string;
  country: string;
  currency: string;
  force3ds: boolean;
  installments: InstallmentOption[];
}

/** POST /api/card/search — searches saved/tokenized cards. */
export interface CardQueryRequest {
  customer_code: string;
  card_token?: string;
  /** Not in the documented parameter table, but accepted (mirrors the response's card_owner_name). */
  card_owner_name?: string;
  card_alias?: string;
  card_bin?: string;
  card_last_four?: string;
  /** MM/YYYY */
  card_expire_begin?: string;
  /** MM/YYYY */
  card_expire_end?: string;
  card_network?: string;
  card_type?: string;
  card_brand?: string;
  card_bank_bic?: string;
  /** Not in the documented parameter table, but accepted (mirrors the response's card_reference_code). */
  card_reference_code?: string;
  /** ISO 8601. */
  create_date_begin?: string;
  /** ISO 8601. */
  create_date_end?: string;
  page?: number;
  page_size?: number;
}

export interface SavedCard {
  customer_code: string;
  merchant_id: number;
  card_token: string;
  card_network: string;
  card_type: string;
  card_country: string;
  create_date: string;
  bank_bic: string;
  card_brand: string;
  business_card: boolean;
  virtual_card: boolean;
  card_owner_name: string;
  card_reference_code: string;
  card_alias: string;
  card_bin: string;
  card_last_four: string;
  /** MM/YYYY */
  card_expire_date: string;
  is_installment_supported: boolean;
}

export interface CardQueryResponseData {
  page: number;
  page_size: number;
  total_count: number;
  cards: SavedCard[];
}
