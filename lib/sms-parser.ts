import { Transaction } from '../hooks/useTransactions';

/**
 * SMS Parser Engine for Indian Bank Transaction Alerts
 * Standardized for 2024-2025 TRAI regulations
 */

export interface ParsedTransaction {
  amount: number;
  type: 'expense' | 'income';
  category: string;
  description: string;
  bank?: string;
}

export const parseSMSValue = (body: string, sender: string): ParsedTransaction | null => {
  // 1. Pre-filter by sender if possible (Transactional headers usually end in -T)
  const isTransactional = /-[T]$|BANK|GPAY|MONEY/i.test(sender);
  if (!isTransactional) return null;

  // 2. Extract Amount
  // Matches: Rs 100, Rs. 100, INR 100, Amount 100.00, etc.
  const amountRegex = /(?:RS\.?|INR|AMOUNT|AMT)\s?[:\.]?\s?(\d+(?:,\d+)*(?:\.\d{2})?)/i;
  const amountMatch = body.match(amountRegex);
  if (!amountMatch) return null;
  
  const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
  if (isNaN(amount) || amount <= 0) return null;

  // 3. Determine Type (Debit vs Credit)
  const isDebit = /\b(debited|spent|withdrawn|paid|sent)\b/i.test(body);
  const isCredit = /\b(credited|received|deposited|added)\b/i.test(body);
  
  if (!isDebit && !isCredit) return null;

  // 4. Extract Merchant/Description
  // Look for "towards", "at", "to", "vpa"
  let description = 'Unknown Transaction';
  const descRegex = /(?:TOWARDS|AT|TO|VPA|INFO)\s+([A-Z0-9*\s.]+?)(?:\.|\n|REF|ON|$)/i;
  const descMatch = body.match(descRegex);
  if (descMatch) {
    description = descMatch[1].trim();
  }

  // 5. Assign Category based on description keywords
  let category = 'Other';
  const categoryMap: Record<string, string[]> = {
    'Food': ['ZOMATO', 'SWIGGY', 'RESTAURANT', 'CAFE', 'FOOD', 'BAKERY'],
    'Shopping': ['AMAZON', 'FLIPKART', 'MYNTRA', 'RETAIL', 'MALL', 'SHOP'],
    'Transport': ['UBER', 'OLA', 'METRO', 'PETROL', 'FUEL', 'SHELL'],
    'Bills': ['RECHARGE', 'AIRTEL', 'JIO', 'ELECTRICITY', 'WATER', 'GAS'],
    'Health': ['APOLLO', 'PHARMACY', 'HOSPITAL', 'CLINIC'],
    'Entertainment': ['NETFLIX', 'PVR', 'BOOKMYSHOW', 'SPOTIFY'],
  };

  for (const [cat, keywords] of Object.entries(categoryMap)) {
    if (keywords.some(k => description.toUpperCase().includes(k))) {
      category = cat;
      break;
    }
  }

  return {
    amount,
    type: isDebit ? 'expense' : 'income',
    category,
    description: `SMS: ${description}`,
    bank: sender
  };
};
