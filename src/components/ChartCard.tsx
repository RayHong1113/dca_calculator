import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SelectedAsset, StockOption } from '../data/popularAssets';
import type { CalculationMode } from '../hooks/useDcaForm';
import {
  formatAxisCurrency,
  formatCurrency,
  formatMonthTooltipLabel,
  type DcaCalculationResult,
} from '../utils/dcaCalculation';
import type { RealAssetDcaResult } from '../utils/realAssetCalculation';
import { StockSearchBar } from './StockSearchBar';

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
  const isFixedGainPositive = (fixedRateResult?.investmentGain ?? 0) >= 0;

  // Show clean year ticks on the X-axis while keeping monthly hover precision
  const yearTicks = fixedRateResult
    ? fixedRateResult.points
        .map((point) => point.monthIndex)
        .filter((month) => month % 12 === 0)
    : [];

  const realSummaries = realAssetResult?.summaries ?? [];
  const singleRealSummary =
    realSummaries.length === 1 ? realSummaries[0] : null;

  return (
    <section id="result" className="card chart-card" aria-live="polite">
      {mode === 'real-asset' && (
        <div className="real-asset-toolbar">
          <StockSearchBar
            selectedAssets={selectedAssets}
            onAddAsset={onAddAsset}
            onRemoveAsset={onRemoveAsset}
            onClearAll={onClearAssets}
          />
        </div>
      )}

      {mode === 'fixed-rate' && fixedRateResult ? (
        <>
          <dl className="kpi-grid">
            <div className="kpi-item">
              <dt className="kpi-label">Total invested</dt>
              <dd className="kpi-value">
                {formatCurrency(fixedRateResult.totalInvested)}
              </dd>
            </div>

            <div className="kpi-item">
              <dt className="kpi-label">Portfolio value</dt>
              <dd className="kpi-value">
                {formatCurrency(fixedRateResult.portfolioValue)}
              </dd>
            </div>

            <div className="kpi-item">
              <dt className="kpi-label">Total return</dt>
              <dd
                className={`kpi-value ${isFixedGainPositive ? 'kpi-positive' : 'kpi-negative'}`}
              >
                {`${fixedRateResult.returnPercent >= 0 ? '+' : ''}${fixedRateResult.returnPercent.toFixed(2)}%`}
              </dd>
            </div>

            <div className="kpi-item">
              <dt className="kpi-label">Investment gain</dt>
              <dd
                className={`kpi-value ${isFixedGainPositive ? 'kpi-positive' : 'kpi-negative'}`}
              >
                {formatCurrency(fixedRateResult.investmentGain)}
              </dd>
            </div>
          </dl>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height={315}>
              <LineChart
                data={fixedRateResult.points}
                margin={{ top: 10, right: 12, left: 4, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="monthIndex"
                  type="number"
                  domain={['dataMin', 'dataMax']}
                  ticks={yearTicks.length > 1 ? yearTicks : undefined}
                  tickFormatter={(month: number) =>
                    month % 12 === 0 ? `Year ${month / 12}` : `Mo ${month}`
                  }
                  minTickGap={28}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  tickLine={false}
                  axisLine={{ stroke: '#e5e7eb' }}
                />
                <YAxis
                  orientation="right"
                  tickFormatter={formatAxisCurrency}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  tickLine={false}
                  axisLine={false}
                  width={72}
                />
                <Tooltip
                  labelFormatter={(monthIndex) =>
                    formatMonthTooltipLabel(Number(monthIndex ?? 0))
                  }
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    boxShadow: '0 4px 12px rgba(17, 24, 39, 0.08)',
                    fontSize: '0.875rem',
                  }}
                />
                <Legend
                  verticalAlign="top"
                  align="left"
                  iconType="circle"
                  wrapperStyle={{ paddingBottom: '12px', fontSize: '0.875rem' }}
                />
                <Line
                  type="monotone"
                  dataKey="portfolioValue"
                  name="Portfolio Value"
                  stroke="#15803d"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="totalInvested"
                  name="Total Invested"
                  stroke="#2563eb"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : mode === 'real-asset' ? (
        <>
          {realAssetError && (
            <div className="chart-error-banner" role="alert">
              {realAssetError}
            </div>
          )}

          {isLoadingRealAsset ? (
            <div className="chart-placeholder">
              <p>Loading historical prices from Tiingo...</p>
            </div>
          ) : selectedAssets.length === 0 ? (
            <div className="chart-placeholder">
              <p>
                Search and select at least one stock or ETF above (e.g. AAPL,
                SPY, NVDA) to view historical DCA performance.
              </p>
            </div>
          ) : realAssetResult && realAssetResult.points.length > 0 ? (
            <>
              {singleRealSummary ? (
                <dl className="kpi-grid">
                  <div className="kpi-item">
                    <dt className="kpi-label">Total invested</dt>
                    <dd className="kpi-value">
                      {formatCurrency(singleRealSummary.totalInvested)}
                    </dd>
                  </div>

                  <div className="kpi-item">
                    <dt className="kpi-label">Portfolio value</dt>
                    <dd className="kpi-value">
                      {formatCurrency(singleRealSummary.portfolioValue)}
                    </dd>
                  </div>

                  <div className="kpi-item">
                    <dt className="kpi-label">Total return</dt>
                    <dd
                      className={`kpi-value ${singleRealSummary.investmentGain >= 0 ? 'kpi-positive' : 'kpi-negative'}`}
                    >
                      {`${singleRealSummary.returnPercent >= 0 ? '+' : ''}${singleRealSummary.returnPercent.toFixed(2)}%`}
                    </dd>
                  </div>

                  <div className="kpi-item">
                    <dt className="kpi-label">Investment gain</dt>
                    <dd
                      className={`kpi-value ${singleRealSummary.investmentGain >= 0 ? 'kpi-positive' : 'kpi-negative'}`}
                    >
                      {formatCurrency(singleRealSummary.investmentGain)}
                    </dd>
                  </div>
                </dl>
              ) : (
                <div className="comparison-section">
                  <div className="comparison-invested-bar">
                    <span className="comparison-invested-label">Total invested</span>
                    <strong className="comparison-invested-value">
                      {formatCurrency(
                        realAssetResult.points[realAssetResult.points.length - 1]
                          ?.totalInvested ?? realSummaries[0].totalInvested
                      )}
                    </strong>
                  </div>

                  <div className="comparison-table-wrap">
                    <table className="comparison-table">
                      <thead>
                        <tr>
                          <th>Asset</th>
                          <th>Portfolio value</th>
                          <th>Gain</th>
                          <th>Total return</th>
                        </tr>
                      </thead>
                      <tbody>
                        {realSummaries.map((item) => {
                          const positive = item.investmentGain >= 0;
                          return (
                            <tr key={item.symbol}>
                              <td className="comparison-asset-cell">
                                <span
                                  className="stock-tag-dot"
                                  style={{ backgroundColor: item.color }}
                                />
                                <strong>{item.symbol}</strong>
                              </td>
                              <td>
                                <strong>{formatCurrency(item.portfolioValue)}</strong>
                              </td>
                              <td className={positive ? 'kpi-positive' : 'kpi-negative'}>
                                {formatCurrency(item.investmentGain)}
                              </td>
                              <td className={positive ? 'kpi-positive' : 'kpi-negative'}>
                                {`${item.returnPercent >= 0 ? '+' : ''}${item.returnPercent.toFixed(2)}%`}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="chart-container">
                <ResponsiveContainer width="100%" height={315}>
                  <LineChart
                    data={realAssetResult.points}
                    margin={{ top: 10, right: 12, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e5e7eb"
                    />
                    <XAxis
                      dataKey="label"
                      minTickGap={42}
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                      tickLine={false}
                      axisLine={{ stroke: '#e5e7eb' }}
                    />
                    <YAxis
                      orientation="right"
                      tickFormatter={formatAxisCurrency}
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                      tickLine={false}
                      axisLine={false}
                      width={72}
                    />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value ?? 0))}
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #e5e7eb',
                        boxShadow: '0 4px 12px rgba(17, 24, 39, 0.08)',
                        fontSize: '0.875rem',
                      }}
                    />
                    <Legend
                      verticalAlign="top"
                      align="left"
                      iconType="circle"
                      wrapperStyle={{
                        paddingBottom: '12px',
                        fontSize: '0.875rem',
                      }}
                    />
                    {realSummaries.map((summary) => (
                      <Line
                        key={summary.symbol}
                        type="monotone"
                        dataKey={summary.symbol}
                        name={summary.symbol}
                        stroke={summary.color}
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{ r: 5 }}
                      />
                    ))}
                    <Line
                      type="monotone"
                      dataKey="totalInvested"
                      name="Total Invested"
                      stroke="#2563eb"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="chart-placeholder">
              <p>Click Calculate to run the historical DCA backtest.</p>
            </div>
          )}
        </>
      ) : (
        <div className="chart-placeholder">
          <p>
            Fill in the parameters on the left and click Calculate to view your
            projected DCA chart.
          </p>
        </div>
      )}
    </section>
  );
}
