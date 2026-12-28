/**
 * An LLM error that no retry and no later transaction can fix: the provider rejected the API
 * key, or the account is out of quota or credit. Classification stops at the first one and
 * tags nothing.
 *
 * It has no `statusCode` and its message never mentions a rate limit, so RateLimiter never
 * mistakes it for a 429 and retries it.
 */
export type FatalProviderErrorKind = 'auth' | 'quota';

export default class FatalProviderError extends Error {
  readonly provider: string;

  readonly kind: FatalProviderErrorKind;

  readonly httpStatus: number;

  constructor(provider: string, kind: FatalProviderErrorKind, httpStatus: number, detail: string) {
    const reason = kind === 'auth' ? 'rejected the API key' : 'reports the account is out of quota';
    super(`${provider} ${reason} (HTTP ${httpStatus}): ${detail}`);
    this.name = 'FatalProviderError';
    this.provider = provider;
    this.kind = kind;
    this.httpStatus = httpStatus;
  }
}

const AUTH_MESSAGE = /invalid[ _-]?(x-)?api[ _-]?key|incorrect api key|authentication_error|unauthori[sz]ed/i;

// Wording that means the account itself is capped, as opposed to a per-minute rate limit.
const QUOTA_MESSAGE = /quota|usage limit|spend(ing)?[ _-]?(cap|limit)|billing|credit balance|insufficient[ _-]?(credits?|funds|balance)|payment required/i;

const MAX_DETAIL_LENGTH = 200;

const MAX_DEPTH = 4;

interface ErrorLike {
  statusCode?: unknown;
  responseBody?: unknown;
  message?: unknown;
  lastError?: unknown;
  errors?: unknown;
  cause?: unknown;
}

const isErrorLike = (value: unknown): value is ErrorLike => typeof value === 'object' && value !== null;

/**
 * The AI SDK throws APICallError (`statusCode`, `responseBody`) for a request that won't be
 * retried, and RetryError (`lastError`, `errors`) once its own retries run out. Errors are read
 * by shape rather than `instanceof` so this works whichever copy of `ai` a provider package uses.
 */
function errorsWithStatus(error: unknown, depth = 0): ErrorLike[] {
  if (!isErrorLike(error) || depth > MAX_DEPTH) return [];
  const nested = [
    error.lastError,
    ...(Array.isArray(error.errors) ? (error.errors as unknown[]) : []),
    error.cause,
  ].flatMap((inner) => errorsWithStatus(inner, depth + 1));
  return typeof error.statusCode === 'number' ? [error, ...nested] : nested;
}

/**
 * Returns a FatalProviderError when `error` is an HTTP error that will fail every request the
 * same way, and `undefined` for anything that may succeed later (rate limits, timeouts, 5xx).
 *
 * Only errors that carry an HTTP status are considered, so text the model wrote can never stop
 * a run. The detail is taken from the error message, never from the response body, which can
 * echo the request.
 */
export function toFatalProviderError(
  provider: string,
  error: unknown,
): FatalProviderError | undefined {
  if (error instanceof FatalProviderError) return error;

  const fatal = errorsWithStatus(error)
    .map((candidate) => {
      const status = candidate.statusCode as number;
      const message = typeof candidate.message === 'string' ? candidate.message : '';
      const body = typeof candidate.responseBody === 'string' ? candidate.responseBody : '';
      const text = `${message} ${body}`;
      const detail = message.slice(0, MAX_DETAIL_LENGTH) || `HTTP ${status}`;

      if (status === 401 || status === 403) {
        return new FatalProviderError(provider, 'auth', status, detail);
      }
      if (status === 402) {
        return new FatalProviderError(provider, 'quota', status, detail);
      }
      if ((status === 400 || status === 429) && QUOTA_MESSAGE.test(text)) {
        return new FatalProviderError(provider, 'quota', status, detail);
      }
      if (status === 400 && AUTH_MESSAGE.test(text)) {
        return new FatalProviderError(provider, 'auth', status, detail);
      }
      return undefined;
    })
    .find((candidate) => candidate !== undefined);

  return fatal;
}
