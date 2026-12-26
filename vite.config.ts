import type { IncomingMessage, ServerResponse } from 'node:http';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

interface TiingoSearchItem {
  ticker?: string;
  name?: string;
  assetType?: string;
  isActive?: boolean;
}

interface TiingoPriceItem {
  date?: string;
  close?: number;
  adjClose?: number;
}

const SEARCH_CACHE_TTL_MS = 10 * 60 * 1000;
const HISTORY_CACHE_TTL_MS = 30 * 60 * 1000;

const sendJson = (res: ServerResponse, statusCode: number, body: unknown) => {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
};

const createTiingoProxyPlugin = (apiKey: string): Plugin => {
  const searchCache = new Map<string, CacheEntry<unknown>>();
  const historyCache = new Map<string, CacheEntry<unknown>>();

  return {
    name: 'tiingo-api-proxy',
    configureServer(server) {
      server.middlewares.use(
        async (req: IncomingMessage, res: ServerResponse, next) => {
          if (!req.url || !req.url.startsWith('/api/')) {
            next();
            return;
          }

          if (!apiKey) {
            sendJson(res, 500, {
              error: 'TIINGO_API_KEY is not configured in .env.local',
            });
            return;
          }

          const url = new URL(req.url, 'http://localhost');

          try {
            if (url.pathname === '/api/search') {
              const query = (url.searchParams.get('q') ?? '').trim();
              if (!query) {
                sendJson(res, 200, { results: [] });
                return;
              }

              const cacheKey = query.toLowerCase();
              const cached = searchCache.get(cacheKey);
              if (cached && cached.expiresAt > Date.now()) {
                sendJson(res, 200, cached.data);
                return;
              }

              const upstream = await fetch(
                `https://api.tiingo.com/tiingo/utilities/search?query=${encodeURIComponent(query)}&token=${encodeURIComponent(apiKey)}`,
                { headers: { 'Content-Type': 'application/json' } }
              );

              if (!upstream.ok) {
                const status = upstream.status === 429 ? 429 : 502;
                sendJson(res, status, {
                  error:
                    status === 429
                      ? 'Tiingo API rate limit reached. Please wait a moment and try again.'
                      : `Tiingo search failed (${upstream.status}).`,
                });
                return;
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

              const payload = { results };
              searchCache.set(cacheKey, {
                data: payload,
                expiresAt: Date.now() + SEARCH_CACHE_TTL_MS,
              });
              sendJson(res, 200, payload);
              return;
            }

            if (url.pathname === '/api/history') {
              const symbol = (url.searchParams.get('symbol') ?? '').trim().toUpperCase();
              const start = (url.searchParams.get('start') ?? '').trim();
              const end = (url.searchParams.get('end') ?? '').trim();

              if (!symbol || !start || !end) {
                sendJson(res, 400, {
                  error: 'Missing required parameters: symbol, start, end',
                });
                return;
              }

              const cacheKey = `${symbol}|${start}|${end}`;
              const cached = historyCache.get(cacheKey);
              if (cached && cached.expiresAt > Date.now()) {
                sendJson(res, 200, cached.data);
                return;
              }

              const upstream = await fetch(
                `https://api.tiingo.com/tiingo/daily/${encodeURIComponent(symbol)}/prices?startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}&token=${encodeURIComponent(apiKey)}`,
                { headers: { 'Content-Type': 'application/json' } }
              );

              if (!upstream.ok) {
                const status =
                  upstream.status === 404
                    ? 404
                    : upstream.status === 429
                      ? 429
                      : 502;
                sendJson(res, status, {
                  error:
                    status === 404
                      ? `Ticker "${symbol}" was not found on Tiingo.`
                      : status === 429
                        ? 'Tiingo API rate limit reached (50 req/hour). Please try again shortly.'
                        : `Failed to fetch prices for "${symbol}" (${upstream.status}).`,
                });
                return;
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

              const payload = { symbol, prices };
              historyCache.set(cacheKey, {
                data: payload,
                expiresAt: Date.now() + HISTORY_CACHE_TTL_MS,
              });
              sendJson(res, 200, payload);
              return;
            }

            next();
          } catch (error) {
            const message =
              error instanceof Error ? error.message : 'Unexpected proxy error';
            sendJson(res, 500, { error: message });
          }
        }
      );
    },
  };
};

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const tiingoApiKey = env.TIINGO_API_KEY ?? '';

  return {
    plugins: [react(), createTiingoProxyPlugin(tiingoApiKey)],
  };
});
