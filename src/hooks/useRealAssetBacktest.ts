import { useEffect, useState } from 'react';
import {
  DEFAULT_SELECTED_ASSETS,
  MAX_SELECTED_ASSETS,
  getNextAssetColor,
  type SelectedAsset,
  type StockOption,
} from '../data/popularAssets';
import type { CalculationMode, FormValues } from '../types/dca';
import {
  calculateRealAssetDca,
  getDefaultRealAssetParams,
  toRealAssetQueryParams,
  type RealAssetDcaResult,
  type RealAssetQueryParams,
} from '../utils/realAssetCalculation';
import { fetchStockHistory, type DailyPrice } from '../utils/tiingoApi';

export function useRealAssetBacktest(activeMode: CalculationMode) {
  const [selectedAssets, setSelectedAssets] = useState<SelectedAsset[]>(
    DEFAULT_SELECTED_ASSETS
  );
  const [queryParams, setQueryParams] = useState<RealAssetQueryParams>(
    getDefaultRealAssetParams
  );
  const [result, setResult] = useState<RealAssetDcaResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activeMode !== 'real-asset' || selectedAssets.length === 0) {
      return;
    }

    const controller = new AbortController();

    const runBacktest = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const entries = await Promise.all(
          selectedAssets.map(async (asset) => {
            const prices = await fetchStockHistory(
              asset.symbol,
              queryParams.startDate,
              queryParams.endDate,
              controller.signal
            );
            return [asset.symbol, prices] as const;
          })
        );

        if (controller.signal.aborted) {
          return;
        }

        const pricesBySymbol: Record<string, DailyPrice[]> = {};
        for (const [symbol, prices] of entries) {
          pricesBySymbol[symbol] = prices;
        }

        setResult(
          calculateRealAssetDca({
            assets: selectedAssets,
            pricesBySymbol,
            ...queryParams,
          })
        );
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load historical stock data.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void runBacktest();

    return () => controller.abort();
  }, [activeMode, selectedAssets, queryParams]);

  const submitRealAssetForm = (validatedValues: FormValues) => {
    setQueryParams(toRealAssetQueryParams(validatedValues));
  };

  const addAsset = (option: StockOption) => {
    setSelectedAssets((prev) => {
      if (
        prev.length >= MAX_SELECTED_ASSETS ||
        prev.some((item) => item.symbol === option.symbol)
      ) {
        return prev;
      }
      return [...prev, { ...option, color: getNextAssetColor(prev) }];
    });
  };

  const removeAsset = (symbol: string) => {
    setSelectedAssets((prev) => prev.filter((item) => item.symbol !== symbol));
  };

  const clearAssets = () => {
    setSelectedAssets([]);
  };

  const hasAssets = selectedAssets.length > 0;

  return {
    selectedAssets,
    result: hasAssets ? result : null,
    isLoading: hasAssets && isLoading,
    error: hasAssets ? error : null,
    submitRealAssetForm,
    addAsset,
    removeAsset,
    clearAssets,
  };
}
