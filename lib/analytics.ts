import { Transaction } from '../hooks/useTransactions';

export type ReportPeriod = 'Weekly' | 'Monthly' | 'Yearly';

export interface AnalyticsData {
  totalSpent: number;
  totalIncome: number;
  fixedSpent: number;
  variableSpent: number;
  categoryBreakdown: { id: string; amount: number; color: string }[];
  timeSeriesData: { label: string; amount: number }[];
  insights: {
    title: string;
    description: string;
    type: 'positive' | 'negative' | 'neutral';
    icon: string;
  }[];
}

export const getPeriodBoundaries = (period: ReportPeriod) => {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);

  if (period === 'Weekly') {
    // Start on Monday
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);
    end.setDate(diff + 6);
    end.setHours(23, 59, 59, 999);
  } else if (period === 'Monthly') {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    end.setMonth(now.getMonth() + 1);
    end.setDate(0);
    end.setHours(23, 59, 59, 999);
  } else {
    start.setMonth(0);
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    end.setMonth(11);
    end.setDate(31);
    end.setHours(23, 59, 59, 999);
  }

  return { start, end };
};

export const getAggregatedData = (
  transactions: Transaction[],
  period: ReportPeriod,
  monthlyIncome: string,
  monthlyEMI: number = 0
): AnalyticsData => {
  const { start, end } = getPeriodBoundaries(period);
  const incomeGoal = parseFloat(monthlyIncome || '0');

  // Adjust EMI based on period
  let adjustedEMI = 0;
  if (period === 'Monthly') adjustedEMI = monthlyEMI;
  else if (period === 'Yearly') adjustedEMI = monthlyEMI * 12;
  else if (period === 'Weekly') adjustedEMI = monthlyEMI / 4;

  const periodTxs = transactions.filter(tx => {
    const date = tx.date?.toDate ? tx.date.toDate() : new Date(tx.date);
    return date >= start && date <= end;
  });

  const prevStart = new Date(start);
  const prevEnd = new Date(start);
  if (period === 'Weekly') {
    prevStart.setDate(start.getDate() - 7);
    prevEnd.setDate(start.getDate() - 1);
  } else if (period === 'Monthly') {
    prevStart.setMonth(start.getMonth() - 1);
    prevEnd.setDate(0);
  } else {
    prevStart.setFullYear(start.getFullYear() - 1);
    prevEnd.setFullYear(start.getFullYear() - 1, 11, 31);
  }

  const prevPeriodTxs = transactions.filter(tx => {
    const date = tx.date?.toDate ? tx.date.toDate() : new Date(tx.date);
    return date >= prevStart && date <= prevEnd;
  });

  const variableSpent = periodTxs.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
  const fixedSpent = adjustedEMI;
  const totalSpent = variableSpent + fixedSpent;
  const totalIncome = periodTxs.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
  const prevSpent = prevPeriodTxs.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0) + adjustedEMI;

  // 1. Category Breakdown
  const catMap: Record<string, number> = {};
  periodTxs.filter(t => t.type === 'expense').forEach(tx => {
    catMap[tx.category] = (catMap[tx.category] || 0) + tx.amount;
  });

  // Add EMI as a virtual category
  if (adjustedEMI > 0) {
    catMap['EMI'] = (catMap['EMI'] || 0) + adjustedEMI;
  }

  const sortedCats = Object.entries(catMap)
    .sort(([, a], [, b]) => b - a);

  const top5 = sortedCats.slice(0, 5);
  const others = sortedCats.slice(5).reduce((a, b) => a + b[1], 0);

  const categoryBreakdown = top5.map(([id, amount]) => ({
    id,
    amount,
    color: getBrandColor(id)
  }));

  if (others > 0) {
    categoryBreakdown.push({ id: 'Other', amount: others, color: '#8E8E93' });
  }

  // 2. Time Series (Simplistic group by day/month)
  const timeMap: Record<string, number> = {};
  periodTxs.filter(t => t.type === 'expense').forEach(tx => {
    const d = tx.date?.toDate ? tx.date.toDate() : new Date(tx.date);
    const key = period === 'Yearly' ? d.getMonth().toString() : d.getDate().toString();
    timeMap[key] = (timeMap[key] || 0) + tx.amount;
  });

  const timeSeriesData = generateTimeSeries(period, start, end, timeMap);

  // 3. Insights
  const insights: AnalyticsData['insights'] = [];
  
  // Spending Comparison
  if (prevSpent > 0) {
    const diff = ((totalSpent - prevSpent) / prevSpent) * 100;
    if (diff > 5) {
      insights.push({
        title: 'Spending Spike',
        description: `You spent ${Math.abs(diff).toFixed(0)}% more than last ${period === 'Weekly' ? 'week' : 'month'}.`,
        type: 'negative',
        icon: 'trending-up'
      });
    } else if (diff < -5) {
      insights.push({
        title: 'Spending Drop',
        description: `Great job! You spent ${Math.abs(diff).toFixed(0)}% less than last ${period === 'Weekly' ? 'week' : 'month'}.`,
        type: 'positive',
        icon: 'trending-down'
      });
    }
  }

  // Savings Goal
  const savings = Math.max(0, incomeGoal - totalSpent);
  const savingsProgress = incomeGoal > 0 ? (savings / incomeGoal) * 100 : 0;
  if (incomeGoal > 0) {
    if (savingsProgress >= 20) {
      insights.push({
        title: 'Healthy Savings',
        description: `You've saved ${savingsProgress.toFixed(0)}% of your monthly goal so far.`,
        type: 'positive',
        icon: 'target'
      });
    } else {
      insights.push({
        title: 'Savings Slowdown',
        description: `You've only saved ${savingsProgress.toFixed(0)}% of your goal. Try reducing non-essentials.`,
        type: 'neutral',
        icon: 'alert-circle'
      });
    }
  }

  return {
    totalSpent,
    totalIncome,
    fixedSpent,
    variableSpent,
    categoryBreakdown,
    timeSeriesData,
    insights
  };
};

const getBrandColor = (cat: string) => {
  const colors: Record<string, string> = {
    Food: '#FF9500',
    Shopping: '#FF2D55',
    Transport: '#5856D6',
    Bills: '#FF3B30',
    Health: '#4CD964',
    Investments: '#007AFF',
    Entertainment: '#AF52DE',
    EMI: '#5856D6', // Purple for fixed obligations
  };
  return colors[cat] || '#8E8E93';
};

const generateTimeSeries = (period: ReportPeriod, start: Date, end: Date, map: Record<string, number>) => {
  const data = [];
  const count = period === 'Weekly' ? 7 : (period === 'Monthly' ? end.getDate() : 12);
  
  for (let i = 0; i < count; i++) {
    const d = new Date(start);
    if (period === 'Yearly') {
      d.setMonth(i);
    } else {
      d.setDate(start.getDate() + i);
    }
    
    const label = period === 'Yearly' 
      ? d.toLocaleString('default', { month: 'short' })
      : (period === 'Weekly' ? d.toLocaleString('default', { weekday: 'short' }).charAt(0) : (i + 1).toString());
    
    const key = period === 'Yearly' ? i.toString() : d.getDate().toString();
    data.push({
      label,
      amount: map[key] || 0
    });
  }
  return data;
};
