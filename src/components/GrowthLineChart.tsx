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
import { formatAxisCurrency, formatCurrency } from '../utils/dcaCalculation';

export interface ChartSeries {
  dataKey: string;
  name: string;
  color: string;
}

interface GrowthLineChartProps<T extends object> {
  data: T[];
  series: readonly ChartSeries[];
  xAxisKey: string;
  xAxisType?: 'category' | 'number';
  xAxisTicks?: number[];
  xAxisTickFormatter?: (value: number) => string;
  minTickGap?: number;
  tooltipLabelFormatter?: (label: string | number) => string;
}

const TOOLTIP_STYLE = {
  borderRadius: '8px',
  border: '1px solid #e5e7eb',
  boxShadow: '0 4px 12px rgba(17, 24, 39, 0.08)',
  fontSize: '0.875rem',
};

const LEGEND_STYLE = {
  paddingBottom: '12px',
  fontSize: '0.875rem',
};

export function GrowthLineChart<T extends object>({
  data,
  series,
  xAxisKey,
  xAxisType = 'category',
  xAxisTicks,
  xAxisTickFormatter,
  minTickGap = 36,
  tooltipLabelFormatter,
}: GrowthLineChartProps<T>) {
  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={315}>
        <LineChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis
            dataKey={xAxisKey}
            type={xAxisType}
            domain={xAxisType === 'number' ? ['dataMin', 'dataMax'] : undefined}
            ticks={xAxisTicks}
            tickFormatter={xAxisTickFormatter}
            minTickGap={minTickGap}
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
            labelFormatter={
              tooltipLabelFormatter
                ? (label) => tooltipLabelFormatter(label as string | number)
                : undefined
            }
            formatter={(value) => formatCurrency(Number(value ?? 0))}
            contentStyle={TOOLTIP_STYLE}
          />
          <Legend
            verticalAlign="top"
            align="left"
            iconType="circle"
            wrapperStyle={LEGEND_STYLE}
          />
          {series.map((item) => (
            <Line
              key={item.dataKey}
              type="monotone"
              dataKey={item.dataKey}
              name={item.name}
              stroke={item.color}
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
  );
}
