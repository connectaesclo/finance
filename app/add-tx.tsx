import React, { useState, useRef, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  Alert,
  TextInput,
  TouchableOpacity
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/Theme';
import { Button } from '../components/Button';
import { useTransactions } from '../hooks/useTransactions';
import { useSettings } from '../hooks/useSettings';
import { getCurrencySymbol } from '../lib/formatters';
import { useRouter } from 'expo-router';
import { X, Calendar, CheckCircle2 } from 'lucide-react-native';
import { CategoryGrid } from '../components/CategoryGrid';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function AddTransactionScreen() {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Rent'); // Default to Rent as requested
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [date, setDate] = useState(new Date());
  const [isFixed, setIsFixed] = useState(true); // Rent is usually fixed
  const [isRecurring, setIsRecurring] = useState(true); // Rent is usually recurring
  const [notes, setNotes] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const amountRef = useRef<TextInput>(null);
  const { addTransaction } = useTransactions();
  const { currency } = useSettings();
  const router = useRouter();

  useEffect(() => {
    // Auto-focus amount on entry
    const timer = setTimeout(() => {
      amountRef.current?.focus();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      await addTransaction({
        description: notes || category,
        amount: parseFloat(amount),
        category,
        type,
        date,
        isFixed,
        isRecurring,
      });
      
      // Success Feedback & Reset for Bulk Entry
      setShowSuccess(true);
      setAmount('');
      setNotes('');
      
      // Hide success message after 2 seconds
      setTimeout(() => setShowSuccess(false), 2000);
      
      // Keep keyboard open for next entry
      amountRef.current?.focus();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <X color={COLORS.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Transaction</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.doneBtn}>
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Type Toggle */}
        <View style={styles.typeSelector}>
          <TouchableOpacity 
            style={[styles.typeOption, type === 'expense' && styles.typeActive]}
            onPress={() => setType('expense')}
          >
            <Text style={[styles.typeText, type === 'expense' && styles.typeTextActive]}>Expense</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.typeOption, type === 'income' && styles.typeActive]}
            onPress={() => setType('income')}
          >
            <Text style={[styles.typeText, type === 'income' && styles.typeTextActive]}>Income</Text>
          </TouchableOpacity>
        </View>

        {/* Amount Section */}
        <View style={styles.amountSection}>
          <Text style={styles.currencySymbol}>{getCurrencySymbol(currency)}</Text>
          <TextInput
            ref={amountRef}
            style={styles.amountInput}
            placeholder="0.00"
            placeholderTextColor={COLORS.border}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
            selectionColor={COLORS.primary}
          />
        </View>

        {/* Success Indicator */}
        {showSuccess && (
          <View style={styles.successContainer}>
            <CheckCircle2 color={COLORS.success} size={16} />
            <Text style={styles.successText}>Transaction Added</Text>
          </View>
        )}

        {/* Intelligence Settings (Fixed/Recurring) */}
        <View style={styles.settingRow}>
          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Classification</Text>
            <View style={styles.miniSelector}>
              <TouchableOpacity 
                style={[styles.miniOption, !isFixed && styles.miniActive]}
                onPress={() => setIsFixed(false)}
              >
                <Text style={[styles.miniText, !isFixed && styles.miniTextActive]}>Variable</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.miniOption, isFixed && styles.miniActive]}
                onPress={() => setIsFixed(true)}
              >
                <Text style={[styles.miniText, isFixed && styles.miniTextActive]}>Fixed</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>Frequency</Text>
            <View style={styles.miniSelector}>
              <TouchableOpacity 
                style={[styles.miniOption, !isRecurring && styles.miniActive]}
                onPress={() => setIsRecurring(false)}
              >
                <Text style={[styles.miniText, !isRecurring && styles.miniTextActive]}>One-time</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.miniOption, isRecurring && styles.miniActive]}
                onPress={() => setIsRecurring(true)}
              >
                <Text style={[styles.miniText, isRecurring && styles.miniTextActive]}>Recurring</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Category Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Category</Text>
          <CategoryGrid 
            selectedCategory={category} 
            onSelect={setCategory} 
          />
        </View>

        {/* Date & Notes Row */}
        <View style={styles.row}>
          <TouchableOpacity 
            style={styles.datePickerBtn}
            onPress={() => setShowDatePicker(true)}
          >
            <Calendar size={20} color={COLORS.primary} />
            <Text style={styles.dateText}>{date.toLocaleDateString()}</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.notesInput}
          placeholder="Add notes..."
          placeholderTextColor={COLORS.textSecondary}
          value={notes}
          onChangeText={setNotes}
          multiline
        />
      </ScrollView>

      {/* Sticky Footer */}
      <View style={styles.footer}>
        <Button 
          title="Add Transaction" 
          onPress={handleSave}
          loading={loading}
          style={styles.saveButton}
        />
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  closeBtn: {
    width: 44,
  },
  doneBtn: {
    width: 60,
    alignItems: 'flex-end',
  },
  doneText: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
    color: COLORS.primary,
  },
  headerTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
  },
  content: {
    padding: SPACING.lg,
  },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 4,
    marginBottom: SPACING.xxl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typeOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  typeActive: {
    backgroundColor: COLORS.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  typeText: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  typeTextActive: {
    color: COLORS.primary,
  },
  amountSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  currencySymbol: {
    ...TYPOGRAPHY.h1,
    fontSize: 48,
    color: COLORS.textSecondary,
    marginRight: 4,
  },
  amountInput: {
    ...TYPOGRAPHY.h1,
    fontSize: 64,
    color: COLORS.primary,
    fontWeight: '800',
    textAlign: 'left',
  },
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: SPACING.lg,
  },
  successText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
    fontWeight: '700',
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  settingRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  settingItem: {
    flex: 1,
  },
  settingLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  miniSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  miniOption: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  miniActive: {
    backgroundColor: COLORS.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  miniText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  miniTextActive: {
    color: COLORS.primary,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  datePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dateText: {
    ...TYPOGRAPHY.body,
    fontWeight: '600',
  },
  notesInput: {
    ...TYPOGRAPHY.body,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    minHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
    textAlignVertical: 'top',
  },
  saveButton: {
    width: '100%',
    height: 56,
  },
  footer: {
    padding: SPACING.lg,
    paddingBottom: Platform.OS === 'ios' ? 34 : SPACING.lg, // Safe area for iOS
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
