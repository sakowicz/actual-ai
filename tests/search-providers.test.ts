import { searxngSearch } from '../src/utils/search-providers';

describe('searxngSearch', () => {
  afterEach(() => jest.restoreAllMocks());

  it('maps results and builds the URL', async () => {
    const spy = jest.spyOn(global, 'fetch').mockResolvedValue(new Response(
      JSON.stringify({ results: [{ title: 'T', url: 'https://x.test', content: 'C' }] }),
    ));
    const out = await searxngSearch('http://sx:8080/', 'a b');
    expect(String(spy.mock.calls[0][0])).toBe('http://sx:8080/search?q=a+b&format=json');
    expect(out.organic_results).toEqual([{ title: 'T', link: 'https://x.test', snippet: 'C' }]);
  });

  it('explains a 403', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue(new Response('', { status: 403 }));
    await expect(searxngSearch('http://sx', 'q')).rejects.toThrow('search.formats');
  });
});
