describe('ToolService with SearXNG', () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...ORIGINAL_ENV, FEATURES: '["webSearch"]' };
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    jest.restoreAllMocks();
  });

  test('searches without a ValueSerp key', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue(new Response(
      JSON.stringify({ results: [{ title: 'Trader Joes', url: 'https://x.test', content: 'Grocery' }] }),
    ));
    const ToolService = (await import('../src/utils/tool-service')).default;

    const result = await new ToolService('', 'searxng', 'http://sx:8080').search('Trader Joes');

    expect(result).toContain('[Source 1] Trader Joes');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
