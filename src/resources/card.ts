import type { TrepsClient } from '../client.js';
import type {
  AddCardRequest,
  AddCardResponseData,
  RemoveCardRequest,
  RemoveCardResponseData,
  UpdateCardRequest,
} from '../types/card.js';

/**
 * Saved/tokenized card management: add, update, and remove. To search saved cards, use
 * `client.query.cards()` instead — it's the same underlying `/api/card/search` endpoint,
 * grouped there since it's read-only.
 */
export class CardResource {
  constructor(private readonly client: TrepsClient) {}

  /** POST /api/Card/add — tokenizes and saves a card for later use. */
  add(request: AddCardRequest): Promise<AddCardResponseData> {
    return this.client.request<AddCardResponseData>('POST', '/api/Card/add', request);
  }

  /** POST /api/Card/update — updates the alias/owner name/expiry of a saved card. */
  update(request: UpdateCardRequest): Promise<boolean> {
    return this.client.request<boolean>('POST', '/api/Card/update', request);
  }

  /** POST /api/Card/remove — deletes a saved card. */
  remove(request: RemoveCardRequest): Promise<RemoveCardResponseData> {
    return this.client.request<RemoveCardResponseData>('POST', '/api/Card/remove', request);
  }
}
