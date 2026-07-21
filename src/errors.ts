/**
 * Thrown for any non-2xx HTTP response, or any 2xx response whose body has `status: false`.
 */
export class TrepsApiError extends Error {
  readonly httpStatus: number;
  readonly errors: string[] | null;
  readonly responseBody: unknown;

  constructor(message: string, httpStatus: number, errors: string[] | null, responseBody: unknown) {
    super(message);
    this.name = 'TrepsApiError';
    this.httpStatus = httpStatus;
    this.errors = errors;
    this.responseBody = responseBody;
  }
}
