/** POST /api/Card/add — tokenizes and saves a card for later use. */
export interface AddCardRequest {
  card_owner_name: string;
  customer_code: string;
  card_number: string;
  /** MM/YYYY */
  card_expire_date: string;
  card_alias: string;
  card_reference_code: string;
}

export interface AddCardResponseData {
  card_reference_code: string;
  card_token: string;
  card_alias: string;
  card_bin: string;
  card_last_four: string;
  /** MM/YYYY */
  card_expire_date: string;
  card_network: string;
  card_type: string;
  card_brand: string;
  bank_bic: string;
  virtual_card: boolean;
  business_card: boolean;
  card_country: string;
  is_installment_supported: boolean;
}

/** POST /api/Card/update — updates the alias/owner name/expiry of a previously saved card. */
export interface UpdateCardRequest {
  customer_code: string;
  card_token: string;
  card_alias: string;
  card_owner_name: string;
  /** MM/YYYY */
  card_expire_date: string;
}

/** POST /api/Card/remove — deletes a previously saved card. */
export interface RemoveCardRequest {
  customer_code: string;
  card_token: string;
}

export interface RemoveCardResponseData {
  removed: boolean;
}
