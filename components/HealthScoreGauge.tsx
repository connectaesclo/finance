import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle, G, Text as SvgText } from 'react-native-svg';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../constants/Theme';
import { CreditHealth } from '../lib/credit-engine';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GAUGE_WIDTH = SCREEN_WIDTH - (SPACING.lg * 2);
const GAUGE_HEIGHT = 160;

interface Props {
  health: CreditHealth;
}

export const HealthScoreGauge: React.FC<Props> = ({ health }) => {
  const radius = 100;
  const strokeWidth = 20;
  const centerX = GAUGE_WIDTH / 2;
  const centerY = 130;

  // Gauge Arc Logic
  const startAngle = -180;
  const endAngle = 0;
  const totalAngle = endAngle - startAngle;
  
  // Needle Rotation
  const percentage = health.score / 1000;
  const needleAngle = startAngle + (percentage * totalAngle);

  // Helper to get arc path
  const describeArc = (x: number, y: number, r: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, r, endAngle);
    const end = polarToCartesian(x, y, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    return [
      "M", start.x, start.y,
      "A", r, r, 0, largeArcFlag, 0, end.x, end.y
    ].join(" ");
  };

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  return (
    <View style={styles.container}>
      <Svg width={GAUGE_WIDTH} height={GAUGE_HEIGHT}>
        {/* Background Track */}
        <Path
          d={describeArc(centerX, centerY, radius, -180, 0)}
          fill="none"
          stroke={COLORS.border}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Active Progress */}
        <Path
          d={describeArc(centerX, centerY, radius, -180, needleAngle)}
          fill="none"
          stroke={health.color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Center Text */}
        <G>
           <SvgText
            x={centerX}
            y={centerY - 10}
            textAnchor="middle"
            fontSize="48"
            fontWeight="900"
            fill={COLORS.text}
          >
            {health.score}
          </SvgText>
          <SvgText
            x={centerX}
            y={centerY + 15}
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill={health.color}
          >
            {health.label.toUpperCase()}
          </SvgText>
        </G>
      </Svg>

      <View style={styles.metricsRow}>
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{health.breakdown.reliability}/500</Text>
          <Text style={styles.metricLabel}>Repayment</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{health.breakdown.dti}/300</Text>
          <Text style={styles.metricLabel}>Income Ratio</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.metricItem}>
          <Text style={styles.metricValue}>{health.breakdown.complexity}/200</Text>
          <Text style={styles.metricLabel}>Complexity</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
    borderRadius: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  metricsRow: {
    flexDirection: 'row',
    width: '100%',
    paddingHorizontal: SPACING.xl,
    marginTop: SPACING.md,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    ...TYPOGRAPHY.body,
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  metricLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: COLORS.border,
  },
});
