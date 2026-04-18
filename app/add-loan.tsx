import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../constants/Theme';
import { ChevronLeft, Info, Calendar as CalendarIcon, Calculator } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { formatAmount } from '../lib/formatters';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useLoans } from '../hooks/useLoans';

export default function AddLoanScreen() {
  const router = useRouter();
  const { addLoan } = useLoans();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [emi, setEmi] = useState(0);
  const [totalPayable, setTotalPayable] = useState(0);

  useEffect(() => {
    const P = parseFloat(amount);
    const annualRate = parseFloat(rate);
    const N = parseInt(tenure);

    if (P > 0 && annualRate > 0 && N > 0) {
      const R = (annualRate / 12) / 100;
      const emiValue = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
      setEmi(emiValue);
      setTotalPayable(emiValue * N);
    } else {
      setEmi(0);
      setTotalPayable(0);
    }
  }, [amount, rate, tenure]);

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleSave = async () => {
    if (!name || !amount || !rate || !tenure) return;
    
    try {
      await addLoan({
        name,
        category: 'Personal', // Default, could add a selector in UI later
        totalAmount: parseFloat(amount),
        remainingAmount: parseFloat(amount),
        emiAmount: emi,
        dueDate: date,
        interestRate: parseFloat(rate),
        tenureMonths: parseInt(tenure),
        paidMonths: 0,
        missedPayments: 0,
      });
      router.back();
    } catch (error) {
      console.error("Failed to save loan:", error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ChevronLeft color={COLORS.text} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Loan</Text>
        <View style={{ width: 28 }} />
      </View>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.scrollContent}
        >
          {/* Result Card (Calculated EMI) */}
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Calculator color={COLORS.primary} size={20} />
              <Text style={styles.resultTitle}>Estimated Payment</Text>
            </View>
            <View style={styles.emiHighlight}>
              <Text style={styles.emiValue}>{formatAmount(emi, 'INR')}</Text>
              <Text style={styles.emiSuffix}>per month</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.payableRow}>
              <Text style={styles.payableLabel}>Total Payable</Text>
              <Text style={styles.payableValue}>{formatAmount(totalPayable, 'INR')}</Text>
            </View>
            <View style={styles.payableRow}>
              <Text style={styles.payableLabel}>Total Interest</Text>
              <Text style={[styles.payableValue, { color: COLORS.error }]}>
                {formatAmount(totalPayable - parseFloat(amount || '0'), 'INR')}
              </Text>
            </View>
          </View>

          {/* Form Fields */}
          <View style={styles.form}>
            <Input 
              label="Loan Name"
              placeholder="e.g. Home Loan, Car Loan"
              value={name}
              onChangeText={setName}
            />
            
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: SPACING.md }}>
                <Input 
                  label="Total Amount"
                  placeholder="₹ 0.00"
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                />
              </View>
              <View style={{ flex: 0.8 }}>
                <Input 
                  label="Interest Rate (%)"
                  placeholder="8.5"
                  keyboardType="numeric"
                  value={rate}
                  onChangeText={setRate}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: SPACING.md }}>
                <Input 
                  label="Tenure (Months)"
                  placeholder="240"
                  keyboardType="numeric"
                  value={tenure}
                  onChangeText={setTenure}
                />
              </View>
              <View style={{ flex: 1 }}>
                <TouchableOpacity 
                  style={styles.datePickerTrigger}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.dateLabel}>Start Date</Text>
                  <View style={styles.dateContent}>
                    <CalendarIcon size={18} color={COLORS.primary} />
                    <Text style={styles.dateText}>
                      {date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={onDateChange}
            />
          )}

          <View style={styles.tipCard}>
            <Info size={16} color={COLORS.textSecondary} />
            <Text style={styles.tipText}>
              Calculation is based on the Reducing Balance Method. Actual amounts may vary by lender.
            </Text>
          </View>

          <Button 
            title="Create Loan Record"
            onPress={handleSave}
            disabled={!name || !amount || !rate || !tenure}
            style={styles.saveButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
  },
  resultCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.xl,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
    ...SHADOWS.soft,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.lg,
  },
  resultTitle: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  emiHighlight: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  emiValue: {
    ...TYPOGRAPHY.h1,
    fontSize: 44,
    color: COLORS.primary,
  },
  emiSuffix: {
    ...TYPOGRAPHY.caption,
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: -4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.lg,
    borderStyle: 'dashed',
  },
  payableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  payableLabel: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  payableValue: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
    fontSize: 14,
  },
  form: {
    marginBottom: SPACING.xl,
  },
  row: {
    flexDirection: 'row',
  },
  datePickerTrigger: {
    marginBottom: SPACING.md,
  },
  dateLabel: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    marginBottom: SPACING.xs,
    color: COLORS.text,
  },
  dateContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    minHeight: 52,
  },
  dateText: {
    ...TYPOGRAPHY.body,
    fontSize: 15,
  },
  tipCard: {
    flexDirection: 'row',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    gap: 12,
    marginBottom: SPACING.xxl,
  },
  tipText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  saveButton: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
});
