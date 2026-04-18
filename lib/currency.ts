/**
 * Currency Utilities for Finance App
 * Focuses on precision by handling values in "minor units" (cents)
 */

export const formatCurrency = (amountInCents: number, currencyCode: string = 'USD'): string => {
  const amount = amountInCents / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
  }).format(amount);
};

export const parseCurrencyToInt = (amountStr: string): number => {
  // Remove currency symbols and commas, handle decimal point
  const cleanStr = amountStr.replace(/[^0-9.-]/g, '');
  const amount = parseFloat(cleanStr);
  if (isNaN(amount)) return 0;
  return Math.round(amount * 100);
};

/**
 * Safely adds arrays of amounts in cents to avoid floating point issues
 */
export const sumCents = (amounts: number[]): number => {
  return amounts.reduce((acc, curr) => acc + curr, 0);
};

/**
 * Calculates percentage of a total safely
 */
export const calculatePercentage = (part: number, total: number): number => {
  if (total === 0) return 0;
  return (part / total) * 100;
};
