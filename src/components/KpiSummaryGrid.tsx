import { formatCurrency } from '../utils/dcaCalculation';

interface KpiSummaryGridProps {
  totalInvested: number;
  portfolioValue: number;
  investmentGain: number;
  returnPercent: number;
}

export function KpiSummaryGrid({
  totalInvested,
  portfolioValue,
  investmentGain,
  returnPercent,
}: KpiSummaryGridProps) {
  const valueColorClass = investmentGain >= 0 ? 'kpi-positive' : 'kpi-negative';
  const formattedReturn = `${returnPercent >= 0 ? '+' : ''}${returnPercent.toFixed(2)}%`;

  return (
    <dl className="kpi-grid">
      <div className="kpi-item">
        <dt className="kpi-label">Total invested</dt>
        <dd className="kpi-value">{formatCurrency(totalInvested)}</dd>
      </div>

      <div className="kpi-item">
        <dt className="kpi-label">Portfolio value</dt>
        <dd className="kpi-value">{formatCurrency(portfolioValue)}</dd>
      </div>

      <div className="kpi-item">
        <dt className="kpi-label">Total return</dt>
        <dd className={`kpi-value ${valueColorClass}`}>{formattedReturn}</dd>
      </div>

      <div className="kpi-item">
        <dt className="kpi-label">Investment gain</dt>
        <dd className={`kpi-value ${valueColorClass}`}>
          {formatCurrency(investmentGain)}
        </dd>
      </div>
    </dl>
  );
}
