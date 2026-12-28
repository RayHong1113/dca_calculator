import { describe, expect, it } from 'vitest';
import type { SelectedAsset } from '../../data/popularAssets';
import {
  calculateRealAssetDca,
  formatMonthYearLabel,
} from '../realAssetCalculation';

const AAPL: SelectedAsset = {
  symbol: 'AAPL',
  name: 'Apple Inc.',
  color: '#15803d',
};

const SPY: SelectedAsset = {
  symbol: 'SPY',
  name: 'SPDR S&P 500 ETF Trust',
  color: '#d97706',
};

describe('realAssetCalculation', () => {
  it('aligns weekend contribution dates to the next trading day and computes gain', () => {
    // Start on Saturday 2024-01-06 -> buys on Monday 2024-01-08 at $100 (10 shares)
    // Next month 2024-02-06 -> buys on 2024-02-06 at $200 (0.5 shares)
    // Final price on 2024-02-29 is $200 -> 10.5 * $200 = $2,100
    const result = calculateRealAssetDca({
      assets: [AAPL],
      pricesBySymbol: {
        AAPL: [
          { date: '2024-01-08', close: 100 },
          { date: '2024-01-31', close: 150 },
          { date: '2024-02-06', close: 200 },
          { date: '2024-02-29', close: 200 },
        ],
      },
      initialInvestment: 1000,
      recurringInvestment: 100,
      recurringFrequency: 'monthly',
      startDate: '2024-01-06',
      endDate: '2024-02-29',
    });

    expect(result.summaries).toHaveLength(1);
    expect(result.summaries[0].totalInvested).toBe(1100);
    expect(result.summaries[0].totalShares).toBe(10.5);
    expect(result.summaries[0].portfolioValue).toBe(2100);
    expect(result.summaries[0].investmentGain).toBe(1000);
  });

  it('compares multiple assets on a shared monthly timeline', () => {
    const result = calculateRealAssetDca({
      assets: [AAPL, SPY],
      pricesBySymbol: {
        AAPL: [
          { date: '2024-01-02', close: 100 },
          { date: '2024-01-31', close: 120 },
        ],
        SPY: [
          { date: '2024-01-02', close: 500 },
          { date: '2024-01-31', close: 550 },
        ],
      },
      initialInvestment: 1000,
      recurringInvestment: 0,
      recurringFrequency: 'monthly',
      startDate: '2024-01-02',
      endDate: '2024-01-31',
    });

    expect(result.summaries).toHaveLength(2);
    expect(result.summaries[0].portfolioValue).toBe(1200); // +20%
    expect(result.summaries[1].portfolioValue).toBe(1100); // +10%

    const lastPoint = result.points[result.points.length - 1];
    expect(lastPoint.AAPL).toBe(1200);
    expect(lastPoint.SPY).toBe(1100);
    expect(lastPoint.totalInvested).toBe(1000);
  });

  it('returns empty results when no price data is provided and formats labels', () => {
    const result = calculateRealAssetDca({
      assets: [AAPL],
      pricesBySymbol: {},
      initialInvestment: 1000,
      recurringInvestment: 100,
      recurringFrequency: 'monthly',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
    });

    expect(result.summaries).toEqual([]);
    expect(result.points).toEqual([]);
    expect(formatMonthYearLabel('2024-01-31')).toBe('Jan 2024');
  });
});
