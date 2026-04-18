import React from 'react';
import { StyleSheet, Text, View, Dimensions, TouchableOpacity } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../constants/Theme';
import { CreditCard, Calendar, TrendingUp } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { formatAmount } from '../lib/formatters';
import { Loan } from '../hooks/useLoans';

interface LoanCardProps {
  loan: Loan;
}

export const LoanCard: React.FC<LoanCardProps> = ({ loan }) => {
  const router = useRouter();
  const progress = (loan.totalAmount - loan.remainingAmount) / loan.totalAmount;
  const progressPercent = Math.round(progress * 100);

  return (
    <TouchableOpacity 
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => router.push({
        pathname: '/loan-details/[id]',
        params: { id: loan.id }
      })}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <View style={[styles.iconContainer, { backgroundColor: COLORS.primary + '15' }]}>
            <CreditCard color={COLORS.primary} size={20} />
          </View>
          <View style={styles.nameContainer}>
            <Text style={styles.name} numberOfLines={1}>{loan.name}</Text>
            <Text style={styles.category}>{loan.category} Loan</Text>
          </View>
        </View>
        <View style={styles.emiContainer}>
          <Text style={styles.emiAmount}>{formatAmount(loan.emiAmount, 'INR')}</Text>
          <Text style={styles.emiLabel}>/ mo</Text>
        </View>
      </View>

      <View style={styles.balanceContainer}>
        <View>
          <Text style={styles.label}>Remaining Balance</Text>
          <Text style={styles.balance}>{formatAmount(loan.remainingAmount, 'INR')}</Text>
        </View>
        <View style={styles.totalBadge}>
          <Text style={styles.totalLabel}>of {formatAmount(loan.totalAmount, 'INR')}</Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressLabelRow}>
          <Text style={styles.progressText}>{progressPercent}% Repaid</Text>
          <Text style={styles.progressText}>{loan.paidMonths} / {loan.tenureMonths} months</Text>
        </View>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Calendar size={14} color={COLORS.textSecondary} style={{ marginRight: 4 }} />
          <Text style={styles.footerText}>Next: {loan.dueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Text>
        </View>
        <View style={styles.footerItem}>
          <TrendingUp size={14} color={COLORS.success} style={{ marginRight: 4 }} />
          <Text style={[styles.footerText, { color: COLORS.success }]}>{loan.interestRate}% Int.</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.lg,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SPACING.md,
  },
  nameContainer: {
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  name: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
    color: COLORS.text,
  },
  category: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  emiContainer: {
    alignItems: 'flex-end',
  },
  emiAmount: {
    ...TYPOGRAPHY.body,
    fontWeight: '800',
    color: COLORS.primary,
  },
  emiLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    fontWeight: '600',
    marginTop: -2,
  },
  balanceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: SPACING.lg,
  },
  label: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
  },
  balance: {
    ...TYPOGRAPHY.h2,
    fontSize: 24,
    color: COLORS.text,
  },
  totalBadge: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  totalLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: SPACING.lg,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    fontSize: 11,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    fontSize: 12,
  },
});
