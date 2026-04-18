import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../constants/Theme';
import { ChevronLeft, History, Info } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useLoans } from '../hooks/useLoans';
import { LoanCard } from '../components/LoanCard';

export default function SettledLoansScreen() {
  const { settledLoans, loading } = useLoans();
  const router = useRouter();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={TYPOGRAPHY.body}>Loading history...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ChevronLeft color={COLORS.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Loan History</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.infoCard}>
          <View style={styles.iconContainer}>
            <History color={COLORS.primary} size={24} />
          </View>
          <View style={styles.infoTextContainer}>
            <Text style={styles.infoTitle}>Financial Milestone</Text>
            <Text style={styles.infoDescription}>
              This is the list of all your successfully closed credit accounts. Great job on settling these!
            </Text>
          </View>
        </View>

        <View style={styles.loanList}>
          {settledLoans.length === 0 ? (
            <View style={styles.emptyState}>
              <History color={COLORS.textSecondary} size={48} strokeWidth={1} style={{ opacity: 0.3 }} />
              <Text style={styles.emptyText}>No settled loans in your history yet.</Text>
              <Text style={styles.emptySubText}>
                Closed loans will automatically appear here once their remaining balance reaches zero.
              </Text>
            </View>
          ) : (
            settledLoans.map(loan => (
              <View key={loan.id} style={styles.settledItem}>
                <LoanCard loan={loan} />
                <View style={styles.settledBadge}>
                  <Text style={styles.settledBadgeText}>SETTLED</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {settledLoans.length > 0 && (
          <View style={styles.tipCard}>
            <Info color={COLORS.primary} size={18} />
            <Text style={styles.tipText}>
              Keep an eye on these to track your credit growth and borrowing patterns over time.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  infoCard: {
    margin: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '800',
    fontSize: 16,
    marginBottom: 4,
  },
  infoDescription: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  loanList: {
    paddingHorizontal: SPACING.lg,
  },
  settledItem: {
    marginBottom: SPACING.md,
    position: 'relative',
  },
  settledBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: COLORS.success + '15',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.success + '30',
  },
  settledBadgeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.success,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
    color: COLORS.textSecondary,
    marginTop: 20,
    textAlign: 'center',
  },
  emptySubText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 20,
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
});
