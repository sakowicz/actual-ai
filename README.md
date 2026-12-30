# 🤖 Actual AI

<p>
    <a href="https://github.com/sakowicz/actual-ai">
        <img alt="GitHub Release" src="https://img.shields.io/github/v/release/sakowicz/actual-ai?label=GitHub">
    </a>
    <a href="https://hub.docker.com/r/sakowicz/actual-ai">
        <img alt="Docker Image Version" src="https://img.shields.io/docker/v/sakowicz/actual-ai?label=Docker%20Hub">
    </a>
    <a href="https://codecov.io/github/sakowicz/actual-ai" >
        <img alt="Test Coverage" src="https://codecov.io/github/sakowicz/actual-ai/graph/badge.svg?token=7ZLJUN61QE"/>
    </a>
</p>

This is a project that allows you to categorize uncategorized transactions
for [Actual Budget](https://actualbudget.org/)
using [OpenAI](https://openai.com/api/pricing/), [Anthropic](https://www.anthropic.com/pricing#anthropic-api), [Google Generative AI](https://ai.google/discover/generativeai/), [Ollama](https://github.com/ollama/ollama)
or any other compatible API (including OpenRouter, Requesty and MartLLM).

## 🌟 Features

#### 📊 Classify transactions using LLM

The app sends requests to the LLM to classify transactions based on their description, amount, and notes.

#### 🔄 Sync accounts before classification

#### 🕒 Classify transactions on a cron schedule

#### ❌ When a transaction cannot be classified, it is marked in Notes as "not guessed," and it will not be classified again.

If the provider rejects the API key (HTTP 401 or 403) or reports the account is out of quota or credit, the run stops at the first such error and leaves the remaining transactions untouched. The next scheduled run tries again.

#### ✅ Every guessed transaction is marked as guessed in notes, so you can review the classification.

#### 🌱 Suggest and create new categories for transactions that don't fit existing ones

When enabled, the LLM can suggest entirely new categories for transactions it cannot classify, and optionally create them automatically.

#### 🌐 Web search for unfamiliar merchants

Using the ValueSerp API, the system can search the web for information about unfamiliar merchants to help the LLM make better categorization decisions.

#### 🔄 Re-run missed transactions

Re-process transactions previously marked as unclassified.

## 🚀 Usage

Sample `docker-compose.yml` file:

```yaml
services:
  actual_server:
    image: docker.io/actualbudget/actual-server:latest
    ports:
      - '5006:5006'
    volumes:
      - ./actual-data:/data
    restart: unless-stopped

  actual-ai:
    image: docker.io/sakowicz/actual-ai:latest
    restart: unless-stopped
    depends_on:
      actual_server:
        condition: service_healthy
    environment:
      ACTUAL_SERVER_URL: http://actual_server:5006
      ACTUAL_PASSWORD: your_actual_password # or ACTUAL_SESSION_TOKEN, see below
      ACTUAL_BUDGET_ID: your_actual_budget_sync_id # This is the ID from Settings → Show advanced settings → Sync ID
      CLASSIFICATION_SCHEDULE_CRON: 0 */4 * * * # How often to run classification.
      LLM_PROVIDER: openai # Can be "openai", "openrouter", "requesty", "martllm", "anthropic", "google-generative-ai", "ollama" or "groq"
      FEATURES: '["classifyOnStartup", "syncAccountsBeforeClassify", "suggestNewCategories"]'
#      TZ: America/New_York # optional. time zone for CLASSIFICATION_SCHEDULE_CRON, UTC if not set
#      VALUESERP_API_KEY: your_valueserp_api_key # API key for ValueSerp, required if webSearch tool is enabled
#      OPENAI_API_KEY:  # optional. required if you want to use the OpenAI API
#      OPENAI_MODEL:  # optional. required if you want to use a specific model, default is "gpt-4.1-mini"
#      OPENAI_BASE_URL:  # optional. required if you don't want to use the OpenAI API but OpenAI compatible API, ex: "http://ollama:11434/v1"
#      OPENROUTER_API_KEY:  # optional. required if you want to use OpenRouter
#      OPENROUTER_MODEL:  # optional. default is "deepseek/deepseek-v3.2"
#      OPENROUTER_BASE_URL:  # optional. default: "https://openrouter.ai/api/v1"
#      OPENROUTER_REFERRER:  # optional but recommended by OpenRouter (or OPENROUTER_REFERER)
#      OPENROUTER_TITLE:  # optional. default: "actual-ai"
#      REQUESTY_API_KEY:  # optional. required if you want to use Requesty
#      REQUESTY_MODEL:  # optional. default is "openai/gpt-4o-mini"
#      REQUESTY_BASE_URL:  # optional. default: "https://router.requesty.ai/v1" (use "https://router.eu.requesty.ai/v1" for EU routing)
#      REQUESTY_REFERRER:  # optional. sent as HTTP-Referer for Requesty analytics
#      REQUESTY_TITLE:  # optional. default: "actual-ai"
#      MARTLLM_API_KEY:  # optional. required if you want to use MartLLM (formerly UberLLM; the old UBERLLM_* names and LLM_PROVIDER "uberllm" still work)
#      MARTLLM_MODEL:  # optional. default is "google/gemini-3.7-flash"
#      MARTLLM_BASE_URL:  # optional. default: "https://api.martllm.com/v1"
#      MARTLLM_REFERRER:  # optional. sent as HTTP-Referer for MartLLM attribution
#      MARTLLM_TITLE:  # optional. default: "actual-ai"
#      LLM_TIMEOUT_MS:  # optional. request timeout in ms for LLM calls, default: 120000
#      OPENROUTER_ENABLE_TOOL_CALLING:  # optional. "true" to allow model tool-calling on openrouter, default: false
#      REQUESTY_ENABLE_TOOL_CALLING:  # optional. "true" to allow model tool-calling on requesty, default: false
#      MARTLLM_ENABLE_TOOL_CALLING:  # optional. "true" to allow model tool-calling on martllm, default: false
#      LLM_TEMPERATURE:  # optional. temperature for LLM calls, e.g. 1 for models that reject other values, or "none" to leave it out for models that reject any value (e.g. Claude Opus 5.5)
#      ANTHROPIC_API_KEY:  # optional. required if you want to use the Anthropic API
#      ANTHROPIC_MODEL:  # optional. required if you want to use a specific model, default is "claude-3-5-sonnet-latest"
#      ANTHROPIC_BASE_URL:  # optional. default: "https://api.anthropic.com/v1"
#      GOOGLE_GENERATIVE_AI_API_KEY:  # optional. required if you want to use the Google Generative AI API
#      GOOGLE_GENERATIVE_AI_MODEL:  # optional. required if you want to use a specific model, default is "gemini-1.5-flash"
#      GOOGLE_GENERATIVE_AI_BASE_URL:  # optional. default: "https://generativelanguage.googleapis.com/v1beta"
#      OLLAMA_MODEL:  # optional. required if you want to use an Ollama specific model, default is "llama3.1"
#      OLLAMA_BASE_URL: http://localhost:11434/api # optional. required for ollama provider
#      GROQ_API_KEY:  # optional. required if you want to use the Groq API
#      GROQ_MODEL:  # optional. required if you want to use a specific model, default is "llama-3.3-70b-versatile"
#      GROQ_BASE_URL:  # optional. default: "https://api.groq.com/openai/v1"
#      ACTUAL_SESSION_TOKEN:  # optional. use instead of ACTUAL_PASSWORD on OpenID servers, see "OpenID servers"
#      ACTUAL_E2E_PASSWORD:  # optional. required if you have E2E encryption
#      NODE_TLS_REJECT_UNAUTHORIZED: 0 # optional. required if you have trouble connecting to Actual server 
#      NOT_GUESSED_TAG: '#actual-ai-miss' # optional. keep the quotes: YAML reads an unquoted # as a comment
#      GUESSED_TAG: '#actual-ai' # optional. keep the quotes
#      TRANSFER_PATTERNS: '["online transfer", "autopay"]' # optional. leave matching transactions alone, see "Skipping Transfers"
```

## OpenID servers

If your Actual server only allows OpenID login, there is no password for `ACTUAL_PASSWORD`. Set
`ACTUAL_SESSION_TOKEN` instead. It takes precedence over `ACTUAL_PASSWORD` when both are set.

To get one, sign in to Actual in a browser, open DevTools, and go to **Application → IndexedDB →
actual → asyncStorage**. The value of the `user-token` key is your session token (a UUID). Close the
window without logging out: logging out deletes the session. Check it with
`curl -H "X-ACTUAL-TOKEN: <token>" <server>/account/validate`.

The token acts as your user, so treat it like a password. How long it stays valid depends on the
server's `ACTUAL_TOKEN_EXPIRATION` (default `never`). To revoke it, `POST` `{"token": "<token>"}` to
`<server>/account/logout`.

## Feature Configuration

You can configure features using `FEATURES` (JSON array) or `ENABLED_FEATURES` (comma-separated list or JSON array):

The `FEATURES` environment variable accepts a JSON array of feature names to enable:

```
FEATURES='["suggestNewCategories", "classifyOnStartup", "syncAccountsBeforeClassify"]'

# Equivalent:
ENABLED_FEATURES='suggestNewCategories,classifyOnStartup,syncAccountsBeforeClassify'
```

Available features:
- `webSearch` - Enable web search for merchant information
- `suggestNewCategories` - Allow suggesting new categories for transactions
- `classifyOnStartup` - Run classification when the application starts
- `syncAccountsBeforeClassify` - Sync accounts before running classification
- `dryRun` - Run in dry run mode (off unless listed)
- `rerunMissedTransactions` - Re-process transactions previously marked as unclassified
- `disableRateLimiter` - Disable Rate Limiter

## Skipping Transfers

Transactions that Actual has linked as transfers are never classified. A card payment or a transfer
that was imported without being linked looks like any other transaction, so the LLM gives it a
category. Set `TRANSFER_PATTERNS` to leave these alone until you link them with **Make transfer**:

```
TRANSFER_PATTERNS='["online transfer", "autopay", "payment thank you", "#transfer"]'
```

It is a JSON array of regular expressions, matched case-insensitively against the imported payee, the
payee name and the notes. Matching transactions are skipped without being tagged. A tag such as
`#transfer` lets you mark single transactions, for example a transfer to an account that isn't in
your budget. There are no patterns by default, since the wording differs between banks.

## Scheduling

With `CLASSIFICATION_SCHEDULE_CRON` set, the container stays up and runs every scheduled
classification in a fresh child process. `@actual-app/api` keeps state in module-level singletons
that survive `shutdown()`, and in a container running for weeks that state drifts until incremental
sync reports no new messages and imports quietly stop. A new process per run keeps that state fresh
without needing a restart. Logs from the run appear as usual, and a schedule that fires while the
previous run is still going is skipped.

The schedule follows the container's clock, which is UTC unless you set `TZ` (for example
`TZ: America/New_York`). Without it, `0 6 * * *` runs at 6 AM UTC, not 6 AM where you are.

Without a cron schedule, `classifyOnStartup` classifies once and the process exits — the right shape
when an external scheduler owns the timing.

## Rate Limit Overrides

By default each provider gets a conservative request/token-per-minute limit. You can override these per deployment with two environment variables — useful when your plan's actual limits differ from the built-in defaults (e.g. Google AI Free Tier sits well below the default 300 RPM):

- `REQUESTS_PER_MINUTE` — proactive request-per-minute cap
- `TOKENS_PER_MINUTE` — proactive token-per-minute cap

Each variable supports three states:

- **unset** (or empty) — fall back to the built-in provider default
- **`0`** — disable that axis of proactive rate limiting (the provider's own 429 responses still drive reactive backoff)
- **positive number** — use as the custom limit

To turn off rate limiting entirely, add `disableRateLimiter` to your `FEATURES` array instead.

## OpenRouter Tool Calling

By default, model tool-calling is disabled when `LLM_PROVIDER=openrouter` because some gateway/model combinations can return unstable tool-call responses. You can re-enable it with:

```
OPENROUTER_ENABLE_TOOL_CALLING=true
```

The same applies to `LLM_PROVIDER=requesty`; re-enable it with:

```
REQUESTY_ENABLE_TOOL_CALLING=true
```

And to `LLM_PROVIDER=martllm`; re-enable it with:

```
MARTLLM_ENABLE_TOOL_CALLING=true
```

## Customizing the Prompt

To create a custom prompt, modify the `PROMPT_TEMPLATE` environment variable to include or exclude variables as needed.
Ensure that the [Handlebars](https://handlebarsjs.com/) syntax is correctly used to handle conditional rendering and
loops.

### Variables

1. `categoryGroups`: An array of category group objects. Each category group contains an array of categories.
    - `categoryGroup` is object with the following properties:
        - `id`: The ID of the category group.
        - `name`: The name of the category group.
        - `categories`: An array of category objects.
            - `category` is an object with the following properties:
                - `id`: The ID of the category.
                - `name`: The name of the category.
2. `amount`: The absolute value of the transaction amount, in Actual's integer format (cents, so 12.34 is `1234`).
   The default template shows it as money with `{{currency amount}}`.
3. `type`: The type of transaction, either 'Income' or 'Outcome'.
4. `description`: The notes or description of the transaction. This is taken from `transaction.notes`.
5. `payee`: The name of the payee associated with the transaction. This is found by matching the payee ID in the
   transaction with the payee list.
6. `importedPayee`: The imported payee name from the transaction. This is taken from `transaction.imported_payee`.
7. `date`: The date of the transaction. This is taken from `transaction.date`.
8. `cleared`: A boolean indicating if the transaction is cleared. This is taken from `transaction.cleared`.
9. `reconciled`: A boolean indicating if the transaction is reconciled. This is taken from `transaction.reconciled`.
10. `rules`: An array of your Actual rules that set a category.
    - `rule` is an object with the following properties:
        - `ruleName`: The rule's label: `Rule 1`, `Rule 2` and so on, its number in the list. A rule reply only
          counts when its `ruleName` is one of these labels; it then gets that rule's own category.
        - `categoryName`: The name of the category the rule sets.
        - `categoryId`: The ID of that category.
        - `conditions`: An array of the rule's conditions, each with `field`, `op`, `type` and `value`. Payee IDs in
          `value` are replaced by payee names.
11. `hasWebSearchTool`: A boolean that is true when the `webSearch` feature is enabled.
12. `currencyCode`: The budget's currency from Actual's Settings > Currency (an experimental feature in Actual), such
    as `USD`, or empty when none is set.
13. `locale`: The locale Actual uses for the budget's number format from Settings > Formatting, such as `de-DE` for
    1.000,33, or `en-US` by default.

Besides the built-in Handlebars helpers, templates can use `eq` (`{{#if (eq type "Income")}}`), `incIndex`
(`{{incIndex @index}}` numbers a list from 1) and `currency`. `{{currency amount}}` shows an amount as money in the
budget's currency and number format: `1234` becomes `$12.34` in a USD budget and `12.34` when the budget has no
currency, and `123450` becomes `1.234,50 €` in a EUR budget with the 1.000,33 format. Actual stores amounts in
hundredths whatever the currency, so `123400` becomes `¥1,234` in a JPY budget. An amount condition's "is between"
range shows as `-$20.00 and -$10.00`.

## New Category Suggestions

When `suggestNewCategories` feature is enabled, the system will:

1. First try to classify transactions using existing categories
2. For transactions that can't be classified, request a new category suggestion from the LLM
3. Check if similar categories already exist
4. If in dry run mode (`dryRun` is enabled), just log the suggestions
5. If not in dry run mode, create the new categories and assign transactions to them

This feature is particularly useful when you have transactions that don't fit your current category structure and you want the LLM to help expand your categories intelligently.

When the feature is off, a transaction the LLM wants a new category for gets the not-guessed tag (`#actual-ai-miss`), like any other transaction it can't classify, so it isn't sent to the LLM again on every run. Enable `rerunMissedTransactions` to retry those.

## Tools Integration

The system supports various tools that can be enabled to enhance the LLM's capabilities:

1. Enable tools by including them in the `FEATURES` array
2. Provide any required API keys for the tools you want to use

Currently supported tools:

### webSearch

The webSearch tool uses the ValueSerp API to search for information about merchants that the LLM might not be familiar with, providing additional context for categorization decisions.

To use this tool:
1. Include `webSearch` in your `FEATURES` array
2. Provide your ValueSerp API key as `VALUESERP_API_KEY` (required)

This is especially helpful for:
- New or uncommon merchants
- Merchants with ambiguous names
- Specialized services that might be difficult to categorize without additional information

The search results are included in the prompts sent to the LLM, helping it make more accurate category assignments or suggestions.

## Dry Run Mode

The `dryRun` feature is off unless you add it to your `FEATURES` array. In this mode:
- No transactions will be modified
- No categories will be created
- All proposed changes will be logged to console
- System will show what would happen with real execution

To perform actual changes:
1. Remove `dryRun` from your FEATURES array
2. Ensure `suggestNewCategories` is enabled if you want new category creation
3. Run the classification process

Dry run messages will show:
- Which transactions would be categorized
- Which rules would be applied
- What new categories would be created
- How many transactions would be affected by each change
