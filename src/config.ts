import dotenv from 'dotenv';
import fs from 'fs';
import { parseRateLimitEnv } from './utils/parse-rate-limit-env';
import { parseTemperatureEnv } from './utils/parse-temperature-env';
import { parseTransferPatternsEnv } from './utils/parse-transfer-patterns-env';

const defaultPromptTemplate = fs.readFileSync('./src/templates/prompt.hbs', 'utf8').trim();

dotenv.config();

export const serverURL = process.env.ACTUAL_SERVER_URL ?? '';
export const password = process.env.ACTUAL_PASSWORD ?? '';
export const sessionToken = process.env.ACTUAL_SESSION_TOKEN ?? '';
export const budgetId = process.env.ACTUAL_BUDGET_ID ?? '';
export const e2ePassword = process.env.ACTUAL_E2E_PASSWORD ?? '';
export const cronSchedule = process.env.CLASSIFICATION_SCHEDULE_CRON ?? '';
export const openrouterApiKey = process.env.OPENROUTER_API_KEY ?? '';
const rawLlmProvider = process.env.LLM_PROVIDER ?? (openrouterApiKey ? 'openrouter' : 'openai');
// MartLLM was called UberLLM: LLM_PROVIDER=uberllm and the UBERLLM_* names below keep working.
export const llmProvider = rawLlmProvider === 'uberllm' ? 'martllm' : rawLlmProvider;
export const openaiBaseURL = process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1';
export const openaiApiKey = process.env.OPENAI_API_KEY ?? '';
export const openaiModel = process.env.OPENAI_MODEL ?? 'gpt-4.1-mini';
export const openrouterBaseURL = process.env.OPENROUTER_BASE_URL ?? 'https://openrouter.ai/api/v1';
export const openrouterModel = process.env.OPENROUTER_MODEL ?? 'deepseek/deepseek-v3.2';
export const openrouterReferrer = process.env.OPENROUTER_REFERRER ?? process.env.OPENROUTER_REFERER ?? '';
export const openrouterTitle = process.env.OPENROUTER_TITLE ?? 'actual-ai';
export const requestyApiKey = process.env.REQUESTY_API_KEY ?? '';
export const requestyBaseURL = process.env.REQUESTY_BASE_URL ?? 'https://router.requesty.ai/v1';
export const requestyModel = process.env.REQUESTY_MODEL ?? 'openai/gpt-4o-mini';
export const requestyReferrer = process.env.REQUESTY_REFERRER ?? '';
export const requestyTitle = process.env.REQUESTY_TITLE ?? 'actual-ai';
export const martllmApiKey = process.env.MARTLLM_API_KEY ?? process.env.UBERLLM_API_KEY ?? '';
export const martllmBaseURL = process.env.MARTLLM_BASE_URL ?? process.env.UBERLLM_BASE_URL ?? 'https://api.martllm.com/v1';
export const martllmModel = process.env.MARTLLM_MODEL ?? process.env.UBERLLM_MODEL ?? 'google/gemini-3.7-flash';
export const martllmReferrer = process.env.MARTLLM_REFERRER ?? process.env.UBERLLM_REFERRER ?? '';
export const martllmTitle = process.env.MARTLLM_TITLE ?? process.env.UBERLLM_TITLE ?? 'actual-ai';
export const quicksilverproApiKey = process.env.QUICKSILVERPRO_API_KEY ?? '';
export const quicksilverproBaseURL = process.env.QUICKSILVERPRO_BASE_URL ?? 'https://api.quicksilverpro.io/v1';
export const quicksilverproModel = process.env.QUICKSILVERPRO_MODEL ?? 'deepseek-v4.1-flash-1214';
const parsedLlmTimeoutMs = Number.parseInt(process.env.LLM_TIMEOUT_MS ?? '', 10);
export const llmTimeoutMs = Number.isFinite(parsedLlmTimeoutMs) && parsedLlmTimeoutMs > 0
  ? parsedLlmTimeoutMs
  : 120_000;
export const openrouterEnableToolCalling = process.env.OPENROUTER_ENABLE_TOOL_CALLING === 'true';
export const requestyEnableToolCalling = process.env.REQUESTY_ENABLE_TOOL_CALLING === 'true';
export const martllmEnableToolCalling = (process.env.MARTLLM_ENABLE_TOOL_CALLING
  ?? process.env.UBERLLM_ENABLE_TOOL_CALLING) === 'true';
export const quicksilverproEnableToolCalling = process.env.QUICKSILVERPRO_ENABLE_TOOL_CALLING === 'true';
// Some models reject an explicit temperature (GPT-5 accepts the default of 1 only), so allow
// overriding it. Unset keeps the previous hardcoded values; "none" leaves it out of the request
// for models that reject any value (e.g. Claude Opus 5.5).
export const llmTemperature = parseTemperatureEnv(process.env.LLM_TEMPERATURE);
export const anthropicApiKey = process.env.ANTHROPIC_API_KEY ?? '';
export const anthropicBaseURL = process.env.ANTHROPIC_BASE_URL ?? 'https://api.anthropic.com/v1';
export const anthropicModel = process.env.ANTHROPIC_MODEL ?? 'claude-3-5-sonnet-latest';
export const googleModel = process.env.GOOGLE_GENERATIVE_AI_MODEL ?? process.env.GOOGLE_GENERATIVE_MODEL ?? 'gemini-1.5-flash';
export const googleBaseURL = process.env.GOOGLE_GENERATIVE_AI_BASE_URL ?? process.env.GOOGLE_GENERATIVE_BASE_URL ?? 'https://generativelanguage.googleapis.com/v1beta';
export const googleApiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? '';
export const ollamaBaseURL = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434/api';
export const ollamaModel = process.env.OLLAMA_MODEL ?? 'llama3.1';
export const dataDir = '/tmp/actual-ai/';
export const promptTemplate = process.env.PROMPT_TEMPLATE ?? defaultPromptTemplate;
export const notGuessedTag = process.env.NOT_GUESSED_TAG ?? '#actual-ai-miss';
export const guessedTag = process.env.GUESSED_TAG ?? '#actual-ai';
export const groqApiKey = process.env.GROQ_API_KEY ?? '';
export const groqModel = process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile';
export const groqBaseURL = process.env.GROQ_BASE_URL ?? 'https://api.groq.com/openai/v1';
export const valueSerpApiKey = process.env.VALUESERP_API_KEY ?? '';
export const transferPatterns = parseTransferPatternsEnv(process.env.TRANSFER_PATTERNS);

