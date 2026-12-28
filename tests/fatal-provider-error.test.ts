import { APICallError, RetryError, LanguageModel } from 'ai';
import type { TransactionEntity } from '@actual-app/core/src/types/models';
import FatalProviderError, { toFatalProviderError } from '../src/exceptions/fatal-provider-error';
import ActualAiService from '../src/actual-ai';
import TransactionService from '../src/transaction-service';
import BatchTransactionProcessor from '../src/transaction/batch-transaction-processor';
import TransactionProcessor from '../src/transaction/transaction-processor';
import TransactionFilterer from '../src/transaction/transaction-filterer';
import CategorySuggester from '../src/transaction/category-suggester';
import ExistingCategoryStrategy from '../src/transaction/processing-strategy/existing-category-strategy';
import RuleMatchStrategy from '../src/transaction/processing-strategy/rule-match-strategy';
import NewCategoryStrategy from '../src/transaction/processing-strategy/new-category-strategy';
import TagService from '../src/transaction/tag-service';
import CategorySuggestionOptimizer from '../src/category-suggestion-optimizer';
import SimilarityCalculator from '../src/similarity-calculator';
import RateLimiter from '../src/utils/rate-limiter';
import type { LlmModelFactoryI, LlmServiceI, UnifiedResponse } from '../src/types';
import InMemoryActualApiService from './test-doubles/in-memory-actual-api-service';
import MockedPromptGenerator from './test-doubles/mocked-prompt-generator';
import GivenActualData from './test-doubles/given/given-actual-data';

const apiError = (statusCode: number, message: string, responseBody = '') => new APICallError({
  message,
  url: 'https://api.example.test/v1/messages',
  requestBodyValues: {},
  statusCode,
  responseBody,
});

describe('toFatalProviderError', () => {
  it.each([
    ['401 invalid key', apiError(401, 'invalid x-api-key'), 'auth'],
    ['403 permission denied', apiError(403, 'permission denied'), 'auth'],
    ['402 payment required', apiError(402, 'Insufficient credits'), 'quota'],
    ['429 insufficient_quota', apiError(429, 'You exceeded your current quota, please check your plan and billing details.', '{"error":{"code":"insufficient_quota"}}'), 'quota'],
    ['429 usage limits', apiError(429, 'You have reached your specified API usage limits.'), 'quota'],
    ['400 billing_error', apiError(400, 'Your credit balance is too low to access the Anthropic API.', '{"type":"error","error":{"type":"billing_error"}}'), 'quota'],
    ['400 invalid API key (Gemini)', apiError(400, 'API key not valid. Please pass a valid API key.', '{"error":{"code":400,"message":"API key not valid. Please pass a valid API key.","status":"INVALID_ARGUMENT"}}'), 'auth'],
    ['403 unsupported region (OpenAI)', apiError(403, 'Country, region, or territory not supported', '{"error":{"code":"unsupported_country_region_territory"}}'), 'auth'],
    ['403 spent key limit (OpenRouter)', apiError(403, 'Key limit exceeded (total limit).'), 'quota'],
    ['429 daily quota (Gemini)', apiError(429, 'You exceeded your current quota, please check your plan and billing details. Please retry in 34.07s.', '{"error":{"code":429,"status":"RESOURCE_EXHAUSTED","details":[{"violations":[{"quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier"}]}]}}'), 'quota'],
    ['a body-only error type', apiError(400, 'Bad Request', '{"error":{"type":"billing_error"}}'), 'quota'],
  ])('treats %s as fatal', (_label, error, kind) => {
    expect(toFatalProviderError('anthropic', error)?.kind).toBe(kind);
  });

  it.each([
    ['429 rate limit', apiError(429, 'Rate limit reached for requests per minute')],
    ['429 per-minute quota (Gemini)', apiError(429, 'You exceeded your current quota, please check your plan and billing details. Please retry in 34.07s.', '{"error":{"code":429,"status":"RESOURCE_EXHAUSTED","details":[{"violations":[{"quotaId":"GenerateRequestsPerMinutePerProjectPerModel-FreeTier"}]}]}}')],
    ['429 with a billing link (Groq)', apiError(429, 'Rate limit reached for model `llama-3.3-70b-versatile` on tokens per minute (TPM): Limit 12000. Please try again in 7.66s. Need more tokens? Upgrade to Dev Tier today at https://console.groq.com/settings/billing')],
    ['403 moderation (OpenRouter)', apiError(403, 'Your chosen model requires moderation and your input was flagged for "violence".', '{"error":{"code":403,"metadata":{"flagged_input":"Payee: API Key Billing"}}}')],
    ['403 without a reason', apiError(403, 'Forbidden', '<html>403 Forbidden</html>')],
    ['400 whose body echoes the prompt', apiError(400, 'Invalid request', '{"error":{"message":"Invalid request"},"input":"* Billing (ID: 1) quota"}')],
    ['500', apiError(500, 'Internal server error')],
    ['529 overloaded', apiError(529, 'Overloaded')],
    ['400 bad request', apiError(400, 'messages: text content blocks must be non-empty')],
    ['a timeout', Object.assign(new Error('This operation was aborted'), { name: 'AbortError' })],
    ['a parse error that mentions billing', new Error('Could not find category in LLM response: Utilities / Billing')],
  ])('leaves %s to the existing handling', (_label, error) => {
    expect(toFatalProviderError('anthropic', error)).toBeUndefined();
  });

  it('looks inside the SDK RetryError', () => {
    const wrapped = new RetryError({
      message: 'Failed after 3 attempts',
      reason: 'maxRetriesExceeded',
      errors: [apiError(429, 'quota exceeded'), apiError(429, 'quota exceeded')],
    });
    expect(toFatalProviderError('openai', wrapped)?.kind).toBe('quota');
  });

  it('names the provider and status, and leaves the response body out', () => {
    const error = toFatalProviderError('anthropic', apiError(401, 'invalid x-api-key', '{"echo":"prompt text"}'));
    expect(error?.message).toBe('anthropic rejected the API key (HTTP 401): invalid x-api-key');
    expect(error?.message).not.toContain('prompt text');
  });
});

