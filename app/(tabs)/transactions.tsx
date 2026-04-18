import React, { useState, useMemo } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  ScrollView, 
  TextInput, 
  TouchableOpacity,
  Dimensions,
  Platform
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/Theme';
import { useTransactions } from '../../hooks/useTransactions';
import { useSettings } from '../../hooks/useSettings';
import { formatAmount } from '../../lib/formatters';
import { 
  Search, 
  Filter, 
  Calendar, 
  ChevronRight,
  TrendingDown,
  TrendingUp,
  X,
  Layers
} from 'lucide-react-native';
import { getCategoryIcon, CATEGORIES } from '../../constants/Categories';
import DateTimePicker from '@react-native-community/datetimepicker';

const { width } = Dimensions.get('window');

type DatePreset = 'All' | 'Today' | 'This Week' | 'This Month' | 'Custom';

export default function TransactionsScreen() {
  const { transactions } = useTransactions();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [datePreset, setDatePreset] = useState<DatePreset>('All');
  const { currency } = useSettings();
  
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState<'start' | 'end' | null>(null);

  // 1. Filtering Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      // Search filter
      const matchesSearch = 
        tx.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.category?.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Category filter
      const matchesCategory = selectedCategory === 'All' || tx.category === selectedCategory;
      
      // Date filter
      const txDate = tx.date?.toDate ? tx.date.toDate() : new Date(tx.date);
      let matchesDate = true;

      const now = new Date();
      if (datePreset === 'Today') {
        matchesDate = txDate.toDateString() === now.toDateString();
      } else if (datePreset === 'This Week') {
        const weekAgo = new Date();
        weekAgo.setDate(now.getDate() - 7);
        matchesDate = txDate >= weekAgo;
      } else if (datePreset === 'This Month') {
        matchesDate = 
          txDate.getMonth() === now.getMonth() && 
          txDate.getFullYear() === now.getFullYear();
      } else if (datePreset === 'Custom') {
        const s = new Date(startDate);
        s.setHours(0,0,0,0);
        const e = new Date(endDate);
        e.setHours(23,59,59,999);
        matchesDate = txDate >= s && txDate <= e;
      }

      return matchesSearch && matchesCategory && matchesDate;
    });
  }, [transactions, searchQuery, selectedCategory, datePreset, startDate, endDate]);

  // 2. Summary Calculation
  const totalSum = filteredTransactions.reduce((acc, tx) => {
    return tx.type === 'income' ? acc + tx.amount : acc - tx.amount;
  }, 0);

  const onDateChange = (event: any, selectedDate?: Date) => {
    const isIOS = Platform.OS === 'ios';
    if (!isIOS) setShowPicker(null);

    if (selectedDate) {
      if (showPicker === 'start') setStartDate(selectedDate);
      if (showPicker === 'end') setEndDate(selectedDate);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        stickyHeaderIndices={[0]} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Sticky Header: Search + Filters */}
        <View style={styles.stickyHeader}>
          {/* Header with Search */}
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              <Search size={20} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search description or category..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor={COLORS.textSecondary}
              />
              {searchQuery !== '' && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <X size={18} color={COLORS.textSecondary} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Filters Section */}
          <View style={styles.filtersWrapper}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              <FilterChip 
                label="All" 
                active={selectedCategory === 'All'} 
                onPress={() => setSelectedCategory('All')} 
              />
              {CATEGORIES.map(cat => (
                <FilterChip 
                  key={cat.id}
                  label={cat.id} 
                  active={selectedCategory === cat.id} 
                  onPress={() => setSelectedCategory(cat.id)} 
                />
              ))}
            </ScrollView>

            <View style={styles.datePresets}>
              {(['All', 'Today', 'This Week', 'This Month', 'Custom'] as DatePreset[]).map(preset => (
                <TouchableOpacity 
                  key={preset}
                  style={[styles.presetBtn, datePreset === preset && styles.presetBtnActive]}
                  onPress={() => setDatePreset(preset)}
                >
                  <Text style={[styles.presetText, datePreset === preset && styles.presetTextActive]}>
                    {preset}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {datePreset === 'Custom' && (
              <View style={styles.customDateRange}>
                <TouchableOpacity style={styles.dateBtn} onPress={() => setShowPicker('start')}>
                  <Calendar size={14} color={COLORS.primary} />
                  <Text style={styles.dateBtnText}>{startDate.toLocaleDateString()}</Text>
                </TouchableOpacity>
                <Text style={styles.toText}>to</Text>
                <TouchableOpacity style={styles.dateBtn} onPress={() => setShowPicker('end')}>
                  <Calendar size={14} color={COLORS.primary} />
                  <Text style={styles.dateBtnText}>{endDate.toLocaleDateString()}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View>
            <Text style={styles.summaryLabel}>Filtered Result</Text>
            <Text style={[
              styles.summaryValue, 
              { color: totalSum >= 0 ? COLORS.success : COLORS.error }
            ]}>
              {formatAmount(totalSum, currency)}
            </Text>
          </View>
          <View style={styles.summaryIcon}>
            {totalSum >= 0 ? <TrendingUp color={COLORS.success} /> : <TrendingDown color={COLORS.error} />}
          </View>
        </View>

        {/* List Section */}
        <View style={styles.listContainer}>
          {filteredTransactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Layers size={48} color={COLORS.border} strokeWidth={1} />
              <Text style={styles.emptyText}>No matching transactions found</Text>
            </View>
          ) : (
            filteredTransactions.map((tx) => {
              const Icon = getCategoryIcon(tx.category);
              return (
                <TouchableOpacity key={tx.id} style={styles.txItem}>
                  <View style={styles.txIconContainer}>
                    <Icon size={22} color={COLORS.primary} />
                  </View>
                  <View style={styles.txMainInfo}>
                    <Text style={styles.txTitle}>{tx.description || tx.category}</Text>
                    <Text style={styles.txSub}>{tx.category} • {tx.date?.toDate ? tx.date.toDate().toLocaleDateString() : new Date(tx.date).toLocaleDateString()}</Text>
                  </View>
                  <View style={styles.txAmountContainer}>
                    <Text style={[
                      styles.txAmount,
                      { color: tx.type === 'income' ? COLORS.success : COLORS.text }
                    ]}>
                      {formatAmount(tx.type === 'income' ? tx.amount : -tx.amount, currency)}
                    </Text>
                    <ChevronRight size={16} color={COLORS.border} />
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>

      {showPicker && (
        <DateTimePicker
          value={showPicker === 'start' ? startDate : endDate}
          mode="date"
          onChange={onDateChange}
        />
      )}
    </SafeAreaView>
  );
}

const FilterChip = ({ label, active, onPress }: any) => (
  <TouchableOpacity 
    style={[styles.chip, active && styles.chipActive]} 
    onPress={onPress}
  >
    <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  stickyHeader: {
    backgroundColor: COLORS.background,
    zIndex: 10,
  },
  searchContainer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
    backgroundColor: COLORS.background,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    fontSize: 15,
  },
  filtersWrapper: {
    backgroundColor: COLORS.background,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  chipScroll: {
    paddingLeft: SPACING.lg,
    marginBottom: SPACING.md,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: '#FFF',
  },
  datePresets: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    gap: 8,
    marginBottom: SPACING.sm,
  },
  presetBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  presetTextActive: {
    color: COLORS.primary,
  },
  customDateRange: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginTop: 8,
    gap: 8,
  },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dateBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  toText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  summaryValue: {
    ...TYPOGRAPHY.h2,
    fontSize: 24,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  listContainer: {
    paddingHorizontal: SPACING.lg,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  txIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  txMainInfo: {
    flex: 1,
  },
  txTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
  },
  txSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  txAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  txAmount: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginTop: 16,
  },
});
