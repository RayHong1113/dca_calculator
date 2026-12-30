import {
  DEFAULT_DCA_CONFIG,
  type FormValues,
  type Frequency,
} from '../types/dca';

export interface FixedRateParams {
  initialInvestment: number;
  recurringInvestment: number;
  recurringFrequency: Frequency;
  annualReturn: number;
  periodYears: number;
}

export interface ChartPoint {
  monthIndex: number;
  label: string;
  totalInvested: number;
  portfolioValue: number;
}

export interface DcaCalculationResult {
  totalInvested: number;
  portfolioValue: number;
  investmentGain: number;
  returnPercent: number;
  totalContributions: number;
  points: ChartPoint[];
}

const PERIODS_PER_YEAR: Record<Frequency, number> = {
  weekly: 52,
  biweekly: 26,
  monthly: 12,
};

const roundCurrency = (value: number): number => Math.round(value * 100) / 100;

/**
 * Formats a cumulative month count into a readable tooltip heading
 * (e.g. "Start (Year 0)", "Month 3", "Year 1", "Year 1, Month 4").
 */
export const formatMonthTooltipLabel = (monthIndex: number): string => {
  if (monthIndex <= 0) {
    return 'Start (Year 0)';
  }

  const years = Math.floor(monthIndex / 12);
  const months = monthIndex % 12;

  if (years === 0) {
    return `Month ${months}`;
  }

  if (months === 0) {
    return `Year ${years}`;
  }

  return `Year ${years}, Month ${months}`;
};

/**
 * Calculates projected DCA growth over time using a fixed annual return rate.
 */
export const calculateFixedRateDca = ({
  initialInvestment,
  recurringInvestment,
  recurringFrequency,
  annualReturn,
  periodYears,
}: FixedRateParams): DcaCalculationResult => {
  const periodsPerYear = PERIODS_PER_YEAR[recurringFrequency];
  const totalPeriods = Math.max(
    1,
    Math.floor(periodYears * periodsPerYear + 1e-9)
  );
  const periodRate = annualReturn / 100 / periodsPerYear;

  let totalInvested = initialInvestment;
  let portfolioValue = initialInvestment;

  const points: ChartPoint[] = [
    {
      monthIndex: 0,
      label: formatMonthTooltipLabel(0),
      totalInvested: roundCurrency(totalInvested),
      portfolioValue: roundCurrency(portfolioValue),
    },
  ];

  let lastRecordedMonth = 0;

  for (let step = 1; step <= totalPeriods; step += 1) {
    portfolioValue = Math.max(0, portfolioValue * (1 + periodRate) + recurringInvestment);
    totalInvested += recurringInvestment;

    const currentMonth = Math.floor((step * 12) / periodsPerYear);
    const isNewMonth = currentMonth > lastRecordedMonth;
    const isFinalPoint = step === totalPeriods;

    if (isNewMonth || isFinalPoint) {
      const monthIndex = isNewMonth
        ? currentMonth
        : Math.max(1, Math.round((step * 12) / periodsPerYear));
      lastRecordedMonth = currentMonth;

      // Avoid duplicating the final month if already recorded at the same month index
      const previousPoint = points[points.length - 1];
      const nextPoint: ChartPoint = {
        monthIndex,
        label: formatMonthTooltipLabel(monthIndex),
        totalInvested: roundCurrency(totalInvested),
        portfolioValue: roundCurrency(portfolioValue),
      };

      if (previousPoint && previousPoint.monthIndex === monthIndex) {
        points[points.length - 1] = nextPoint;
      } else {
        points.push(nextPoint);
      }
    }
  }

  const finalInvested = roundCurrency(totalInvested);
  const finalValue = roundCurrency(portfolioValue);
  const investmentGain = roundCurrency(finalValue - finalInvested);
  const returnPercent =
    finalInvested > 0 ? roundCurrency((investmentGain / finalInvested) * 100) : 0;

  return {
    totalInvested: finalInvested,
    portfolioValue: finalValue,
    investmentGain,
    returnPercent,
    totalContributions: totalPeriods,
    points,
  };
};

/**
 * Maps validated form string values to numeric inputs and runs fixed-rate DCA calculation.
 */
export const computeFixedRateFromForm = (
  values: FormValues
): DcaCalculationResult =>
  calculateFixedRateDca({
    initialInvestment: Number(values.initialInvestment),
    recurringInvestment: Number(values.recurringInvestment),
    recurringFrequency: values.recurringFrequency,
    annualReturn: Number(values.annualReturn),
    periodYears: Number(values.periodYears),
  });

/**
 * Runs fixed-rate DCA calculation using the app's default investment parameters.
 */
export const calculateDefaultFixedRateDca = (): DcaCalculationResult =>
  calculateFixedRateDca(DEFAULT_DCA_CONFIG);

/**
 * Formats a number as USD currency (e.g. $12,345.67).
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

/**
 * Formats a number concisely for chart Y-axis ticks (e.g. $12,000 or $1.2M).
 */
export const formatAxisCurrency = (value: number): string => {
  if (Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
};
