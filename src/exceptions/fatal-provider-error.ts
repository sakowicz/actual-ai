/**
 * An LLM error that no retry and no later transaction can fix: the provider rejected the API
 * key, or the account is out of quota or credit. Classification stops at the first one and
 * leaves the remaining transactions untouched.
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

const AUTH_MESSAGE = /invalid[ _-]?(x-)?api[ _-]?key|incorrect api key|api key not valid|authentication_error|unauthori[sz]ed/i;

// A 403 is also how some providers refuse a single prompt (OpenRouter's moderation, for one),
// so it counts only when it says the key or account lacks access.
const FORBIDDEN_MESSAGE = /permission|api[ _-]?key|unsupported_country|(country|region|territory).*not supported/i;

const MODERATION_MESSAGE = /moderation|flagged|content[ _-]?policy|safety/i;

// Wording that means the account itself is capped, as opposed to a per-minute rate limit.
const QUOTA_MESSAGE = /quota|usage limit|key limit exceeded|spend(ing)?[ _-]?(cap|limit)|billing|credit balance|insufficient[ _-]?(credits?|funds|balance)|payment required/i;

// Short rate limits can mention quota or billing too: Gemini words every 429 as an exceeded
// quota, and Groq's links to its billing page. Both say when to try again.
const TRY_AGAIN_MESSAGE = /(retry|try again) in \d|per[ _-]?min(ute)?\b/i;

// Gemini gives a short retry delay even for a daily quota; only the quota id tells them apart.
const DAILY_QUOTA_ID = /"quotaId"\s*:\s*"[^"]*PerDay/;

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

const asRecord = (value: unknown): Record<string, unknown> => (
  typeof value === 'object' && value !== null ? value as Record<string, unknown> : {}
);

/**
 * The provider's own description of the error: the message plus the message, type, code and
 * status fields of a JSON body. The rest of the body is left out because it can echo the prompt,
 * and a payee or category named "Billing" must not look like an account problem.
 */
function describeError(message: string, body: string): string {
  let parsed: Record<string, unknown> = {};
  try {
    parsed = asRecord(JSON.parse(body));
  } catch {
    // Not JSON (an HTML error page, an empty body): the message is all there is.
  }
  const error = asRecord(parsed.error);
  return [message, error.message, error.type, error.code, error.status]
    .filter((field): field is string => typeof field === 'string')
    .join(' ');
}

function classify(
  status: number,
  text: string,
  body: string,
): FatalProviderErrorKind | undefined {
  switch (status) {
    case 401:
      return 'auth';
    case 402:
      return 'quota';
    case 403:
      if (MODERATION_MESSAGE.test(text)) return undefined;
      if (QUOTA_MESSAGE.test(text)) return 'quota';
      return FORBIDDEN_MESSAGE.test(text) ? 'auth' : undefined;
    case 400:
      if (AUTH_MESSAGE.test(text)) return 'auth';
      return QUOTA_MESSAGE.test(text) ? 'quota' : undefined;
    case 429:
      if (TRY_AGAIN_MESSAGE.test(text) && !DAILY_QUOTA_ID.test(body)) return undefined;
      return QUOTA_MESSAGE.test(text) ? 'quota' : undefined;
    default:
      return undefined;
  }
}

/**
 * Returns a FatalProviderError when `error` is an HTTP error that will fail every request the
 * same way, and `undefined` for anything that may succeed later (rate limits, timeouts, 5xx) or
 * that concerns a single prompt (moderation).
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

  return errorsWithStatus(error)
    .map((candidate) => {
      const status = candidate.statusCode as number;
      const message = typeof candidate.message === 'string' ? candidate.message : '';
      const body = typeof candidate.responseBody === 'string' ? candidate.responseBody : '';
      const kind = classify(status, describeError(message, body), body);
      const detail = message.slice(0, MAX_DETAIL_LENGTH) || `HTTP ${status}`;
      return kind && new FatalProviderError(provider, kind, status, detail);
    })
    .find((candidate) => candidate !== undefined);
}
