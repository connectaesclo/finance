export const getCurrencySymbol = (currency: string) => {
  return currency === 'INR' ? '₹' : '$';
};

export const formatAmount = (amount: number, currency: string, options?: { maximumFractionDigits?: number; minimumFractionDigits?: number }) => {
  const symbol = getCurrencySymbol(currency);
  
  // Safe check for non-number inputs
  const num = typeof amount === 'number' ? amount : 0;
  
  const precision = options?.maximumFractionDigits !== undefined ? options.maximumFractionDigits : 2;
  
  // Use toFixed for better compatibility in React Native environments (omits Intl dependency)
  const absoluteValue = Math.abs(num).toFixed(precision);
  
  // Add commas for thousands
  const parts = absoluteValue.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const formatted = parts.join('.');
  
  const sign = num < 0 ? '-' : '';
  return `${sign}${symbol}${formatted}`;
};