// Optional per-deployment overrides for LLM rate limits.
// `null` → use provider default; `0` → disable that axis; `>0` → custom limit.
export const requestsPerMinuteOverride = parseRateLimitEnv(
  process.env.REQUESTS_PER_MINUTE,
  'REQUESTS_PER_MINUTE',
);
export const tokensPerMinuteOverride = parseRateLimitEnv(
  process.env.TOKENS_PER_MINUTE,
  'TOKENS_PER_MINUTE',
);
export interface FeatureFlag {
  enabled: boolean;
  defaultValue: boolean;
  description: string;
  options?: string[];
}

export type FeatureFlags = Record<string, FeatureFlag>;

export const features: FeatureFlags = {};

let enabledFeatures: string[] = [];
try {
  if (process.env.FEATURES) {
    const parsedFeatures = JSON.parse(process.env.FEATURES) as unknown;
    if (Array.isArray(parsedFeatures)) {
      enabledFeatures = parsedFeatures as string[];
    } else {
      console.warn('FEATURES environment variable is not a valid JSON array, ignoring');
    }
  } else if (process.env.ENABLED_FEATURES) {
    const raw = process.env.ENABLED_FEATURES.trim();
    if (raw.startsWith('[')) {
      const parsedFeatures = JSON.parse(raw) as unknown;
      if (Array.isArray(parsedFeatures)) {
        enabledFeatures = parsedFeatures as string[];
      } else {
        console.warn('ENABLED_FEATURES must be a comma list or JSON array, ignoring');
      }
    } else {
      enabledFeatures = raw.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
} catch (e) {
  console.warn('Failed to parse FEATURES/ENABLED_FEATURES environment variable, ignoring', e);
}

function registerStandardFeatures() {
  features.suggestNewCategories = {
    enabled: enabledFeatures.includes('suggestNewCategories'),
    defaultValue: false,
    description: 'Suggest new categories for transactions that cannot be classified',
  };

  features.dryRun = {
    enabled: enabledFeatures.includes('dryRun'),
    defaultValue: true,
    description: 'Run in dry mode without actually making changes',
  };

  features.rerunMissedTransactions = {
    enabled: enabledFeatures.includes('rerunMissedTransactions'),
    defaultValue: false,
    description: 'Re-process transactions marked as not guessed',
  };

  features.classifyOnStartup = {
    enabled: enabledFeatures.includes('classifyOnStartup') || process.env.CLASSIFY_ON_STARTUP === 'true',
    defaultValue: false,
    description: 'Run classification when the application starts',
  };

  features.syncAccountsBeforeClassify = {
    enabled: enabledFeatures.includes('syncAccountsBeforeClassify') || process.env.SYNC_ACCOUNTS_BEFORE_CLASSIFY === 'true',
    defaultValue: false,
    description: 'Sync accounts before running classification',
  };

  features.disableRateLimiter = {
    enabled: enabledFeatures.includes('disableRateLimiter'),
    defaultValue: false,
    description: 'Disable Rate Limiter',
  };
}

function registerToolFeatures() {
  features.webSearch = {
    enabled: enabledFeatures.includes('webSearch'),
    defaultValue: false,
    description: 'Enable web search capability for merchant lookup',
    options: ['webSearch'],
  };

  // Additional tools can be added here following the same pattern
  // features.newTool = {
  //   enabled: enabledFeatures.includes('newTool'),
  //   defaultValue: false,
  //   description: '...'
  // };
}

registerStandardFeatures();
registerToolFeatures();

export function isFeatureEnabled(featureName: string): boolean {
  return features[featureName]?.enabled ?? features[featureName]?.defaultValue ?? false;
}

export function registerCustomFeatureFlag(
  name: string,
  enabled: boolean,
  defaultValue: boolean,
  description: string,
  options?: string[],
): void {
  features[name] = {
    enabled,
    defaultValue,
    description,
    options,
  };
}

export function toggleFeature(featureName: string, enabled?: boolean): boolean {
  if (!features[featureName]) {
    console.warn(`Feature flag '${featureName}' does not exist`);
    return false;
  }
  const newValue = enabled ?? !features[featureName].enabled;
  features[featureName].enabled = newValue;
  return newValue;
}

export function getEnabledTools(): string[] {
  return Object.entries(features)
    .filter(([_, config]) => config.options && isFeatureEnabled(config.options[0]))
    .flatMap(([_, config]) => config.options ?? []);
}

export function isToolEnabled(toolName: string): boolean {
  return getEnabledTools().includes(toolName);
}
