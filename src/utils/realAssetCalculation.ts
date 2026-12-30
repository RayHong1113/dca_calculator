import type { SelectedAsset } from '../data/popularAssets';
import {
  DEFAULT_DCA_CONFIG,
  type FormValues,
  type Frequency,
} from '../types/dca';
import { formatDateForInput, getDefaultDateRange } from './date';
import type { DailyPrice } from './tiingoApi';

export interface AssetDcaSummary {
  symbol: string;
  name: string;
  color: string;
  totalInvested: number;
  portfolioValue: number;
  totalShares: number;
  investmentGain: number;
  returnPercent: number;
}

export interface RealAssetChartPoint {
  date: string;
  label: string;
  totalInvested: number;
  [symbol: string]: string | number;
}

export interface RealAssetDcaResult {
  startDate: string;
  endDate: string;
  summaries: AssetDcaSummary[];
  points: RealAssetChartPoint[];
}

export interface RealAssetQueryParams {
  initialInvestment: number;
  recurringInvestment: number;
  recurringFrequency: Frequency;
  startDate: string;
  endDate: string;
}

export interface RealAssetDcaParams extends RealAssetQueryParams {
  assets: SelectedAsset[];
  pricesBySymbol: Record<string, DailyPrice[]>;
}

/**
 * Returns default query parameters for real-asset historical backtesting.
 */
export const getDefaultRealAssetParams = (): RealAssetQueryParams => {
  const { startDate, endDate } = getDefaultDateRange();
  return {
    initialInvestment: DEFAULT_DCA_CONFIG.initialInvestment,
    recurringInvestment: DEFAULT_DCA_CONFIG.recurringInvestment,
    recurringFrequency: DEFAULT_DCA_CONFIG.recurringFrequency,
    startDate,
    endDate,
  };
};

/**
 * Maps validated form string values to numeric real-asset query parameters.
 */
export const toRealAssetQueryParams = (
  values: FormValues
): RealAssetQueryParams => ({
  initialInvestment: Number(values.initialInvestment),
  recurringInvestment: Number(values.recurringInvestment),
  recurringFrequency: values.recurringFrequency,
  startDate: values.startDate,
  endDate: values.endDate,
});

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const roundCurrency = (value: number): number => Math.round(value * 100) / 100;

const parseLocalDate = (dateStr: string): Date => {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const addFrequencyStep = (date: Date, frequency: Frequency, stepIndex: number): Date => {
  if (frequency === 'weekly') {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 7 * stepIndex);
  }
  if (frequency === 'biweekly') {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 14 * stepIndex);
  }

  // Monthly: clamp to last day of target month (e.g. Jan 31 -> Feb 28)
  const targetYear = date.getFullYear();
  const targetMonth = date.getMonth() + stepIndex;
  const normalized = new Date(targetYear, targetMonth, 1);
  const lastDay = new Date(
    normalized.getFullYear(),
    normalized.getMonth() + 1,
    0
  ).getDate();
  return new Date(
    normalized.getFullYear(),
    normalized.getMonth(),
    Math.min(date.getDate(), lastDay)
  );
};

/**
 * Generates scheduled contribution dates from startDate to endDate (inclusive).
 */
const buildContributionSchedule = (
  startDate: string,
  endDate: string,
  frequency: Frequency
): string[] => {
  const origin = parseLocalDate(startDate);
  const dates: string[] = [];

  for (let step = 0; step < 5000; step += 1) {
    const nextDate = addFrequencyStep(origin, frequency, step);
    const formatted = formatDateForInput(nextDate);
    if (formatted > endDate) {
      break;
    }
    dates.push(formatted);
  }

  return dates;
};

/**
 * Formats YYYY-MM-DD as "Jan 2024".
 */
export const formatMonthYearLabel = (dateStr: string): string => {
  const [year, month] = dateStr.split('-').map(Number);
  return `${MONTH_SHORT[(month ?? 1) - 1] ?? 'Jan'} ${year}`;
};

/**
 * Binary search: returns index of first trading day >= targetDate, or -1 if none.
 */
const findFirstTradingIndexOnOrAfter = (
  prices: readonly DailyPrice[],
  targetDate: string
): number => {
  let low = 0;
  let high = prices.length - 1;
  let match = -1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (prices[mid].date >= targetDate) {
      match = mid;
      high = mid - 1;
    } else {
      low = mid + 1;
    }
  }

  return match;
};

interface SingleAssetSimulation {
  summary: AssetDcaSummary;
  dailySeries: Array<{ date: string; totalInvested: number; portfolioValue: number }>;
}

