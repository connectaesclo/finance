import React, { useMemo } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity,
  Dimensions,
  TextInput
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../../constants/Theme';
import { ChevronLeft, Info, PieChart as PieIcon, List, TrendingUp } from 'lucide-react-native';
import { useLoans, Loan } from '../../hooks/useLoans';
import { formatAmount } from '../../lib/formatters';
import { DonutChart } from '../../components/Charts';

// Amortization Schedule Logic
interface AmortizationRow {
  month: number;
  date: Date;
  emi: number;
  principal: number;
  interest: number;
  remainingBalance: number;
}

const calculateAmortization = (loan: Loan): AmortizationRow[] => {
  const schedule: AmortizationRow[] = [];
  const monthlyRate = (loan.interestRate / 12) / 100;
  let balance = loan.totalAmount;
  
  for (let i = 1; i <= loan.tenureMonths; i++) {
    const interest = balance * monthlyRate;
    const principal = loan.emiAmount - interest;
    balance -= principal;
    
    // Calculate date for this installment
    const dueDate = new Date(loan.dueDate);
    dueDate.setMonth(dueDate.getMonth() + (i - 1));

    schedule.push({
      month: i,
      date: dueDate,
      emi: loan.emiAmount,
      principal: principal,
      interest: interest,
      remainingBalance: Math.max(0, balance),
    });
  }
  
  return schedule;
};

