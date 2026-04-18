import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../../constants/Theme';
import { CreditCard, Plus, Info, ChevronRight, PieChart } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useLoans } from '../../hooks/useLoans';
import { formatAmount } from '../../lib/formatters';
import { LoanCard } from '../../components/LoanCard';
import { SmartInsights } from '../../components/SmartInsights';
import { HealthScoreGauge } from '../../components/HealthScoreGauge';
import { calculateDebtHealthScore } from '../../lib/credit-engine';
import { useSettings } from '../../hooks/useSettings';

export default function EMIScreen() {
  const { 
    activeLoans, 
    totalDebt, 
    totalMonthlyEMI, 
    nextPaymentDate, 
    totalMissedPayments 
  } = useLoans();
  const { monthlyIncome } = useSettings();
  const router = useRouter();

  const health = calculateDebtHealthScore(
    totalMonthlyEMI,
    parseFloat(monthlyIncome || '0'),
    activeLoans.length,
    totalMissedPayments || 0
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Debt Health Score Gauge */}
        <HealthScoreGauge health={health} />
        
        {/* Debt Overview Card - Matching Dashboard Style */}
        <View style={styles.debtCard}>
          <View style={styles.debtHeader}>
            <View>
              <Text style={styles.debtLabel}>Total Outstanding Debt</Text>
              <Text style={styles.debtAmount}>{formatAmount(totalDebt, 'INR')}</Text>
            </View>
            <TouchableOpacity style={styles.infoButton}>
              <Info color="rgba(255,255,255,0.6)" size={20} />
            </TouchableOpacity>
          </View>

          <View style={styles.emiBanner}>
            <View style={styles.emiInfo}>
              <Text style={styles.emiLabel}>Monthly EMI Total</Text>
              <View style={styles.emiRow}>
                <Text style={styles.emiAmount}>{formatAmount(totalMonthlyEMI, 'INR')}</Text>
                <Text style={styles.emiPeriod}> / month</Text>
              </View>
            </View>
            <View style={styles.emiDivider} />
            <View style={styles.dueDateInfo}>
              <Text style={styles.emiLabel}>Next Payment</Text>
              <Text style={styles.dateValue}>
                {nextPaymentDate ? nextPaymentDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        {/* AI Smart Insights */}
        <SmartInsights />

        {/* Action Quick Links */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={styles.actionItem}
            onPress={() => router.push('/add-loan')}
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.success + '15' }]}>
              <Plus color={COLORS.success} size={20} />
            </View>
            <Text style={styles.actionText}>Add Loan</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionItem}
            onPress={() => router.push('/loan-analysis')}
          >
            <View style={[styles.actionIcon, { backgroundColor: COLORS.primary + '15' }]}>
              <PieChart color={COLORS.primary} size={20} />
            </View>
            <Text style={styles.actionText}>Analysis</Text>
          </TouchableOpacity>
        </View>

        {/* Loan List Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Loans</Text>
          <TouchableOpacity 
            style={styles.seeAll}
            onPress={() => router.push('/settled-loans')}
          >
            <Text style={styles.seeAllText}>View History</Text>
            <ChevronRight size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.loanList}>
          {activeLoans.map(loan => (
            <LoanCard key={loan.id} loan={loan} />
          ))}
          {activeLoans.length === 0 && (
            <Text style={styles.emptyText}>No active loans found.</Text>
          )}
        </View>

        {/* Info Tip */}
        <View style={styles.tipCard}>
          <Info color={COLORS.primary} size={18} />
          <Text style={styles.tipText}>
            Timely EMI payments can improve your CIBIL score significantly.
          </Text>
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
  scrollContent: {
    paddingBottom: 120,
  },
  debtCard: {
    margin: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: '#1A1A1A', // Consistent with Dashboard
    borderRadius: 32,
    ...SHADOWS.soft,
  },
  debtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.xl,
  },
  debtLabel: {
    ...TYPOGRAPHY.caption,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    marginBottom: 4,
    fontWeight: '600',
  },
  debtAmount: {
    ...TYPOGRAPHY.h1,
    fontSize: 36,
    color: '#FFF',
    fontWeight: '800',
  },
  infoButton: {
    padding: 4,
  },
  emiBanner: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: SPACING.md,
    alignItems: 'center',
  },
  emiInfo: {
    flex: 1,
  },
  emiLabel: {
    ...TYPOGRAPHY.caption,
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  emiRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  emiAmount: {
    fontSize: 18,
    color: '#FFF',
    fontWeight: '700',
  },
  emiPeriod: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginLeft: 2,
  },
  emiDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginHorizontal: SPACING.md,
  },
  dueDateInfo: {
    flex: 0.8,
  },
  dateValue: {
    fontSize: 18,
    color: COLORS.primary,
    fontWeight: '700',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    gap: SPACING.md,
  },
  actionItem: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  actionText: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
    marginRight: 4,
  },
  loanList: {
    paddingHorizontal: SPACING.lg,
  },
  tipCard: {
    margin: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.primary + '08',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tipText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xl,
    fontStyle: 'italic',
  },
});
