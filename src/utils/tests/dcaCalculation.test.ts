import { describe, expect, it } from 'vitest';
import {
  calculateFixedRateDca,
  formatAxisCurrency,
  formatCurrency,
  formatMonthTooltipLabel,
} from '../dcaCalculation';

describe('dcaCalculation', () => {
  it('returns zero gain when annual return is 0%', () => {
    const result = calculateFixedRateDca({
      initialInvestment: 1000,
      recurringInvestment: 100,
      recurringFrequency: 'monthly',
      annualReturn: 0,
      periodYears: 1,
    });

    expect(result.totalInvested).toBe(2200);
    expect(result.portfolioValue).toBe(2200);
    expect(result.investmentGain).toBe(0);
    expect(result.returnPercent).toBe(0);
    expect(result.points).toHaveLength(13); // Month 0 through Month 12
  });

  it('handles zero investments without producing NaN', () => {
    const result = calculateFixedRateDca({
      initialInvestment: 0,
      recurringInvestment: 0,
      recurringFrequency: 'monthly',
      annualReturn: 8,
      periodYears: 5,
    });

    expect(result.totalInvested).toBe(0);
    expect(result.portfolioValue).toBe(0);
    expect(result.investmentGain).toBe(0);
    expect(result.returnPercent).toBe(0);
  });

  it('compounds positive returns and samples monthly points for weekly DCA', () => {
    const result = calculateFixedRateDca({
      initialInvestment: 1000,
      recurringInvestment: 100,
      recurringFrequency: 'weekly',
      annualReturn: 8,
      periodYears: 2,
    });

    expect(result.totalInvested).toBe(1000 + 100 * 104);
    expect(result.portfolioValue).toBeGreaterThan(result.totalInvested);
    expect(result.investmentGain).toBeGreaterThan(0);
    expect(result.points).toHaveLength(25); // Month 0 through Month 24
  });

  it('floors partial contribution periods for fractional years', () => {
    // 1.15 years * 12 months = 13.8 -> only 13 completed monthly contributions
    const result = calculateFixedRateDca({
      initialInvestment: 1000,
      recurringInvestment: 100,
      recurringFrequency: 'monthly',
      annualReturn: 0,
      periodYears: 1.15,
    });

    expect(result.totalContributions).toBe(13);
    expect(result.totalInvested).toBe(2300);
  });

  it('formats month tooltip labels clearly', () => {
    expect(formatMonthTooltipLabel(0)).toBe('Start (Year 0)');
    expect(formatMonthTooltipLabel(5)).toBe('Month 5');
    expect(formatMonthTooltipLabel(12)).toBe('Year 1');
    expect(formatMonthTooltipLabel(27)).toBe('Year 2, Month 3');
  });

  it('formats USD currency and compact axis labels', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
    expect(formatAxisCurrency(25000)).toBe('$25,000');
    expect(formatAxisCurrency(1_500_000)).toBe('$1.5M');
  });
});
