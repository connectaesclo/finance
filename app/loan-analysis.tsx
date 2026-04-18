import React, { useMemo } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity,
  Dimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../constants/Theme';
import { ChevronLeft, TrendingUp, AlertTriangle, CheckCircle2, Calendar, Target, ShoppingBag, Home, Car, Briefcase } from 'lucide-react-native';
import { useLoans } from '../hooks/useLoans';
import { useSettings } from '../hooks/useSettings';
import { formatAmount } from '../lib/formatters';
import { DonutChart } from '../components/Charts';
import { HealthScoreGauge } from '../components/HealthScoreGauge';
import { calculateDebtHealthScore } from '../lib/credit-engine';
import { generate6MonthForecast } from '../lib/forecast-engine';
import { useTransactions } from '../hooks/useTransactions';

export default function LoanAnalysisScreen() {
  const router = useRouter();
  const { loans, totalMonthlyEMI, totalDebt, totalMissedPayments } = useLoans();
  const { monthlyIncome, currency } = useSettings();
  const { transactions } = useTransactions();

  const health = calculateDebtHealthScore(
    totalMonthlyEMI,
    parseFloat(monthlyIncome || '0'),
    loans.length,
    totalMissedPayments || 0
  );

  const income = parseFloat(monthlyIncome || '0');
  const dtiRatio = income > 0 ? (totalMonthlyEMI / income) * 100 : 0;

  // 6-Month Forecast Data
  const forecastData = useMemo(() => {
    return generate6MonthForecast(transactions, loans, income);
  }, [transactions, loans, income]);

  // 2. Debt Distribution for Chart
  const distribution = useMemo(() => {
    const counts: Record<string, number> = {};
    const categoryColors: Record<string, string> = {
      Home: COLORS.primary,
      Car: '#FF9500',
      Personal: COLORS.error,
      Education: '#AF52DE',
      Business: '#5856D6',
    };

    loans.forEach(loan => {
      counts[loan.category] = (counts[loan.category] || 0) + loan.remainingAmount;
    });

    return Object.entries(counts).map(([cat, amt]) => ({
      id: cat,
      amount: amt,
      color: categoryColors[cat] || COLORS.textSecondary
    })).sort((a, b) => b.amount - a.amount);
  }, [loans]);

  // 3. Projected Debt Free Date
  const debtFreeDate = useMemo(() => {
    if (loans.length === 0) return null;
    const endDates = loans.map(loan => {
      const remainingMonths = loan.tenureMonths - loan.paidMonths;
      const date = new Date(loan.dueDate);
      date.setMonth(date.getMonth() + remainingMonths);
      return date;
    });
    return new Date(Math.max(...endDates.map(d => d.getTime())));
  }, [loans]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft color={COLORS.text} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Debt Analysis</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Comprehensive Health Score Gauge */}
        <View style={{ marginBottom: SPACING.xl }}>
          <HealthScoreGauge health={health} />
        </View>

        {/* Distribution Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Portfolio Distribution</Text>
          <View style={styles.distributionCard}>
            <DonutChart data={distribution} size={180} currency={currency} />
            <View style={styles.legendGrid}>
              {distribution.map(item => (
                <View key={item.id} style={styles.legendItem}>
                  <View style={[styles.dot, { backgroundColor: item.color }]} />
                  <Text style={styles.legendLabel}>{item.id}</Text>
                  <Text style={styles.legendValue}>{((item.amount / totalDebt) * 100).toFixed(0)}%</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* 6-Month Strategic Outlook */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6-Month Strategic Outlook</Text>
          <View style={styles.forecastCard}>
            <View style={styles.forecastChart}>
              {forecastData.map((month, idx) => (
                <View key={idx} style={styles.forecastCol}>
                  <View style={styles.barStack}>
                    <View style={[styles.barVariable, { height: `${(month.variableCosts / (income || 1)) * 100}%` }]} />
                    <View style={[styles.barFixed, { height: `${(month.fixedCosts / (income || 1)) * 100}%` }]} />
                  </View>
                  <Text style={styles.monthLabel}>{month.monthName}</Text>
                  {month.loanPayoffs.length > 0 && (
                    <View style={styles.payoffIndicator}>
                      <CheckCircle2 size={10} color={COLORS.success} />
                    </View>
                  )}
                </View>
              ))}
            </View>

            <View style={styles.forecastMetrics}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Expected Savings</Text>
                <Text style={[styles.metricValue, { color: COLORS.success }]}>
                  {formatAmount(forecastData[5].cumulativeSavings, currency)}
                </Text>
                <Text style={styles.metricNote}>in 6 months</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Fixed Cost Reduction</Text>
                <Text style={styles.metricValue}>
                  {Math.round(((forecastData[0].fixedCosts - forecastData[5].fixedCosts) / (forecastData[0].fixedCosts || 1)) * 100)}%
                </Text>
                <Text style={styles.metricNote}>trend</Text>
              </View>
            </View>

            {forecastData.some(m => m.loanPayoffs.length > 0) && (
              <View style={styles.payoffAlert}>
                <TrendingUp size={16} color={COLORS.success} />
                <Text style={styles.payoffText}>
                  Expenses will drop in {forecastData.find(m => m.loanPayoffs.length > 0)?.monthName} due to {forecastData.find(m => m.loanPayoffs.length > 0)?.loanPayoffs[0]} completion.
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Roadmap Quick Insights */}
        <View style={styles.insightGrid}>
          <View style={styles.insightCard}>
            <Calendar color={COLORS.primary} size={24} />
            <Text style={styles.insightLabel}>Debt-Free Date</Text>
            <Text style={styles.insightValue}>
              {debtFreeDate?.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
            </Text>
          </View>
          <View style={styles.insightCard}>
            <Target color={COLORS.success} size={24} />
            <Text style={styles.insightLabel}>Upcoming Closure</Text>
            <Text style={styles.insightValue}>Personal Loan</Text>
            <Text style={styles.insightNote}>in 16 months</Text>
          </View>
        </View>

        {/* Strategy Recommendations */}
        <View style={styles.strategySection}>
          <Text style={styles.sectionTitle}>Smart Strategies</Text>
          <View style={styles.strategyCard}>
            <Briefcase color={COLORS.primary} size={24} />
            <View style={styles.strategyContent}>
              <Text style={styles.strategyTitle}>Avalanche Strategy</Text>
              <Text style={styles.strategyNote}>Focus on "SC Personal Loan" next. It has your highest interest rate (12%). Saving this first will reduce total interest cost by ₹24,500.</Text>
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: 4,
    marginLeft: -4,
  },
  headerTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: 40,
  },
  healthCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.xl,
    borderRadius: 24,
    borderLeftWidth: 6,
    marginBottom: SPACING.xl,
    ...SHADOWS.soft,
  },
  healthInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  healthLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  healthValue: {
    ...TYPOGRAPHY.h1,
    fontSize: 36,
    marginTop: 4,
  },
  healthStatusLabel: {
    marginBottom: SPACING.md,
  },
  statusText: {
    fontWeight: '900',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  healthDesc: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl,
    lineHeight: 20,
  },
  dtiBarBg: {
    height: 12,
    backgroundColor: COLORS.border,
    borderRadius: 6,
    marginBottom: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  dtiBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  dtiMarker: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  dtiScale: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  scaleText: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
    marginBottom: SPACING.md,
  },
  distributionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  legendGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '45%',
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    ...TYPOGRAPHY.body,
    fontSize: 13,
    flex: 1,
  },
  legendValue: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  forecastCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  forecastChart: {
    flexDirection: 'row',
    height: 120,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 4,
    marginBottom: SPACING.lg,
  },
  forecastCol: {
    width: 38,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barStack: {
    width: 14,
    height: '100%',
    backgroundColor: COLORS.border,
    borderRadius: 7,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFixed: {
    width: '100%',
    backgroundColor: COLORS.error, // Fixed cost in red
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  barVariable: {
    width: '100%',
    backgroundColor: COLORS.primary, // Variable cost in blue
  },
  monthLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 9,
    marginTop: 8,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  payoffIndicator: {
    position: 'absolute',
    top: -15,
  },
  forecastMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: SPACING.lg,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  metricValue: {
    ...TYPOGRAPHY.body,
    fontSize: 18,
    fontWeight: '900',
  },
  metricNote: {
    ...TYPOGRAPHY.caption,
    fontSize: 9,
    color: COLORS.textSecondary,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  metricDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },
  payoffAlert: {
    flexDirection: 'row',
    backgroundColor: COLORS.success + '10',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    gap: 10,
  },
  payoffText: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: COLORS.text,
    flex: 1,
  },
  insightGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  insightCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  insightLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    marginTop: 8,
    color: COLORS.textSecondary,
  },
  insightValue: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
    fontSize: 16,
    marginTop: 4,
  },
  insightNote: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 10,
  },
  strategySection: {
    marginBottom: SPACING.xl,
  },
  strategyCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary + '08',
    padding: SPACING.lg,
    borderRadius: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
  },
  strategyContent: {
    flex: 1,
  },
  strategyTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 4,
  },
  strategyNote: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
    color: COLORS.text,
  },
});
