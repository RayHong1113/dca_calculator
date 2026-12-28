import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatDateForInput, getDefaultDateRange } from '../date';

describe('date utils', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats a Date as YYYY-MM-DD with zero-padded month and day', () => {
    expect(formatDateForInput(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(formatDateForInput(new Date(2026, 11, 28))).toBe('2026-12-28');
  });

  it('returns a default 3-year range ending today', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 28, 12, 0, 0));

    expect(getDefaultDateRange()).toEqual({
      startDate: '2023-12-28',
      endDate: '2026-12-28',
    });
  });

  it('clamps leap day (Feb 29) to Feb 28 when subtracting 3 years', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2028, 1, 29, 12, 0, 0));

    expect(getDefaultDateRange()).toEqual({
      startDate: '2025-02-28',
      endDate: '2028-02-29',
    });
  });
});
