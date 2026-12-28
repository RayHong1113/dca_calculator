import type { SelectedAsset, StockOption } from '../data/popularAssets';
import type { CalculationMode } from '../hooks/useDcaForm';
import {
  formatMonthTooltipLabel,
  type DcaCalculationResult,
} from '../utils/dcaCalculation';
import type { RealAssetDcaResult } from '../utils/realAssetCalculation';
import { AssetComparisonTable } from './AssetComparisonTable';
import { GrowthLineChart, type ChartSeries } from './GrowthLineChart';
import { KpiSummaryGrid } from './KpiSummaryGrid';
import { StockSearchBar } from './StockSearchBar';

const FIXED_RATE_SERIES: readonly ChartSeries[] = [
  { dataKey: 'portfolioValue', name: 'Portfolio Value', color: '#15803d' },
];

interface ChartCardProps {
  mode: CalculationMode;
  fixedRateResult: DcaCalculationResult | null;
  selectedAssets: SelectedAsset[];
  realAssetResult: RealAssetDcaResult | null;
  isLoadingRealAsset: boolean;
  realAssetError: string | null;
  onAddAsset: (option: StockOption) => void;
  onRemoveAsset: (symbol: string) => void;
  onClearAssets: () => void;
}

export function ChartCard({
  mode,
  fixedRateResult,
  selectedAssets,
  realAssetResult,
  isLoadingRealAsset,
  realAssetError,
  onAddAsset,
  onRemoveAsset,
  onClearAssets,
}: ChartCardProps) {
  const renderFixedRateContent = () => {
    if (!fixedRateResult) {
      return (
        <div className="chart-placeholder">
          <p>
            Fill in the parameters on the left and click Calculate to view your
            projected DCA chart.
          </p>
        </div>
      );
    }

    const yearTicks = fixedRateResult.points
      .map((point) => point.monthIndex)
      .filter((month) => month % 12 === 0);

    return (
      <>
        <KpiSummaryGrid
          totalInvested={fixedRateResult.totalInvested}
          portfolioValue={fixedRateResult.portfolioValue}
          investmentGain={fixedRateResult.investmentGain}
          returnPercent={fixedRateResult.returnPercent}
        />

        <GrowthLineChart
          data={fixedRateResult.points}
          series={FIXED_RATE_SERIES}
          xAxisKey="monthIndex"
          xAxisType="number"
          xAxisTicks={yearTicks.length > 1 ? yearTicks : undefined}
          xAxisTickFormatter={(month) =>
            month % 12 === 0 ? `Year ${month / 12}` : `Mo ${month}`
          }
          minTickGap={28}
          tooltipLabelFormatter={(monthIndex) =>
            formatMonthTooltipLabel(Number(monthIndex ?? 0))
          }
        />
      </>
    );
  };

  const renderRealAssetContent = () => {
    if (isLoadingRealAsset) {
      return (
        <div className="chart-placeholder">
          <p>Loading historical prices from Tiingo...</p>
        </div>
      );
    }

    if (selectedAssets.length === 0) {
      return (
        <div className="chart-placeholder">
          <p>
            Search and select at least one stock or ETF above (e.g. AAPL, SPY,
            NVDA) to view historical DCA performance.
          </p>
        </div>
      );
    }

    if (!realAssetResult || realAssetResult.points.length === 0) {
      return (
        <div className="chart-placeholder">
          <p>Click Calculate to run the historical DCA backtest.</p>
        </div>
      );
    }

    const { summaries, points } = realAssetResult;
    const realAssetSeries: ChartSeries[] = summaries.map((item) => ({
      dataKey: item.symbol,
      name: item.symbol,
      color: item.color,
    }));
    const sharedTotalInvested =
      points[points.length - 1]?.totalInvested ?? summaries[0].totalInvested;

    return (
      <>
        {summaries.length === 1 ? (
          <KpiSummaryGrid
            totalInvested={summaries[0].totalInvested}
            portfolioValue={summaries[0].portfolioValue}
            investmentGain={summaries[0].investmentGain}
            returnPercent={summaries[0].returnPercent}
          />
        ) : (
          <AssetComparisonTable
            totalInvested={sharedTotalInvested}
            summaries={summaries}
          />
        )}

        <GrowthLineChart
          data={points}
          series={realAssetSeries}
          xAxisKey="label"
          minTickGap={42}
        />
      </>
    );
  };

  return (
    <section id="result" className="card chart-card" aria-live="polite">
      {mode === 'real-asset' && (
        <>
          <div className="real-asset-toolbar">
            <StockSearchBar
              selectedAssets={selectedAssets}
              onAddAsset={onAddAsset}
              onRemoveAsset={onRemoveAsset}
              onClearAll={onClearAssets}
            />
          </div>

          {realAssetError && (
            <div className="chart-error-banner" role="alert">
              {realAssetError}
            </div>
          )}
        </>
      )}

      {mode === 'fixed-rate' ? renderFixedRateContent() : renderRealAssetContent()}
    </section>
  );
}
