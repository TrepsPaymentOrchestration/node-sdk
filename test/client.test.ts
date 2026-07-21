import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TrepsClient } from '../src/client.js';
import { TrepsApiError } from '../src/errors.js';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('TrepsClient', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function makeClient(overrides?: Partial<ConstructorParameters<typeof TrepsClient>[0]>) {
    return new TrepsClient({
      username: 'user',
      password: 'pass',
      merchantId: 1,
      environment: 'sandbox',
      ...overrides,
    });
  }

  it('logs in once and reuses the cached token across multiple requests', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          status: true,
          message: null,
          data: {
            access_token: 'token-1',
            expire_in: Date.now() + 60_000,
            scheme: 'Bearer',
            token_policy: 'apiuser',
          },
          errors: null,
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ status: true, message: null, data: { ok: 1 }, errors: null }))
      .mockResolvedValueOnce(jsonResponse({ status: true, message: null, data: { ok: 2 }, errors: null }));

    const client = makeClient();

    await client.request('GET', '/api/whatever');
    await client.request('GET', '/api/whatever');

    expect(fetchMock).toHaveBeenCalledTimes(3); // 1 login + 2 requests
    const authCall = fetchMock.mock.calls[0];
    expect(authCall[0]).toBe('https://poapi.treps.tr/api/auth');

    const secondCallHeaders = fetchMock.mock.calls[1][1].headers as Record<string, string>;
    expect(secondCallHeaders.Authorization).toBe('Bearer token-1');
  });

  it('re-authenticates once the cached token has expired', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          status: true,
          message: null,
          data: { access_token: 'token-1', expire_in: Date.now() - 1_000, scheme: 'Bearer', token_policy: 'apiuser' },
          errors: null,
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ status: true, message: null, data: { ok: 1 }, errors: null }))
      .mockResolvedValueOnce(
        jsonResponse({
          status: true,
          message: null,
          data: {
            access_token: 'token-2',
            expire_in: Date.now() + 60_000,
            scheme: 'Bearer',
            token_policy: 'apiuser',
          },
          errors: null,
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ status: true, message: null, data: { ok: 2 }, errors: null }));

    const client = makeClient();

    await client.request('GET', '/api/whatever');
    await client.request('GET', '/api/whatever');

    expect(fetchMock).toHaveBeenCalledTimes(4); // login, request, re-login, request
    const thirdCallHeaders = fetchMock.mock.calls[3][1].headers as Record<string, string>;
    expect(thirdCallHeaders.Authorization).toBe('Bearer token-2');
  });

  it('throws TrepsApiError when the API returns status: false', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          status: true,
          message: null,
          data: { access_token: 'token-1', expire_in: Date.now() + 60_000, scheme: 'Bearer', token_policy: 'apiuser' },
          errors: null,
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ status: false, message: 'insufficient_balance', data: null, errors: ['insufficient_balance'] }),
      );

    const client = makeClient();

    await expect(client.request('POST', '/api/payment/pay', {})).rejects.toBeInstanceOf(TrepsApiError);
  });

  it('throws TrepsApiError on non-2xx HTTP responses', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ status: false, message: 'invalid_username_or_password', data: null, errors: ['invalid_username_or_password'] }, 401));

    const client = makeClient();

    await expect(client.request('GET', '/api/whatever')).rejects.toBeInstanceOf(TrepsApiError);
  });

  it('uses the production base URL when environment is "production"', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        status: true,
        message: null,
        data: { access_token: 'token-1', expire_in: Date.now() + 60_000, scheme: 'Bearer', token_policy: 'apiuser' },
        errors: null,
      }),
    );
    fetchMock.mockResolvedValueOnce(jsonResponse({ status: true, message: null, data: {}, errors: null }));

    const client = makeClient({ environment: 'production' });
    await client.request('GET', '/api/whatever');

    expect(fetchMock.mock.calls[0][0]).toBe('https://api.treps.io/api/auth');
  });

  it('respects a custom baseUrl override', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        status: true,
        message: null,
        data: { access_token: 'token-1', expire_in: Date.now() + 60_000, scheme: 'Bearer', token_policy: 'apiuser' },
        errors: null,
      }),
    );
    fetchMock.mockResolvedValueOnce(jsonResponse({ status: true, message: null, data: {}, errors: null }));

    const client = makeClient({ baseUrl: 'https://custom.example.com' });
    await client.request('GET', '/api/whatever');

    expect(fetchMock.mock.calls[0][0]).toBe('https://custom.example.com/api/auth');
  });
});
