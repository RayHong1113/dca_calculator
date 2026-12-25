import type { CalculationMode } from '../hooks/useDcaForm';

interface ChartCardProps {
  mode: CalculationMode;
}

export function ChartCard({ mode }: ChartCardProps) {
  return (
    <section id="result" className="card chart-card" aria-live="polite">
      <div className="chart-card-header">
        <h2>Investment Growth</h2>
        <p className="chart-subtitle">
          {mode === 'real-asset'
            ? 'Historical DCA performance by real asset'
            : 'Projected DCA growth by fixed annual return'}
        </p>
      </div>

      {/* Reserved container for the future chart */}
      <div className="chart-placeholder">
        <p>Chart will appear here after calculation.</p>
      </div>
    </section>
  );
}
