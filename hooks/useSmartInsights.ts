import { useMemo } from 'react';
import { useLoans, Loan } from './useLoans';
import { useSettings } from './useSettings';

export interface SmartInsight {
  id: string;
  type: 'risk' | 'savings' | 'tip';
  title: string;
  description: string;
  actionLabel?: string;
  color: string;
}

export const useSmartInsights = () => {
  const { loans, totalMonthlyEMI } = useLoans();
  const { monthlyIncome } = useSettings();

  const insights = useMemo(() => {
    const list: SmartInsight[] = [];
    const income = parseFloat(monthlyIncome || '0');

    // 1. DTI Risk Assessment
    if (income > 0) {
      const dtiRatio = (totalMonthlyEMI / income) * 100;
      if (dtiRatio > 50) {
        list.push({
          id: 'dti-risk-critical',
          type: 'risk',
          title: 'Critical Debt Load',
          description: `Your EMI load is ${dtiRatio.toFixed(0)}% of your income. This is considered high risk.`,
          color: '#FF3B30', // Error Red
        });
      } else if (dtiRatio > 35) {
        list.push({
          id: 'dti-risk-mod',
          type: 'risk',
          title: 'EMI Load Warning',
          description: `Your EMI load is ${dtiRatio.toFixed(0)}% of your income. Consider pausing new debt.`,
          color: '#FF9500', // Warning Orange
        });
      }
    }

    // 2. Prepayment Savings Logic
    // Strategy: Find the highest interest loan and calculate savings for a 1-year prepayment
    const highestInterestLoan = [...loans].sort((a, b) => b.interestRate - a.interestRate)[0];
    if (highestInterestLoan && highestInterestLoan.remainingAmount > 50000) {
      // Simple Estimation: P * R * T savings (very rough for UI demonstration)
      // Real: Re-balance the entire amortization with a lower principal
      // We'll use a conservative estimate for demonstration
      const potentialPrepayment = Math.min(highestInterestLoan.remainingAmount * 0.1, 50000);
      const remainingYears = (highestInterestLoan.tenureMonths - highestInterestLoan.paidMonths) / 12;
      const estimatedSavings = potentialPrepayment * (highestInterestLoan.interestRate / 100) * remainingYears;

      if (estimatedSavings > 5000) {
        list.push({
          id: 'prepay-savings',
          type: 'savings',
          title: 'Interest Savings Alert',
          description: `You can save ~₹${Math.round(estimatedSavings).toLocaleString('en-IN')} in interest by prepaying ₹${potentialPrepayment.toLocaleString('en-IN')} on your ${highestInterestLoan.name}.`,
          color: '#34C759', // Success Green
        });
      }
    }

    // 3. Avalanche Strategy Tip
    const highestInterest = Math.max(...loans.map(l => l.interestRate));
    const avalancheLoan = loans.find(l => l.interestRate === highestInterest);
    if (avalancheLoan && loans.length > 1) {
      list.push({
        id: 'avalanche-tip',
        type: 'tip',
        title: 'Repayment Optimization',
        description: `Your ${avalancheLoan.category} loan has your highest interest rate. Focus extra payments here first.`,
        color: '#007AFF', // Info Blue
      });
    }

    // 4. Achievement / Healthy State
    if (list.length === 0 && loans.length > 0) {
      list.push({
        id: 'all-good',
        type: 'tip',
        title: 'Portfolio Healthy',
        description: 'Your current debt structure is well-optimized. Keep it up!',
        color: '#32ADE6',
      });
    }

    return list;
  }, [loans, totalMonthlyEMI, monthlyIncome]);

  return { insights };
};
