export interface LoginRequest {
  username: string;
  password: string;
  merchantId: number;
}

export interface LoginResponseData {
  access_token: string;
  /** Absolute expiry instant, epoch milliseconds (NOT a duration/TTL). */
  expire_in: number;
  scheme: 'Bearer';
  token_policy: string;
}
