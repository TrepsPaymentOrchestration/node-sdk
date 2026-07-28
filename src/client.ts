import { TrepsApiError } from './errors.js';
import type { ApiResponse } from './types/common.js';
import type { LoginResponseData } from './types/auth.js';
import { PaymentsResource } from './resources/payments.js';
import { ThreeDSecureResource } from './resources/threeDSecure.js';
import { HostedPageResource } from './resources/hostedPage.js';
import { QueryResource } from './resources/query.js';
import { CardResource } from './resources/card.js';
import { PaymentLinkResource } from './resources/paymentLink.js';
import { InsuranceResource } from './resources/insurance.js';
import { MarketplaceResource } from './resources/marketplace.js';
import { DownloadJobResource } from './resources/downloadJob.js';

export type TrepsEnvironment = 'sandbox' | 'production';

const ENVIRONMENT_BASE_URLS: Record<TrepsEnvironment, string> = {
  sandbox: 'https://poapi.treps.tr',
  production: 'https://api.treps.io',
};

export interface TrepsClientOptions {
  username: string;
  password: string;
  merchantId: number;
  /** Defaults to 'sandbox'. Ignored if `baseUrl` is set. */
  environment?: TrepsEnvironment;
  /** Overrides the environment preset with a custom API base URL. */
  baseUrl?: string;
  /** Milliseconds of safety margin subtracted from the token's expiry. Defaults to 30s. */
  tokenExpiryMarginMs?: number;
}

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
}

/**
 * Low-level HTTP client for the Treps Payment Orchestration API. Handles login and token
 * caching; use the `payments`, `threeDSecure`, and `hostedPage` resource modules built on top
 * of it for a typed, endpoint-specific API.
 */
export class TrepsClient {
  private readonly baseUrl: string;
  private readonly username: string;
  private readonly password: string;
  private readonly merchantId: number;
  private readonly tokenExpiryMarginMs: number;

  private cachedToken: CachedToken | null = null;
  private loginPromise: Promise<CachedToken> | null = null;

  /** Sale, PreAuth, PostAuth, Refund, Void. */
  readonly payments: PaymentsResource;
  /** 3D Secure init/complete. */
  readonly threeDSecure: ThreeDSecureResource;
  /** Secure Payment Page (Hosted Page) create/query. */
  readonly hostedPage: HostedPageResource;
  /** BIN lookup, transaction/order detail & reporting, commissions, installments, saved cards. */
  readonly query: QueryResource;
  /** Save/update/remove a tokenized card. */
  readonly cards: CardResource;
  /** Shareable payment links (create/get/list). */
  readonly paymentLinks: PaymentLinkResource;
  /** Insurance-sector payments. */
  readonly insurance: InsuranceResource;
  /** Pazaryeri (Marketplace / Split Payment): sub-merchants, config, orders, settlement reporting. */
  readonly marketplace: MarketplaceResource;
  /** Async report generation/download jobs (currently used by marketplace settlement exports). */
  readonly downloadJobs: DownloadJobResource;

  constructor(options: TrepsClientOptions) {
    this.username = options.username;
    this.password = options.password;
    this.merchantId = options.merchantId;
    this.tokenExpiryMarginMs = options.tokenExpiryMarginMs ?? 30_000;
    this.baseUrl = options.baseUrl ?? ENVIRONMENT_BASE_URLS[options.environment ?? 'sandbox'];

    this.payments = new PaymentsResource(this);
    this.threeDSecure = new ThreeDSecureResource(this);
    this.hostedPage = new HostedPageResource(this);
    this.query = new QueryResource(this);
    this.cards = new CardResource(this);
    this.paymentLinks = new PaymentLinkResource(this);
    this.insurance = new InsuranceResource(this);
    this.marketplace = new MarketplaceResource(this);
    this.downloadJobs = new DownloadJobResource(this);
  }

  /** Performs POST /api/auth and returns the raw response — most callers don't need this directly. */
  async login(): Promise<LoginResponseData> {
    const token = await this.ensureLoggedIn();
    return {
      access_token: token.accessToken,
      expire_in: token.expiresAtMs,
      scheme: 'Bearer',
      token_policy: 'apiuser',
    };
  }

  /** GET/POST/PUT/DELETE against the Treps API with an automatically-attached, auto-refreshed bearer token. */
  async request<T>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> {
    const token = await this.ensureLoggedIn();
    const init: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.accessToken}`,
      },
    };
    if (body !== undefined) {
      init.body = JSON.stringify(body);
    }
    const response = await fetch(`${this.baseUrl}${path}`, init);

    const parsed = (await response.json().catch(() => null)) as ApiResponse<T> | null;

    if (!response.ok || !parsed || parsed.status === false) {
      throw new TrepsApiError(
        parsed?.message ?? `Treps API request failed with HTTP ${response.status}`,
        response.status,
        parsed?.errors ?? null,
        parsed,
      );
    }

    return parsed.data as T;
  }

  /**
   * GET/POST against the Treps API with an auto-attached bearer token, for endpoints that
   * return a raw file instead of the usual JSON envelope (e.g. `downloadJobs.download`).
   */
  async requestBinary(method: 'GET' | 'POST', path: string): Promise<Buffer> {
    const token = await this.ensureLoggedIn();
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token.accessToken}` },
    });

    if (!response.ok) {
      const parsed = (await response.json().catch(() => null)) as ApiResponse<unknown> | null;
      throw new TrepsApiError(
        parsed?.message ?? `Treps API request failed with HTTP ${response.status}`,
        response.status,
        parsed?.errors ?? null,
        parsed,
      );
    }

    return Buffer.from(await response.arrayBuffer());
  }

  private async ensureLoggedIn(): Promise<CachedToken> {
    if (this.cachedToken && Date.now() < this.cachedToken.expiresAtMs - this.tokenExpiryMarginMs) {
      return this.cachedToken;
    }

    if (!this.loginPromise) {
      this.loginPromise = this.performLogin().finally(() => {
        this.loginPromise = null;
      });
    }

    return this.loginPromise;
  }

  private async performLogin(): Promise<CachedToken> {
    const response = await fetch(`${this.baseUrl}/api/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: this.username,
        password: this.password,
        merchantId: this.merchantId,
      }),
    });

    const parsed = (await response.json().catch(() => null)) as ApiResponse<LoginResponseData> | null;

    if (!response.ok || !parsed || parsed.status === false || !parsed.data) {
      throw new TrepsApiError(
        parsed?.message ?? `Treps login failed with HTTP ${response.status}`,
        response.status,
        parsed?.errors ?? null,
        parsed,
      );
    }

    const token: CachedToken = {
      accessToken: parsed.data.access_token,
      expiresAtMs: parsed.data.expire_in,
    };
    this.cachedToken = token;
    return token;
  }
}
