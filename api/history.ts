/// <reference types="node" />

interface TiingoPriceItem {
  date?: string;
  close?: number;
  adjClose?: number;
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
  const symbol = (url.searchParams.get('symbol') ?? '').trim().toUpperCase();
  const start = (url.searchParams.get('start') ?? '').trim();
  const end = (url.searchParams.get('end') ?? '').trim();

  if (!symbol || !start || !end) {
    return jsonResponse(
      { error: 'Missing required parameters: symbol, start, end' },
      400
    );
  }

  try {
    const upstream = await fetch(
      `https://api.tiingo.com/tiingo/daily/${encodeURIComponent(symbol)}/prices?startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}&token=${encodeURIComponent(apiKey)}`,
      { headers: { 'Content-Type': 'application/json' } }
    );

    if (!upstream.ok) {
      const status =
        upstream.status === 404 ? 404 : upstream.status === 429 ? 429 : 502;
      return jsonResponse(
        {
          error:
            status === 404
              ? `Ticker "${symbol}" was not found on Tiingo.`
              : status === 429
                ? 'Tiingo API rate limit reached (50 req/hour). Please try again shortly.'
                : `Failed to fetch prices for "${symbol}" (${upstream.status}).`,
        },
        status
      );
    }

    const raw = (await upstream.json()) as TiingoPriceItem[];
    const prices = raw
      .filter(
        (item) =>
          typeof item.date === 'string' &&
          typeof (item.adjClose ?? item.close) === 'number'
      )
      .map((item) => ({
        date: item.date!.slice(0, 10),
        close: Number((item.adjClose ?? item.close)!.toFixed(4)),
      }));

    // Cache historical prices at Vercel's edge for 1 hour (stale-while-revalidate 24h)
    return jsonResponse(
      { symbol, prices },
      200,
      's-maxage=3600, stale-while-revalidate=86400'
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unexpected server error';
    return jsonResponse({ error: message }, 500);
  }
}