export default function LoanDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { loans, deleteLoan } = useLoans();

  const loan = useMemo(() => loans.find(l => l.id === id), [loans, id]);

  const schedule = useMemo(() => {
    if (!loan) return [];
    // Ensure dueDate is a Date object for the calculation
    const loanWithDate = {
      ...loan,
      dueDate: loan.dueDate?.toDate ? loan.dueDate.toDate() : new Date(loan.dueDate)
    };
    return calculateAmortization(loanWithDate as any);
  }, [loan]);

  const totalInterest = useMemo(() => {
    if (!loan) return 0;
    return (loan.emiAmount * loan.tenureMonths) - loan.totalAmount;
  }, [loan]);

  const handleDelete = async () => {
    if (!loan) return;
    try {
      await deleteLoan(loan.id);
      router.back();
    } catch (error) {
      console.error("Failed to delete loan:", error);
    }
  };

  // Prepayment Simulator Logic
  const [extraPayment, setExtraPayment] = React.useState('');
  const simulation = useMemo(() => {
    if (!loan || !extraPayment || parseFloat(extraPayment) <= 0) return null;
    
    // Use the correctly parsed Date for calculation
    const P = loan.remainingAmount - parseFloat(extraPayment);
    if (P <= 0) return { monthsSaved: loan.tenureMonths - loan.paidMonths, savings: totalInterest };

    const r = (loan.interestRate / 12) / 100;
    const EMI = loan.emiAmount;

    // Tenure reduction formula: n = log(EMI / (EMI - P*r)) / log(1 + r)
    const nNew = Math.log(EMI / (EMI - P * r)) / Math.log(1 + r);
    const monthsSaved = Math.max(0, (loan.tenureMonths - loan.paidMonths) - nNew);
    
    // Interest calculated based on new tenure (EMI * nNew)
    const originalFutureInterest = (loan.emiAmount * (loan.tenureMonths - loan.paidMonths)) - loan.remainingAmount;
    const newFutureInterest = (loan.emiAmount * nNew) - P;
    const savings = Math.max(0, originalFutureInterest - newFutureInterest);

    return {
      monthsSaved: Math.round(monthsSaved),
      savings: savings,
    };
  }, [loan, extraPayment, totalInterest]);

  if (!loan) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft color={COLORS.text} size={28} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Not Found</Text>
          <View style={{ width: 28 }} />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={TYPOGRAPHY.body}>Loan not found or already deleted.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const chartData = [
    { id: 'Principal', amount: loan.totalAmount, color: COLORS.primary },
    { id: 'Interest', amount: totalInterest, color: COLORS.error },
  ];

  const loanDueDate = loan.dueDate?.toDate ? loan.dueDate.toDate() : new Date(loan.dueDate);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft color={COLORS.text} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Loan Details</Text>
        <TouchableOpacity onPress={handleDelete}>
          <Text style={{ color: COLORS.error, fontWeight: '700' }}>Delete</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Summary Card with Chart */}
        <View style={styles.card}>
          <View style={styles.loanInfo}>
            <Text style={styles.loanName}>{loan.name}</Text>
            <Text style={styles.loanCategory}>{loan.category} Loan</Text>
          </View>
          
          <View style={styles.chartWrapper}>
            <DonutChart data={chartData} size={160} currency="INR" />
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: COLORS.primary }]} />
                <Text style={styles.legendText}>Principal</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.dot, { backgroundColor: COLORS.error }]} />
                <Text style={styles.legendText}>Interest</Text>
              </View>
            </View>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Monthly EMI</Text>
              <Text style={styles.statValue}>{formatAmount(loan.emiAmount, 'INR')}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Interest Rate</Text>
              <Text style={[styles.statValue, { color: COLORS.success }]}>{loan.interestRate}%</Text>
            </View>
          </View>
        </View>

        {/* Prepayment Simulator Section */}
        <View style={styles.simulatorSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <TrendingUp size={20} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Prepayment Simulator</Text>
            </View>
          </View>
          
          <View style={styles.simulatorCard}>
            <Text style={styles.simulatorLabel}>Extra Payment Amount</Text>
            <View style={styles.inputRow}>
              <Text style={styles.currencyPrefix}>₹</Text>
              <TextInput
                style={styles.simulatorInput}
                placeholder="0.00"
                keyboardType="numeric"
                value={extraPayment}
                onChangeText={setExtraPayment}
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>

            {simulation && (
              <View style={styles.simulationResults}>
                <View style={styles.resultItem}>
                  <Text style={styles.resultLabel}>Months Saved</Text>
                  <Text style={[styles.resultValue, { color: COLORS.success }]}>
                    {simulation.monthsSaved} <Text style={styles.resultUnit}>Months</Text>
                  </Text>
                </View>
                <View style={styles.resultDivider} />
                <View style={styles.resultItem}>
                  <Text style={styles.resultLabel}>Interest Saved</Text>
                  <Text style={[styles.resultValue, { color: COLORS.success }]}>
                    {formatAmount(simulation.savings, 'INR', { maximumFractionDigits: 0 })}
                  </Text>
                </View>
              </View>
            )}

            {!simulation && (
              <View style={styles.placeholderRow}>
                <Info size={14} color={COLORS.textSecondary} />
                <Text style={styles.placeholderText}>Enter an amount to see potential savings</Text>
              </View>
            )}
          </View>
        </View>

        {/* Schedule Header */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <List size={20} color={COLORS.text} />
            <Text style={styles.sectionTitle}>Payment Schedule</Text>
          </View>
          <Text style={styles.tenureInfo}>{loan.tenureMonths} Months</Text>
        </View>

        {/* Amortization List */}
        <View style={styles.scheduleList}>
          {schedule.map((row) => {
            const isPaid = row.month <= loan.paidMonths;
            return (
              <View key={row.month} style={[styles.scheduleRow, isPaid && styles.paidRow]}>
                <View style={styles.monthBadge}>
                  <Text style={[styles.monthText, isPaid && styles.paidText]}>{row.month}</Text>
                </View>
                <View style={styles.rowMain}>
                  <View style={styles.rowTop}>
                    <Text style={[styles.rowDate, isPaid && styles.paidText]}>
                      {row.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </Text>
                    <Text style={[styles.rowAmount, isPaid && styles.paidText]}>
                      {formatAmount(row.emi, 'INR')}
                    </Text>
                  </View>
                  <View style={styles.rowDetails}>
                    <Text style={styles.detailText}>P: {formatAmount(row.principal, 'INR', { maximumFractionDigits: 0 })}</Text>
                    <Text style={styles.detailText}>I: {formatAmount(row.interest, 'INR', { maximumFractionDigits: 0 })}</Text>
                    <Text style={[styles.detailText, { fontWeight: '600' }]}>
                      Bal: {formatAmount(row.remainingBalance, 'INR', { maximumFractionDigits: 0 })}
                    </Text>
                  </View>
                </View>
                {isPaid && (
                  <View style={styles.paidBadge}>
                    <Text style={styles.paidBadgeText}>PAID</Text>
                  </View>
                )}
              </View>
            );
          })}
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: SPACING.xl,
    marginBottom: SPACING.xl,
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  loanInfo: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  loanName: {
    ...TYPOGRAPHY.h2,
    fontSize: 24,
  },
  loanCategory: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  chartWrapper: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  legend: {
    flexDirection: 'row',
    gap: SPACING.xl,
    marginTop: -10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.lg,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    ...TYPOGRAPHY.body,
    fontWeight: '800',
    fontSize: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
  },
  tenureInfo: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.primary,
  },
  scheduleList: {
    gap: 8,
  },
  scheduleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  paidRow: {
    opacity: 0.6,
    backgroundColor: COLORS.background,
  },
  monthBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  monthText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  rowMain: {
    flex: 1,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  rowDate: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    fontWeight: '700',
  },
  rowAmount: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    fontWeight: '800',
  },
  rowDetails: {
    flexDirection: 'row',
    gap: 12,
  },
  detailText: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  paidText: {
    color: COLORS.textSecondary,
  },
  paidBadge: {
    backgroundColor: COLORS.success + '15',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  paidBadgeText: {
    fontSize: 8,
    fontWeight: '900',
    color: COLORS.success,
  },
  simulatorSection: {
    marginBottom: SPACING.xl,
  },
  simulatorCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  simulatorLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 8,
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: SPACING.lg,
  },
  currencyPrefix: {
    ...TYPOGRAPHY.body,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginRight: 8,
  },
  simulatorInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  simulationResults: {
    flexDirection: 'row',
    backgroundColor: COLORS.success + '08',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  resultItem: {
    flex: 1,
    alignItems: 'center',
  },
  resultDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.success + '20',
  },
  resultLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  resultValue: {
    ...TYPOGRAPHY.body,
    fontSize: 16,
    fontWeight: '800',
  },
  resultUnit: {
    fontSize: 10,
    fontWeight: '600',
  },
  placeholderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
  },
  placeholderText: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});