describe('LlmService with a fatal provider error', () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...ORIGINAL_ENV };
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
  });

  const factory: LlmModelFactoryI = {
    create: () => ({}) as LanguageModel,
    getProvider: () => 'anthropic',
    getModelProvider: () => 'anthropic',
  };

  it('throws FatalProviderError on a 401', async () => {
    jest.doMock('ai', () => ({ generateText: jest.fn().mockRejectedValue(apiError(401, 'invalid x-api-key')) }));
    const LlmService = (await import('../src/llm-service')).default;
    const svc = new LlmService(factory, new RateLimiter(), true);

    await expect(svc.ask('prompt')).rejects.toMatchObject({
      name: 'FatalProviderError', provider: 'anthropic', kind: 'auth', httpStatus: 401,
    });
  });

  it('does not let the rate limiter retry a quota 429', async () => {
    const generateText = jest.fn().mockRejectedValue(apiError(429, 'You have reached your specified API usage limits.'));
    jest.doMock('ai', () => ({ generateText }));
    const LlmService = (await import('../src/llm-service')).default;
    const svc = new LlmService(factory, new RateLimiter(), false);

    await expect(svc.ask('prompt')).rejects.toMatchObject({ name: 'FatalProviderError', kind: 'quota' });
    expect(generateText).toHaveBeenCalledTimes(1);
  });
});

class RejectingLlm implements LlmServiceI {
  calls = 0;

  private readonly error: Error;

  constructor(error: Error) {
    this.error = error;
  }

  ask(): Promise<UnifiedResponse> {
    this.calls += 1;
    return Promise.reject(this.error);
  }
}

describe('a classification run', () => {
  let api: InMemoryActualApiService;

  const build = (llm: LlmServiceI) => {
    const tagService = new TagService('#actual-ai-miss', '#actual-ai');
    const processor = new TransactionProcessor(
      api,
      llm,
      new MockedPromptGenerator(),
      tagService,
      [
        new RuleMatchStrategy(api, tagService),
        new ExistingCategoryStrategy(api, tagService),
        new NewCategoryStrategy(),
      ],
    );
    const transactionService = new TransactionService(
      api,
      new CategorySuggester(
        api,
        new CategorySuggestionOptimizer(new SimilarityCalculator()),
        tagService,
      ),
      new BatchTransactionProcessor(processor, 20),
      new TransactionFilterer(tagService),
      false,
    );
    return new ActualAiService(transactionService, api);
  };

  const snapshot = async () => (await api.getTransactions())
    .map((t: TransactionEntity) => ({ id: t.id, notes: t.notes, category: t.category }));

  beforeEach(() => {
    api = new InMemoryActualApiService();
    api.setCategoryGroups(GivenActualData.createSampleCategoryGroups());
    api.setCategories(GivenActualData.createSampleCategories());
    api.setPayees(GivenActualData.createSamplePayees());
    api.setAccounts(GivenActualData.createSampleAccounts());
    api.setRules(GivenActualData.createSampleRules());
    api.setTransactions([
      GivenActualData.createTransaction('1', -123, 'Carrefour 1234', 'first'),
      GivenActualData.createTransaction('2', -456, 'Airbnb * XXXX1234567', 'second'),
      GivenActualData.createTransaction('3', -789, 'Google Cloud', 'third'),
    ]);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('stops at the first rejected key and changes no transaction', async () => {
    const before = await snapshot();
    const llm = new RejectingLlm(new FatalProviderError('anthropic', 'auth', 401, 'invalid x-api-key'));
    const errors = jest.spyOn(console, 'error').mockReturnValue(undefined);
    const updateNotes = jest.spyOn(api, 'updateTransactionNotes');
    const updateBoth = jest.spyOn(api, 'updateTransactionNotesAndCategory');

    await expect(build(llm).classify()).resolves.toBeUndefined();

    expect(llm.calls).toBe(1);
    expect(updateNotes).not.toHaveBeenCalled();
    expect(updateBoth).not.toHaveBeenCalled();
    expect(await snapshot()).toEqual(before);
    const logged = errors.mock.calls.map((call) => call.join(' ')).join('\n');
    expect(logged).toContain('Classification stopped: anthropic rejected the API key (HTTP 401)');
  });

  it('still tags each transaction as missed on a transient error', async () => {
    const llm = new RejectingLlm(apiError(503, 'Service unavailable'));
    jest.spyOn(console, 'error').mockReturnValue(undefined);

    await build(llm).classify();

    expect(llm.calls).toBe(3);
    expect((await snapshot()).every((t) => t.notes?.includes('#actual-ai-miss'))).toBe(true);
  });
});
