import React, { useState, useMemo } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity,
  Dimensions
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/Theme';
import { useTransactions } from '../../hooks/useTransactions';
import { useSettings } from '../../hooks/useSettings';
import { useLoans } from '../../hooks/useLoans';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  AlertCircle,
  ChevronRight,
  PieChart as PieIcon,
  TrendingUp as TrendIcon
} from 'lucide-react-native';
import { getAggregatedData, ReportPeriod } from '../../lib/analytics';
import { LineChart, DonutChart } from '../../components/Charts';
import { formatAmount } from '../../lib/formatters';

export default function ReportsScreen() {
  const { transactions } = useTransactions();
  const { monthlyIncome, currency } = useSettings();
  const { totalMonthlyEMI } = useLoans();
  const [period, setPeriod] = useState<ReportPeriod>('Monthly');

  // Logic: Aggregate data based on period
  const data = useMemo(() => {
    return getAggregatedData(transactions as any, period, monthlyIncome || '0', totalMonthlyEMI);
  }, [transactions, period, monthlyIncome, totalMonthlyEMI]);

  const renderInsightIcon = (iconName: string, type: string) => {
    const color = type === 'positive' ? COLORS.success : (type === 'negative' ? COLORS.error : COLORS.primary);
    switch (iconName) {
      case 'trending-up': return <TrendingUp color={color} size={20} />;
      case 'trending-down': return <TrendingDown color={color} size={20} />;
      case 'target': return <Target color={color} size={20} />;
      default: return <AlertCircle color={color} size={20} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Period Selector */}
        <View style={styles.periodSelector}>
          {(['Weekly', 'Monthly', 'Yearly'] as ReportPeriod[]).map((p) => (
            <TouchableOpacity 
              key={p} 
              style={[styles.periodOption, period === p && styles.periodActive]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Section 1: At a Glance */}
        <View style={styles.summarySection}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Total Expenses</Text>
            <Text style={styles.summaryValue}>{formatAmount(data.totalSpent, currency, { maximumFractionDigits: 0 })}</Text>
          </View>
          <View style={[styles.summaryItem, styles.summaryBorder]}>
            <Text style={styles.summaryLabel}>Daily Average</Text>
            <Text style={styles.summaryValue}>
              {formatAmount(data.totalSpent / (period === 'Weekly' ? 7 : (period === 'Monthly' ? 30 : 365)), currency, { maximumFractionDigits: 0 })}
            </Text>
          </View>
        </View>

        {/* Section 1.5: Spending Mix */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <TrendingUp size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Spending Mix (Fixed vs Variable)</Text>
          </View>
          <View style={styles.mixBarBg}>
            <View style={[styles.mixBarFixed, { width: `${(data.fixedSpent / (data.totalSpent || 1)) * 100}%` }]} />
            <View style={[styles.mixBarVariable, { width: `${(data.variableSpent / (data.totalSpent || 1)) * 100}%` }]} />
          </View>
          <View style={styles.mixLabels}>
            <View style={styles.mixLabelItem}>
              <View style={[styles.dot, { backgroundColor: '#FF3B30' }]} />
              <View>
                <Text style={styles.mixLabelTitle}>Fixed (Inc. EMI)</Text>
                <Text style={styles.mixLabelValue}>{formatAmount(data.fixedSpent, currency)}</Text>
              </View>
            </View>
            <View style={styles.mixLabelItem}>
              <View style={[styles.dot, { backgroundColor: COLORS.primary }]} />
              <View>
                <Text style={styles.mixLabelTitle}>Variable</Text>
                <Text style={styles.mixLabelValue}>{formatAmount(data.variableSpent, currency)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Section 2: Spending Over Time (Line Chart) */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <TrendIcon size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Spending Over Time</Text>
          </View>
          <LineChart data={data.timeSeriesData} />
        </View>

        {/* Section 3: Category Breakdown (Donut Chart) */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <PieIcon size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Category Breakdown</Text>
          </View>
          <DonutChart data={data.categoryBreakdown} currency={currency} />
          
          <View style={styles.legendGrid}>
            {data.categoryBreakdown.map((item) => (
              <View key={item.id} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.legendLabel} numberOfLines={1}>{item.id}</Text>
                  <Text style={styles.legendValue}>
                    {formatAmount(item.amount, currency, { maximumFractionDigits: 0 })} ({((item.amount / (data.totalSpent || 1)) * 100).toFixed(0)}%)
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Section 4: Smart Insights */}
        <View style={styles.insightsSection}>
          <Text style={styles.sectionTitle}>Smart Insights</Text>
          {data.insights.length > 0 ? (
            data.insights.map((insight, index) => (
              <View key={index} style={styles.insightCard}>
                <View style={[
                  styles.insightIcon, 
                  { backgroundColor: (insight.type === 'positive' ? COLORS.success : (insight.type === 'negative' ? COLORS.error : COLORS.primary)) + '10' }
                ]}>
                  {renderInsightIcon(insight.icon, insight.type)}
                </View>
                <View style={styles.insightContent}>
                  <Text style={styles.insightTitle}>{insight.title}</Text>
                  <Text style={styles.insightDesc}>{insight.description}</Text>
                </View>
                <ChevronRight size={16} color={COLORS.border} />
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>Add more transactions to unlock insights.</Text>
          )}
        </View>

        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 4,
    borderRadius: 14,
    marginBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  periodOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  periodActive: {
    backgroundColor: COLORS.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  periodText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  periodTextActive: {
    color: COLORS.primary,
  },
  summarySection: {
    flexDirection: 'row',
    marginBottom: SPACING.xl,
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryBorder: {
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border,
  },
  summaryLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  summaryValue: {
    ...TYPOGRAPHY.h2,
    fontSize: 24,
    fontWeight: '800',
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 24,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.lg,
  },
  cardTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
    color: COLORS.text,
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '45%',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    flex: 1,
  },
  legendValue: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.text,
  },
  mixBarBg: {
    height: 10,
    flexDirection: 'row',
    backgroundColor: COLORS.border,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
  },
  mixBarFixed: {
    height: '100%',
    backgroundColor: '#FF3B30',
  },
  mixBarVariable: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  mixLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mixLabelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mixLabelTitle: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  mixLabelValue: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    fontWeight: '800',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  insightsSection: {
    marginTop: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
    marginBottom: SPACING.lg,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 20,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  insightIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
  },
  insightDesc: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 20,
  },
  spacer: {
    height: 100,
  },
});
