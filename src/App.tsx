import { useEffect, useState } from 'react';
import { ChartCard } from './components/ChartCard';
import { DcaFormCard } from './components/DcaFormCard';
import {
  DEFAULT_SELECTED_ASSETS,
  MAX_SELECTED_ASSETS,
  getNextAssetColor,
  type SelectedAsset,
  type StockOption,
} from './data/popularAssets';
import { useDcaForm, type FormValues, type Frequency } from './hooks/useDcaForm';
import { getDefaultDateRange } from './utils/date';
import {
  calculateFixedRateDca,
  type DcaCalculationResult,
} from './utils/dcaCalculation';
import {
  calculateRealAssetDca,
  type RealAssetDcaResult,
} from './utils/realAssetCalculation';
import { fetchStockHistory, type DailyPrice } from './utils/tiingoApi';

interface RealAssetQueryParams {
  initialInvestment: number;
  recurringInvestment: number;
  recurringFrequency: Frequency;
  startDate: string;
  endDate: string;
}

const computeFixedRateFromForm = (values: FormValues): DcaCalculationResult =>
  calculateFixedRateDca({
    initialInvestment: Number(values.initialInvestment),
    recurringInvestment: Number(values.recurringInvestment),
    recurringFrequency: values.recurringFrequency,
    annualReturn: Number(values.annualReturn),
    periodYears: Number(values.periodYears),
  });

function App() {
  const [fixedRateResult, setFixedRateResult] = useState<DcaCalculationResult | null>(
    () =>
      calculateFixedRateDca({
        initialInvestment: 1000,
        recurringInvestment: 100,
        recurringFrequency: 'monthly',
        annualReturn: 8,
        periodYears: 10,
      })
  );

  const [selectedAssets, setSelectedAssets] = useState<SelectedAsset[]>(
    DEFAULT_SELECTED_ASSETS
  );
  const [realAssetParams, setRealAssetParams] = useState<RealAssetQueryParams>(() => {
    const { startDate, endDate } = getDefaultDateRange();
    return {
      initialInvestment: 1000,
      recurringInvestment: 100,
      recurringFrequency: 'monthly',
      startDate,
      endDate,
    };
  });
  const [realAssetResult, setRealAssetResult] = useState<RealAssetDcaResult | null>(
    null
  );
  const [isLoadingRealAsset, setIsLoadingRealAsset] = useState(false);
  const [realAssetError, setRealAssetError] = useState<string | null>(null);

  const handleValidSubmit = (validatedValues: FormValues) => {
    if (validatedValues.mode === 'fixed-rate') {
      setFixedRateResult(computeFixedRateFromForm(validatedValues));
      return;
    }

    setRealAssetParams({
      initialInvestment: Number(validatedValues.initialInvestment),
      recurringInvestment: Number(validatedValues.recurringInvestment),
      recurringFrequency: validatedValues.recurringFrequency,
      startDate: validatedValues.startDate,
      endDate: validatedValues.endDate,
    });
  };

  const { values, errors, updateField, handleSubmit } = useDcaForm(handleValidSubmit);

  // Fetch historical prices from Tiingo whenever selected assets or submitted real-asset params change
  useEffect(() => {
    if (values.mode !== 'real-asset' || selectedAssets.length === 0) {
      return;
    }

    const controller = new AbortController();

    const runBacktest = async () => {
      setIsLoadingRealAsset(true);
      setRealAssetError(null);

      try {
        const entries = await Promise.all(
          selectedAssets.map(async (asset) => {
            const prices = await fetchStockHistory(
              asset.symbol,
              realAssetParams.startDate,
              realAssetParams.endDate,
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

        const result = calculateRealAssetDca({
          assets: selectedAssets,
          pricesBySymbol,
          ...realAssetParams,
        });
        setRealAssetResult(result);
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        setRealAssetError(
          err instanceof Error
            ? err.message
            : 'Unable to load historical stock data.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingRealAsset(false);
        }
      }
    };

    void runBacktest();

    return () => controller.abort();
  }, [values.mode, selectedAssets, realAssetParams]);

  const handleAddAsset = (option: StockOption) => {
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

  const handleRemoveAsset = (symbol: string) => {
    setSelectedAssets((prev) => prev.filter((item) => item.symbol !== symbol));
  };

  const handleClearAssets = () => {
    setSelectedAssets([]);
  };

  return (
    <>
      <header>DCA Calculator</header>
      <main className="dashboard">
        <DcaFormCard
          values={values}
          errors={errors}
          onFieldChange={updateField}
          onSubmit={handleSubmit}
        />

        <ChartCard
          mode={values.mode}
          fixedRateResult={fixedRateResult}
          selectedAssets={selectedAssets}
          realAssetResult={selectedAssets.length > 0 ? realAssetResult : null}
          isLoadingRealAsset={selectedAssets.length > 0 && isLoadingRealAsset}
          realAssetError={selectedAssets.length > 0 ? realAssetError : null}
          onAddAsset={handleAddAsset}
          onRemoveAsset={handleRemoveAsset}
          onClearAssets={handleClearAssets}
        />
      </main>
    </>
  );
}

export default App;
