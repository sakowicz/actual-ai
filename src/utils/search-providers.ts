// Returns ValueSerp's response shape so the existing formatter works unchanged.
export interface OrganicResults {
  organic_results: { title: string; link: string; snippet: string }[];
}

interface SearxngResult { title?: string; url?: string; content?: string }

export async function searxngSearch(
  baseUrl: string,
  query: string,
  limit = 5,
): Promise<OrganicResults> {
  if (!baseUrl) throw new Error('SEARCH_PROVIDER_URL is required for searxng');
  const url = new URL('search', `${baseUrl.replace(/\/+$/, '')}/`);
  url.searchParams.set('q', query);
  url.searchParams.set('format', 'json');

  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) {
    const hint = res.status === 403 ? ' (add "json" to search.formats in SearXNG settings.yml)' : '';
    throw new Error(`SearXNG returned ${res.status}${hint}`);
  }
  const body = await res.json() as { results?: SearxngResult[] };
  return {
    organic_results: (body.results ?? []).slice(0, limit).map((r) => ({
      title: r.title ?? '',
      link: r.url ?? '',
      snippet: r.content ?? '',
    })),
  };
}
