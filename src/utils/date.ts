/**
 * Formats a local Date object into a YYYY-MM-DD string for <input type="date">.
 */
export const formatDateForInput = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Returns the default date range ending today and starting `yearsBack` years ago.
 * Clamps leap-day dates (e.g. Feb 29) to the last valid day of the target month.
 */
export const getDefaultDateRange = (
  yearsBack = 3
): { startDate: string; endDate: string } => {
  const today = new Date();
  const targetYear = today.getFullYear() - yearsBack;
  const targetMonth = today.getMonth();
  const lastDayOfTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const startDate = new Date(
    targetYear,
    targetMonth,
    Math.min(today.getDate(), lastDayOfTargetMonth)
  );

  return {
    startDate: formatDateForInput(startDate),
    endDate: formatDateForInput(today),
  };
};
