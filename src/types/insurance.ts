import type { Address, Buyer, PaymentResponseData, Product, SubMerchant } from './common.js';

/**
 * Tokenized card reference for an insurance payment — no raw card number/expiry/CVV, since the
 * card was already processed elsewhere. Distinct from the `Card` object used by `sale`/`preAuth`.
 */
export interface InsuranceCard {
  card_owner_name: string;
  /** First 6-8 digits of the card. */
  card_bin: string;
  card_last_four: string;
  /** Card owner's tax ID (VKN) or citizenship number (TCKN) — required for insurance payments. */
  owner_vkn_tckn: string;
  card_owner_customer_id: string;
  card_alias?: string;
  card_reference_code?: string;
}

/**
 * POST /api/payment/pay-insurance — identical to `payments.sale()`/`payments.preAuth()` except
 * the card is a tokenized `card_insurance` reference (not raw card details), and `is_moto` is
 * mandatory (must be `true`) rather than optional.
 */
export interface InsurancePaymentRequest {
  /** ManuelPos=1, LinkPayment=2, API=3, Hostedpage=4, IFrame=4 */
  payment_request_type?: number;
  /** Auth=1, PreAuth=2 */
  transaction_type?: 1 | 2;
  external_transaction_id?: string;
  external_order_id: string;
  split_payment?: boolean;
  amount: number;
  currency: string;
  return_url?: string;
  installment: number;
  description?: string;
  client_ip: string;
  userId?: number;
  vpos_code?: string;
  retry_fail?: boolean;
  customer_commission_plan_code?: string;
  /** Mandatory for insurance transactions. */
  is_moto: true;
  card_insurance: InsuranceCard;
  buyer?: Buyer;
  products?: Product[];
  billing_address?: Address;
  shipping_address?: Address;
  sub_merchants?: SubMerchant[];
}

export interface InsurancePaymentResponseData extends PaymentResponseData {
  /**
   * Not present in the documented example response for this endpoint, but present on the
   * equivalent field set for regular `sale` responses — included as optional since it's the
   * clearest actual "this was an insurance payment" marker found in the source docs. Verify
   * against a live response before relying on it.
   */
  insurance_payment_flag?: number;
  /** See caveat on `insurance_payment_flag` above. */
  insurance_card_vkn_tckn?: string;
}
