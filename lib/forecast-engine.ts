import { Transaction } from '../hooks/useTransactions';
import { Loan } from '../hooks/useLoans';

export interface MonthlyForecast {
  monthName: string;
  fixedCosts: number;
  variableCosts: number;
  totalCosts: number;
  savings: number;
  cumulativeSavings: number;
  loanPayoffs: string[];
}

export const generate6MonthForecast = (
  transactions: Transaction[],
  loans: Loan[],
  monthlyIncome: number
): MonthlyForecast[] => {
  const now = new Date();
  const forecasts: MonthlyForecast[] = [];

  // 1. Calculate Historic Burn Rate (Variable Spending Only)
  // Look at last 3 months if available
  const currentMonthDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);

  const pastVariableExpenses = transactions.filter(tx => {
    if (tx.type !== 'expense' || tx.isFixed) return false;
    const date = tx.date?.toDate ? tx.date.toDate() : new Date(tx.date);
    return date >= threeMonthsAgo && date < currentMonthDate;
  });

  const totalPastVariable = pastVariableExpenses.reduce((sum, tx) => sum + tx.amount, 0);
  // Default to a reasonable estimate if history is sparse
  const variableBurnRate = pastVariableExpenses.length > 0 ? totalPastVariable / 3 : (monthlyIncome * 0.4);

  // 2. Identify Recurring Manual Fixed Costs (e.g., Rent, Subs)
  const recurringFixedAmount = transactions
    .filter(tx => tx.type === 'expense' && tx.isFixed && tx.isRecurring)
    .reduce((acc, tx) => {
      // For simplicity, we take the most recent amount for each category marked as recurring fixed
      // A more robust way would be an average, but usually fixed costs are stable.
      return acc + tx.amount;
    }, 0);

  let tempCumulativeSavings = 0;

  // 3. Project Next 6 Months
  for (let i = 1; i <= 6; i++) {
    const forecastMonth = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const monthName = forecastMonth.toLocaleString('default', { month: 'short' });
    
    // Fixed Costs: Sum EMIs for loans still active + manual recurring fixed costs
    const activeLoans = loans.filter(loan => {
      return (loan.paidMonths + i) <= loan.tenureMonths;
    });

    const payoffs = loans
      .filter(loan => (loan.paidMonths + i) === loan.tenureMonths)
      .map(loan => loan.name);

    const loanEMIs = activeLoans.reduce((sum, l) => sum + l.emiAmount, 0);
    const totalFixedCosts = loanEMIs + recurringFixedAmount;
    
    const totalCosts = totalFixedCosts + variableBurnRate;
    const monthlySavings = Math.max(0, monthlyIncome - totalCosts);
    tempCumulativeSavings += monthlySavings;

    forecasts.push({
      monthName,
      fixedCosts: totalFixedCosts,
      variableCosts: variableBurnRate,
      totalCosts,
      savings: monthlySavings,
      cumulativeSavings: tempCumulativeSavings,
      loanPayoffs: payoffs,
    });
  }

  return forecasts;
};
