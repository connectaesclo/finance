import React from 'react';
import { StyleSheet, Text, View, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../constants/Theme';
import { Sparkles, AlertTriangle, Lightbulb, TrendingUp, ChevronRight } from 'lucide-react-native';
import { useSmartInsights, SmartInsight } from '../hooks/useSmartInsights';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.85;

const InsightCard = ({ insight }: { insight: SmartInsight }) => {
  const Icon = () => {
    switch (insight.type) {
      case 'risk': return <AlertTriangle color={insight.color} size={22} />;
      case 'savings': return <Sparkles color={insight.color} size={22} />;
      default: return <Lightbulb color={insight.color} size={22} />;
    }
  };

  return (
    <View style={[styles.card, { borderLeftColor: insight.color }]}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconBox, { backgroundColor: insight.color + '15' }]}>
          <Icon />
        </View>
        <Text style={[styles.title, { color: insight.color }]}>{insight.title}</Text>
      </View>
      <Text style={styles.description}>{insight.description}</Text>
      <TouchableOpacity style={styles.actionBtn}>
        <Text style={[styles.actionText, { color: insight.color }]}>Take Action</Text>
        <ChevronRight size={14} color={insight.color} />
      </TouchableOpacity>
    </View>
  );
};

export const SmartInsights = () => {
  const { insights } = useSmartInsights();

  if (insights.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View style={styles.headerTitleRow}>
          <Sparkles size={18} color={COLORS.primary} fill={COLORS.primary} />
          <Text style={styles.sectionTitle}>Smart Insights</Text>
        </View>
        <Text style={styles.countText}>{insights.length} active hints</Text>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + SPACING.md}
        decelerationRate="fast"
        contentContainerStyle={styles.scrollContent}
      >
        {insights.map(insight => (
          <InsightCard key={insight.id} insight={insight} />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 16,
    color: COLORS.text,
  },
  countText: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingRight: SPACING.xl,
    gap: SPACING.md,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 20,
    borderLeftWidth: 4,
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: SPACING.md,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.body,
    fontWeight: '800',
    fontSize: 14,
  },
  description: {
    ...TYPOGRAPHY.caption,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
  },
  actionText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    fontSize: 12,
  },
});
