import React, { useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../../constants/Theme';
import { 
  CreditCard, 
  Wallet, 
  TrendingUp, 
  LogOut, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft,
  PieChart,
  Check,
  BellOff
} from 'lucide-react-native';
import { useAuth } from '../../lib/auth';
import { useRouter } from 'expo-router';
import { auth as firebaseAuth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { useTransactions } from '../../hooks/useTransactions';
import { useSettings } from '../../hooks/useSettings';
import { useLoans } from '../../hooks/useLoans';
import { formatAmount } from '../../lib/formatters';

const WealthStatItem = ({ label, amount, icon: Icon, color, currency }: any) => (
  <View style={styles.wealthStatItem}>
    <Icon color={color} size={14} style={{ marginBottom: 4 }} />
    <Text style={styles.wealthStatLabel}>{label}</Text>
    <Text style={styles.wealthStatAmount}>{formatAmount(amount, currency, { maximumFractionDigits: 0 })}</Text>
  </View>
);

export default function Dashboard() {
  const { user, loading: authLoading, isGuest } = useAuth();
  const { transactions, loading: txLoading } = useTransactions();
  const { monthlyIncome, currency } = useSettings();
  const { totalMonthlyEMI } = useLoans();
  const { addTransaction, updateTransaction } = useTransactions();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user && !isGuest) {
      router.replace('/login');
    }
  }, [user, authLoading, isGuest]);

  // 1. Calculations
  const totalBalance = transactions.reduce((acc, tx) => {
    return tx.type === 'income' ? acc + tx.amount : acc - tx.amount;
  }, 0);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyTxs = transactions.filter(tx => {
    const date = tx.date?.toDate ? tx.date.toDate() : new Date(tx.date);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });

  const mIncome = monthlyTxs.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
  
  // 2. Identify Recurring Commitments from previous months that are missing this month
  const recurringCommitments = transactions
    .filter(tx => tx.type === 'expense' && tx.isRecurring)
    .reduce((acc: any, tx) => {
      // Key by category + description to identify unique recurring items
      const key = `${tx.category}-${tx.description || ''}`;
      const existing = acc[key];
      const txDate = tx.date?.toDate ? tx.date.toDate() : new Date(tx.date);
      
      if (!existing || txDate > existing.date) {
        acc[key] = { 
          id: tx.id,
          amount: tx.amount, 
          isFixed: tx.isFixed, 
          category: tx.category,
          description: tx.description,
          date: txDate 
        };
      }
      return acc;
    }, {});

  const missingRecurringExpenses = Object.entries(recurringCommitments)
    .filter(([key, data]: any) => {
      // Check if this recurring item is already present in this month's transactions
      const [category, description] = key.split('-');
      return !monthlyTxs.some(t => t.category === category && (t.description === description || (!t.description && !description)));
    })
    .map(([, data]: any) => data);

  const virtualFixedExpenses = missingRecurringExpenses
    .filter((e: any) => e.isFixed)
    .reduce((sum, e: any) => sum + e.amount, 0);

  const virtualVariableExpenses = missingRecurringExpenses
    .filter((e: any) => !e.isFixed)
    .reduce((sum, e: any) => sum + e.amount, 0);

  // 3. Calculate Final Monthly Totals
  const manuallyFixedExpenses = monthlyTxs
    .filter(t => t.type === 'expense' && t.isFixed)
    .reduce((a, b) => a + b.amount, 0);
  
  const variableExpenses = monthlyTxs
    .filter(t => t.type === 'expense' && !t.isFixed)
    .reduce((a, b) => a + b.amount, 0) + virtualVariableExpenses;
    
  const fixedExpenses = totalMonthlyEMI + manuallyFixedExpenses + virtualFixedExpenses;
  const mExpenses = variableExpenses + fixedExpenses;
  const mSavings = Math.max(0, mIncome - mExpenses);
  
  const incomeGoal = parseFloat(monthlyIncome || '0');
  const budgetProgress = incomeGoal > 0 ? Math.min(1, mExpenses / incomeGoal) : 0;

  // 2. Spending Mix Percentages
  const fixedPercent = mExpenses > 0 ? (fixedExpenses / mExpenses) * 100 : 0;
  const variablePercent = mExpenses > 0 ? (variableExpenses / mExpenses) * 100 : 100;

  // Category Distribution
  const categories = monthlyTxs
    .filter(t => t.type === 'expense')
    .reduce((acc: any, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    }, {});

  // Add EMI as a virtual category for the distribution chart
  if (totalMonthlyEMI > 0) {
    categories['EMI'] = (categories['EMI'] || 0) + totalMonthlyEMI;
  }

  const topCategories = Object.entries(categories)
    .sort(([, a]: any, [, b]: any) => b - a)
    .slice(0, 3);

  // 3. Forecast Logic
  const today = new Date();
  const daysElapsed = today.getDate();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysRemaining = Math.max(1, daysInMonth - daysElapsed);
  
  const variableDailyAvg = variableExpenses / daysElapsed;
  const forecastedVariable = variableDailyAvg * daysInMonth;
  const projectedTotal = forecastedVariable + fixedExpenses;
  
  const remainingBudget = Math.max(0, incomeGoal - mExpenses);
  const dailyLimit = remainingBudget / daysRemaining;
  const isOverBudget = projectedTotal > incomeGoal;

  // 4. Actions
  const handleConfirmPayment = async (commitment: any) => {
    try {
      await addTransaction({
        description: commitment.description,
        amount: commitment.amount,
        category: commitment.category,
        type: 'expense',
        date: new Date(),
        isFixed: commitment.isFixed,
        isRecurring: true, // Maintain recurring status for next month
      });
    } catch (error) {
      console.error("Error confirming payment:", error);
    }
  };

  const handleCancelRecurring = async (parentTxId: string) => {
    try {
      await updateTransaction(parentTxId, { isRecurring: false });
    } catch (error) {
      console.error("Error cancelling recurring:", error);
    }
  };

  if (authLoading || (!user && !isGuest)) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={TYPOGRAPHY.body}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Unified Wealth Card (Now Balance Only) */}
        <View style={styles.wealthCard}>
          <View style={styles.wealthHeader}>
            <Text style={styles.wealthLabel}>Total Balance</Text>
            <Text style={styles.wealthAmount}>{formatAmount(totalBalance, currency)}</Text>
          </View>

          {/* Budget Progress Integrated */}
          <View style={styles.wealthBudgetSection}>
            <View style={styles.wealthBudgetHeader}>
              <Text style={styles.wealthBudgetText}>Monthly Budget Progress</Text>
              <Text style={styles.wealthBudgetPercent}>{Math.round(budgetProgress * 100)}%</Text>
            </View>
            <View style={styles.wealthProgressBarBg}>
              <View style={[styles.wealthProgressBarFill, { width: `${budgetProgress * 100}%`, backgroundColor: budgetProgress > 0.9 ? COLORS.error : COLORS.primary }]} />
            </View>
          </View>
        </View>

        {/* Monthly Commitments (Recurring Explorer) */}
        {missingRecurringExpenses.length > 0 && (
          <View style={styles.commitmentsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.cardTitle}>Upcoming Commitments</Text>
              <Text style={styles.commitmentsCount}>{missingRecurringExpenses.length} Pending</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.commitmentsScroll}>
              {missingRecurringExpenses.map((expense: any) => (
                <View key={`${expense.category}-${expense.description}`} style={styles.commitmentCard}>
                  <View style={styles.commitmentInfo}>
                    <Text style={styles.commitmentCategory}>{expense.category}</Text>
                    <Text style={styles.commitmentAmount}>{formatAmount(expense.amount, currency)}</Text>
                  </View>
                  <View style={styles.commitmentActions}>
                    <TouchableOpacity 
                      style={[styles.commitmentBtn, styles.confirmBtn]}
                      onPress={() => handleConfirmPayment(expense)}
                    >
                      <Check color={COLORS.background} size={16} strokeWidth={3} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.commitmentBtn, styles.cancelBtn]}
                      onPress={() => handleCancelRecurring(expense.id)}
                    >
                      <BellOff color={COLORS.textSecondary} size={16} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Separate Summary Stats Grid */}
        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <View style={styles.summaryIconContainer}>
              <ArrowUpRight color={COLORS.success} size={16} />
            </View>
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={[styles.summaryValue, { color: COLORS.success }]}>{formatAmount(mIncome, currency, { maximumFractionDigits: 0 })}</Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryIconContainer}>
              <ArrowDownLeft color={COLORS.error} size={16} />
            </View>
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={[styles.summaryValue, { color: COLORS.error }]}>{formatAmount(mExpenses, currency, { maximumFractionDigits: 0 })}</Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryIconContainer}>
              <TrendingUp color={COLORS.primary} size={16} />
            </View>
            <Text style={styles.summaryLabel}>Savings</Text>
            <Text style={[styles.summaryValue, { color: COLORS.primary }]}>{formatAmount(mSavings, currency, { maximumFractionDigits: 0 })}</Text>
          </View>
        </View>

        {/* Expenditure Forecast Card */}
        <View style={[styles.forecastCard, isOverBudget && styles.forecastWarning]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.cardTitle, isOverBudget && { color: COLORS.error }]}>Monthly Forecast</Text>
            <View style={[styles.statusBadge, { backgroundColor: isOverBudget ? COLORS.error + '15' : COLORS.success + '15' }]}>
              <Text style={[styles.statusBadgeText, { color: isOverBudget ? COLORS.error : COLORS.success }]}>
                {isOverBudget ? 'OVER BUDGET' : 'ON TRACK'}
              </Text>
            </View>
          </View>

          <View style={styles.forecastMain}>
            <View>
              <Text style={styles.forecastLabel}>Projected Spending</Text>
              <Text style={[styles.forecastValue, isOverBudget && { color: COLORS.error }]}>
                {formatAmount(projectedTotal, currency, { maximumFractionDigits: 0 })}
              </Text>
            </View>
            <View style={styles.dailyLimitCard}>
              <Text style={styles.limitLabel}>Target Daily Limit</Text>
              <Text style={styles.limitValue}>{formatAmount(dailyLimit, currency, { maximumFractionDigits: 0 })}</Text>
            </View>
          </View>

          <View style={styles.forecastInfo}>
            <TrendingUp size={14} color={isOverBudget ? COLORS.error : COLORS.success} />
            <Text style={styles.forecastNote}>
              {isOverBudget 
                ? `You're trending ₹${Math.round(projectedTotal - incomeGoal)} over your limit.`
                : `You're on track to save ₹${Math.round(incomeGoal - projectedTotal)} this month.`}
            </Text>
          </View>
        </View>

        {/* Spending Mix Section - Fixed vs Variable */}
        <View style={styles.mixedSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.cardTitle}>Spending Mix</Text>
            <Text style={styles.fixedLabel}>Fixed vs Variable</Text>
          </View>
          <View style={styles.mixBarBg}>
            <View style={[styles.mixBarFixed, { width: `${fixedPercent}%` }]} />
            <View style={[styles.mixBarVariable, { width: `${variablePercent}%` }]} />
          </View>
          <View style={styles.mixLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FF3B30' }]} />
              <View>
                <Text style={styles.legendTitle}>Fixed (EMI)</Text>
                <Text style={styles.legendValue}>{formatAmount(fixedExpenses, currency)}</Text>
              </View>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
              <View>
                <Text style={styles.legendTitle}>Variable</Text>
                <Text style={styles.legendValue}>{formatAmount(variableExpenses, currency)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Bottom Section: Spending Chart (Minimalist Bar) */}
        <View style={styles.chartSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.cardTitle}>Top Categories</Text>
            <PieChart size={20} color={COLORS.textSecondary} />
          </View>
          {topCategories.length > 0 ? (
            topCategories.map(([cat, amt]: any) => (
              <View key={cat} style={styles.categoryRow}>
                <View style={styles.catLabelContainer}>
                  <Text style={styles.catLabel}>{cat}</Text>
                  <Text style={styles.catAmount}>{formatAmount(amt, currency)}</Text>
                </View>
                <View style={styles.catBarBg}>
                  <View style={[styles.catBarFill, { width: `${(amt / mExpenses) * 100}%` }]} />
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No spending data for this month</Text>
          )}
        </View>

        {/* Recent Transactions List */}
        <View style={styles.transactionsSection}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {monthlyTxs.length === 0 ? (
            <View style={styles.emptyState}>
              <Wallet color={COLORS.textSecondary} size={48} strokeWidth={1} />
              <Text style={styles.emptyText}>No transactions this month</Text>
            </View>
          ) : (
            monthlyTxs.slice(0, 5).map((tx) => (
              <View key={tx.id} style={styles.txItem}>
                <View style={[styles.txIcon, { backgroundColor: tx.type === 'income' ? COLORS.success + '10' : COLORS.error + '10' }]}>
                  {tx.type === 'income' ? (
                    <ArrowUpRight color={COLORS.success} size={20} />
                  ) : (
                    <ArrowDownLeft color={COLORS.error} size={20} />
                  )}
                </View>
                <View style={styles.txInfo}>
                  <Text style={styles.txDesc}>{tx.description || tx.category}</Text>
                  <Text style={styles.txDate}>
                    {tx.date?.toDate ? tx.date.toDate().toLocaleDateString() : new Date(tx.date).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={[styles.txAmount, { color: tx.type === 'income' ? COLORS.success : COLORS.text }]}>
                  {formatAmount(tx.type === 'income' ? tx.amount : -tx.amount, currency)}
                </Text>
              </View>
            ))
          )}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  wealthCard: {
    margin: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
  },
  wealthHeader: {
    marginBottom: SPACING.xl,
  },
  wealthLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 4,
    fontWeight: '600',
  },
  wealthAmount: {
    ...TYPOGRAPHY.h1,
    fontSize: 38,
    color: COLORS.text,
    fontWeight: '800',
    letterSpacing: -1,
  },
  wealthBudgetSection: {
    marginBottom: SPACING.lg,
  },
  wealthBudgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  wealthBudgetText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  wealthBudgetPercent: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontWeight: '900',
  },
  wealthProgressBarBg: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
  },
  wealthProgressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  wealthDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  summaryGrid: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: 12,
    marginBottom: SPACING.xl,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  commitmentsSection: {
    marginBottom: SPACING.xl,
  },
  commitmentsCount: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontWeight: '700',
  },
  commitmentsScroll: {
    paddingLeft: SPACING.lg,
    paddingRight: SPACING.lg,
    gap: 12,
  },
  commitmentCard: {
    width: 160,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'space-between',
    minHeight: 120,
  },
  commitmentInfo: {
    marginBottom: 12,
  },
  commitmentCategory: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  commitmentAmount: {
    ...TYPOGRAPHY.body,
    fontSize: 18,
    fontWeight: '800',
  },
  commitmentActions: {
    flexDirection: 'row',
    gap: 8,
  },
  commitmentBtn: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBtn: {
    backgroundColor: COLORS.primary,
    flex: 2,
  },
  cancelBtn: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  summaryValue: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    fontWeight: '800',
  },
  mixedSection: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  mixedCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 4,
  },
  mixedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  mixedTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
  },
  mixedLabel: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  mixedMetrics: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  mixedMetricItem: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
  },
  mixedMetricLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    marginBottom: 4,
    opacity: 0.8,
  },
  mixedMetricValue: {
    ...TYPOGRAPHY.body,
    fontWeight: '800',
    fontSize: 16,
  },
  mixedProgressBar: {
    height: 12,
    backgroundColor: COLORS.border,
    borderRadius: 6,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  mixedProgressPart: {
    height: '100%',
  },
  forecastSection: {
    marginHorizontal: SPACING.lg,
    marginBottom: 40,
  },
  forecastCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 4,
  },
  fixedLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  mixBarBg: {
    height: 12,
    flexDirection: 'row',
    backgroundColor: COLORS.border,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  mixBarFixed: {
    height: '100%',
    backgroundColor: '#FF3B30', // Fixed Red
  },
  mixBarVariable: {
    height: '100%',
    backgroundColor: COLORS.primary, // Variable Blue
  },
  mixLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendTitle: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  legendValue: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  forecastCard: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
    ...SHADOWS.soft,
  },
  forecastWarning: {
    borderColor: COLORS.error + '20',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  forecastMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: SPACING.lg,
    marginTop: SPACING.sm,
  },
  forecastLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 4,
    fontWeight: '600',
  },
  forecastValue: {
    ...TYPOGRAPHY.h1,
    fontSize: 32,
    color: COLORS.primary,
  },
  dailyLimitCard: {
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  limitLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 9,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '700',
    marginBottom: 2,
  },
  limitValue: {
    ...TYPOGRAPHY.body,
    fontSize: 16,
    fontWeight: '800',
  },
  forecastInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  forecastNote: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    color: COLORS.textSecondary,
    flex: 1,
  },
  chartSection: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
  },
  cardTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
    color: COLORS.text,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  categoryRow: {
    marginBottom: SPACING.md,
  },
  catLabelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  catLabel: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  catAmount: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    fontWeight: '600',
  },
  catBarBg: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  catBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  transactionsSection: {
    paddingHorizontal: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
    marginBottom: SPACING.md,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  txIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  txInfo: {
    flex: 1,
  },
  txDesc: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
  },
  txDate: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  txAmount: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    opacity: 0.5,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    bottom: SPACING.xl,
    right: SPACING.lg,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
});
