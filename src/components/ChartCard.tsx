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
import type { CalculationMode } from '../hooks/useDcaForm';
import {
  formatAxisCurrency,
  formatCurrency,
  formatMonthTooltipLabel,
  type DcaCalculationResult,
} from '../utils/dcaCalculation';

interface ChartCardProps {
  mode: CalculationMode;
  result: DcaCalculationResult | null;
}

export function ChartCard({ mode, result }: ChartCardProps) {
  const isGainPositive = (result?.investmentGain ?? 0) >= 0;

  // Show clean year ticks on the X-axis while keeping monthly hover precision
  const yearTicks = result
    ? result.points
        .map((point) => point.monthIndex)
        .filter((month) => month % 12 === 0)
    : [];

  return (
    <section id="result" className="card chart-card" aria-live="polite">
      {mode === 'real-asset' && (
        <div className="chart-card-header">
          <h2>Your historical results</h2>
          <p className="chart-subtitle">
            Historical DCA performance by real asset
          </p>
        </div>
      )}

      {mode === 'fixed-rate' && result ? (
        <>
          <dl className="kpi-grid">
            <div className="kpi-item">
              <dt className="kpi-label">Total invested</dt>
              <dd className="kpi-value">{formatCurrency(result.totalInvested)}</dd>
            </div>

            <div className="kpi-item">
              <dt className="kpi-label">Portfolio value</dt>
              <dd className="kpi-value">{formatCurrency(result.portfolioValue)}</dd>
            </div>

            <div className="kpi-item">
              <dt className="kpi-label">Simple return</dt>
              <dd
                className={`kpi-value ${isGainPositive ? 'kpi-positive' : 'kpi-negative'}`}
              >
                {`${result.returnPercent >= 0 ? '+' : ''}${result.returnPercent.toFixed(2)}%`}
              </dd>
            </div>

            <div className="kpi-item">
              <dt className="kpi-label">Investment gain</dt>
              <dd
                className={`kpi-value ${isGainPositive ? 'kpi-positive' : 'kpi-negative'}`}
              >
                {formatCurrency(result.investmentGain)}
              </dd>
            </div>
          </dl>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height={315}>
              <LineChart
                data={result.points}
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
      ) : (
        <div className="chart-placeholder">
          <p>
            {mode === 'real-asset'
              ? 'Real asset historical backtest chart coming soon. Switch to "By Fixed Rate" to try the interactive projection chart.'
              : 'Fill in the parameters on the left and click Calculate to view your projected DCA chart.'}
          </p>
        </div>
      )}
    </section>
  );
}
