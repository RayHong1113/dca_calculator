import { formatCurrency } from '../utils/dcaCalculation';
import type { AssetDcaSummary } from '../utils/realAssetCalculation';

interface AssetComparisonTableProps {
  totalInvested: number;
  summaries: AssetDcaSummary[];
}

export function AssetComparisonTable({
  totalInvested,
  summaries,
}: AssetComparisonTableProps) {
  return (
    <div className="comparison-section">
      <div className="comparison-invested-bar">
        <span className="comparison-invested-label">Total invested</span>
        <strong className="comparison-invested-value">
          {formatCurrency(totalInvested)}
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
            {summaries.map((item) => {
              const valueColorClass =
                item.investmentGain >= 0 ? 'kpi-positive' : 'kpi-negative';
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
                  <td className={valueColorClass}>
                    {formatCurrency(item.investmentGain)}
                  </td>
                  <td className={valueColorClass}>
                    {`${item.returnPercent >= 0 ? '+' : ''}${item.returnPercent.toFixed(2)}%`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
