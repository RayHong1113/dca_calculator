import type { StockOption } from '../data/popularAssets';

export interface DailyPrice {
  date: string;
  close: number;
}

interface SearchResponse {
  results?: StockOption[];
  error?: string;
}

interface HistoryResponse {
  symbol?: string;
  prices?: DailyPrice[];
  error?: string;
}

const clientHistoryCache = new Map<string, DailyPrice[]>();

/**
 * Searches U.S. stocks and ETFs through the local/serverless Tiingo proxy.
 */
export const searchStocks = async (
  query: string,
  signal?: AbortSignal
): Promise<StockOption[]> => {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
    signal,
  });

  const payload = (await response.json()) as SearchResponse;
  if (!response.ok) {
    throw new Error(payload.error ?? 'Failed to search stocks.');
  }

  return payload.results ?? [];
};

/**
 * Fetches adjusted daily closing prices for a ticker within [start, end].
 */
export const fetchStockHistory = async (
  symbol: string,
  start: string,
  end: string,
  signal?: AbortSignal
): Promise<DailyPrice[]> => {
  const normalizedSymbol = symbol.trim().toUpperCase();
  const cacheKey = `${normalizedSymbol}|${start}|${end}`;
  const cached = clientHistoryCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const params = new URLSearchParams({
    symbol: normalizedSymbol,
    start,
    end,
  });

  const response = await fetch(`/api/history?${params.toString()}`, { signal });
  const payload = (await response.json()) as HistoryResponse;

  if (!response.ok) {
    throw new Error(
      payload.error ?? `Failed to load historical prices for ${normalizedSymbol}.`
    );
  }

  const prices = payload.prices ?? [];
  if (prices.length === 0) {
    throw new Error(
      `No historical price data available for ${normalizedSymbol} in the selected date range.`
    );
  }

  clientHistoryCache.set(cacheKey, prices);
  return prices;
};
