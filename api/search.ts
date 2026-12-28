/// <reference types="node" />

interface TiingoSearchItem {
  ticker?: string;
  name?: string;
  assetType?: string;
  isActive?: boolean;
}

const jsonResponse = (body: unknown, status = 200, cacheControl?: string) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...(cacheControl ? { 'Cache-Control': cacheControl } : {}),
    },
  });

export async function GET(request: Request): Promise<Response> {
  const apiKey = process.env.TIINGO_API_KEY;
  if (!apiKey) {
    return jsonResponse({ error: 'TIINGO_API_KEY is not configured.' }, 500);
  }

  const url = new URL(request.url);
  const query = (url.searchParams.get('q') ?? '').trim();
  if (!query) {
    return jsonResponse({ results: [] }, 200);
  }

  try {
    const upstream = await fetch(
      `https://api.tiingo.com/tiingo/utilities/search?query=${encodeURIComponent(query)}&token=${encodeURIComponent(apiKey)}`,
      { headers: { 'Content-Type': 'application/json' } }
    );

    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : 502;
      return jsonResponse(
        {
          error:
            status === 429
              ? 'Tiingo API rate limit reached. Please wait a moment and try again.'
              : `Tiingo search failed (${upstream.status}).`,
        },
        status
      );
    }

    const raw = (await upstream.json()) as TiingoSearchItem[];
    const results = raw
      .filter((item) => item.ticker && item.name && item.isActive !== false)
      .slice(0, 8)
      .map((item) => ({
        symbol: item.ticker!.toUpperCase(),
        name: item.name!,
        assetType: item.assetType ?? 'Stock',
      }));

    // Cache at Vercel's edge for 10 minutes
    return jsonResponse(
      { results },
      200,
      's-maxage=600, stale-while-revalidate=3600'
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unexpected server error';
    return jsonResponse({ error: message }, 500);
  }
}
