import { formatCurrency, parseCurrencyToInt, sumCents } from '../currency';

describe('Currency Utilities', () => {
  describe('formatCurrency', () => {
    it('formats cents correctly to USD string', () => {
      expect(formatCurrency(1250)).toBe('$12.50');
      expect(formatCurrency(100)).toBe('$1.00');
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('handles negative values', () => {
      expect(formatCurrency(-500)).toBe('-$5.00');
    });

    it('handles large values', () => {
      expect(formatCurrency(100000000)).toBe('$1,000,000.00');
    });
  });

  describe('parseCurrencyToInt', () => {
    it('parses basic amount strings to cents', () => {
      expect(parseCurrencyToInt('12.50')).toBe(1250);
      expect(parseCurrencyToInt('$12.50')).toBe(1250);
      expect(parseCurrencyToInt('1,250.00')).toBe(125000);
    });

    it('handles invalid input gracefully', () => {
      expect(parseCurrencyToInt('abc')).toBe(0);
      expect(parseCurrencyToInt('')).toBe(0);
    });
  });

  describe('sumCents', () => {
    it('sums an array of cent values accurately', () => {
      const amounts = [1000, 550, 200]; // $10.00 + $5.50 + $2.00
      expect(sumCents(amounts)).toBe(1750);
    });

    it('returns 0 for empty array', () => {
      expect(sumCents([])).toBe(0);
    });
  });
});