const simulateSingleAsset = (
  asset: SelectedAsset,
  prices: readonly DailyPrice[],
  schedule: readonly string[],
  initialInvestment: number,
  recurringInvestment: number
): SingleAssetSimulation => {
  // Map each contribution onto the first available trading day >= scheduled date
  const contributionsByIndex = new Map<number, number>();
  schedule.forEach((scheduledDate, index) => {
    const amount = index === 0 ? initialInvestment : recurringInvestment;
    if (amount <= 0) {
      return;
    }
    const tradingIndex = findFirstTradingIndexOnOrAfter(prices, scheduledDate);
    if (tradingIndex !== -1) {
      contributionsByIndex.set(
        tradingIndex,
        (contributionsByIndex.get(tradingIndex) ?? 0) + amount
      );
    }
  });

  let totalShares = 0;
  let totalInvested = 0;
  const dailySeries: Array<{
    date: string;
    totalInvested: number;
    portfolioValue: number;
  }> = [];

  for (let i = 0; i < prices.length; i += 1) {
    const { date, close } = prices[i];
    const contribution = contributionsByIndex.get(i) ?? 0;

    if (contribution > 0 && close > 0) {
      totalShares += contribution / close;
      totalInvested += contribution;
    }

    dailySeries.push({
      date,
      totalInvested: roundCurrency(totalInvested),
      portfolioValue: roundCurrency(totalShares * close),
    });
  }

  const finalPoint = dailySeries[dailySeries.length - 1] ?? {
    totalInvested: 0,
    portfolioValue: 0,
  };
  const investmentGain = roundCurrency(
    finalPoint.portfolioValue - finalPoint.totalInvested
  );
  const returnPercent =
    finalPoint.totalInvested > 0
      ? roundCurrency((investmentGain / finalPoint.totalInvested) * 100)
      : 0;

  return {
    summary: {
      symbol: asset.symbol,
      name: asset.name,
      color: asset.color,
      totalInvested: finalPoint.totalInvested,
      portfolioValue: finalPoint.portfolioValue,
      totalShares: Number(totalShares.toFixed(4)),
      investmentGain,
      returnPercent,
    },
    dailySeries,
  };
};

/**
 * Simulates historical DCA backtesting across 1 or more real assets and aligns
 * them onto a shared monthly timeline for Recharts comparison.
 */
export const calculateRealAssetDca = ({
  assets,
  pricesBySymbol,
  initialInvestment,
  recurringInvestment,
  recurringFrequency,
  startDate,
  endDate,
}: RealAssetDcaParams): RealAssetDcaResult => {
  const schedule = buildContributionSchedule(startDate, endDate, recurringFrequency);

  const simulations = assets
    .filter((asset) => (pricesBySymbol[asset.symbol]?.length ?? 0) > 0)
    .map((asset) =>
      simulateSingleAsset(
        asset,
        pricesBySymbol[asset.symbol],
        schedule,
        initialInvestment,
        recurringInvestment
      )
    );

  if (simulations.length === 0) {
    return { startDate, endDate, summaries: [], points: [] };
  }

  // Collect all unique trading dates and pick one sample point per month (month-end + first/last)
  const dateSet = new Set<string>();
  simulations.forEach((sim) => {
    sim.dailySeries.forEach((entry) => dateSet.add(entry.date));
  });
  const sortedDates = Array.from(dateSet).sort();

  const sampledDates: string[] = [];
  for (let i = 0; i < sortedDates.length; i += 1) {
    const current = sortedDates[i];
    const next = sortedDates[i + 1];
    const isFirst = i === 0;
    const isLast = i === sortedDates.length - 1;
    const isMonthEnd = !next || current.slice(0, 7) !== next.slice(0, 7);

    if (isFirst || isLast || isMonthEnd) {
      sampledDates.push(current);
    }
  }

  // Build quick lookup per asset using latest value on or before each sampled date
  const cursors = simulations.map(() => 0);
  const points: RealAssetChartPoint[] = sampledDates.map((date) => {
    const point: RealAssetChartPoint = {
      date,
      label: formatMonthYearLabel(date),
      totalInvested: 0,
    };

    simulations.forEach((sim, idx) => {
      const series = sim.dailySeries;
      while (
        cursors[idx] + 1 < series.length &&
        series[cursors[idx] + 1].date <= date
      ) {
        cursors[idx] += 1;
      }

      const entry = series[cursors[idx]];
      if (entry && entry.date <= date) {
        point[sim.summary.symbol] = entry.portfolioValue;
        point.totalInvested = Math.max(point.totalInvested, entry.totalInvested);
      }
    });

    return point;
  });

  return {
    startDate: sortedDates[0] ?? startDate,
    endDate: sortedDates[sortedDates.length - 1] ?? endDate,
    summaries: simulations.map((sim) => sim.summary),
    points,
  };
};
