describe('config feature env parsing', () => {
  const ORIGINAL_ENV = process.env;

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    jest.resetModules();
  });

  test('supports ENABLED_FEATURES comma-separated list', async () => {
    process.env = {
      ...ORIGINAL_ENV,
      FEATURES: '',
      ENABLED_FEATURES: 'webSearch,suggestNewCategories',
    };

    const config = await import('../src/config');
    expect(config.getEnabledTools()).toContain('webSearch');
    expect(config.isFeatureEnabled('suggestNewCategories')).toBe(true);
  });

  test('supports ENABLED_FEATURES JSON array', async () => {
    process.env = {
      ...ORIGINAL_ENV,
      FEATURES: '',
      ENABLED_FEATURES: '["disableRateLimiter"]',
    };

    const config = await import('../src/config');
    expect(config.isFeatureEnabled('disableRateLimiter')).toBe(true);
  });

  test('parses LLM timeout and OpenRouter tool-calling env values', async () => {
    process.env = {
      ...ORIGINAL_ENV,
      LLM_TIMEOUT_MS: '45000',
      OPENROUTER_ENABLE_TOOL_CALLING: 'true',
    };

    const config = await import('../src/config');
    expect(config.llmTimeoutMs).toBe(45000);
    expect(config.openrouterEnableToolCalling).toBe(true);
  });

  test('parses Requesty tool-calling env value', async () => {
    process.env = {
      ...ORIGINAL_ENV,
      REQUESTY_ENABLE_TOOL_CALLING: 'true',
    };

    const config = await import('../src/config');
    expect(config.requestyEnableToolCalling).toBe(true);
  });

  test('parses MartLLM tool-calling env value', async () => {
    process.env = {
      ...ORIGINAL_ENV,
      MARTLLM_ENABLE_TOOL_CALLING: 'true',
    };

    const config = await import('../src/config');
    expect(config.martllmEnableToolCalling).toBe(true);
  });

  test('defaults MartLLM to api.martllm.com', async () => {
    process.env = { ...ORIGINAL_ENV, LLM_PROVIDER: 'martllm' };
    delete process.env.MARTLLM_BASE_URL;
    delete process.env.UBERLLM_BASE_URL;

    const config = await import('../src/config');
    expect(config.llmProvider).toBe('martllm');
    expect(config.martllmBaseURL).toBe('https://api.martllm.com/v1');
  });

  test('parses AI API tool-calling env value and defaults', async () => {
    process.env = {
      ...ORIGINAL_ENV,
      LLM_PROVIDER: 'aiapi-network',
      AI_API_ENABLE_TOOL_CALLING: 'true',
    };
    delete process.env.AI_API_BASE_URL;
    delete process.env.AI_API_MODEL;

    const config = await import('../src/config');
    expect(config.llmProvider).toBe('aiapi-network');
    expect(config.aiApiBaseURL).toBe('https://api.aiapi.network/v1');
    expect(config.aiApiModel).toBe('deepseek-v4.1-flash');
    expect(config.aiApiEnableToolCalling).toBe(true);
  });

  test('does not select AI API from AI_API_KEY alone', async () => {
    process.env = { ...ORIGINAL_ENV, AI_API_KEY: 'some-key' };
    delete process.env.LLM_PROVIDER;
    delete process.env.OPENROUTER_API_KEY;

    const config = await import('../src/config');
    expect(config.llmProvider).toBe('openai');
  });

  test('keeps the old UberLLM names working', async () => {
    process.env = {
      ...ORIGINAL_ENV,
      LLM_PROVIDER: 'uberllm',
      UBERLLM_API_KEY: 'old-key',
      UBERLLM_MODEL: 'old-model',
      UBERLLM_BASE_URL: 'https://api.uberllm.dev/v1',
      UBERLLM_REFERRER: 'https://old.example',
      UBERLLM_TITLE: 'old-title',
      UBERLLM_ENABLE_TOOL_CALLING: 'true',
    };
    delete process.env.MARTLLM_API_KEY;
    delete process.env.MARTLLM_MODEL;
    delete process.env.MARTLLM_BASE_URL;
    delete process.env.MARTLLM_REFERRER;
    delete process.env.MARTLLM_TITLE;
    delete process.env.MARTLLM_ENABLE_TOOL_CALLING;

    const config = await import('../src/config');
    expect(config.llmProvider).toBe('martllm');
    expect(config.martllmApiKey).toBe('old-key');
    expect(config.martllmModel).toBe('old-model');
    expect(config.martllmBaseURL).toBe('https://api.uberllm.dev/v1');
    expect(config.martllmReferrer).toBe('https://old.example');
    expect(config.martllmTitle).toBe('old-title');
    expect(config.martllmEnableToolCalling).toBe(true);
  });
});
