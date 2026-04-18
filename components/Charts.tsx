import React from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import Svg, { Rect, Path, G, Text as SvgText, Circle } from 'react-native-svg';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/Theme';
import { getCurrencySymbol } from '../lib/formatters';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - (SPACING.lg * 4); // Account for both screen padding and card padding

interface BarChartProps {
  data: { label: string; amount: number }[];
  height?: number;
}

export const LineChart = ({ data, height = 200 }: BarChartProps) => {
  const maxAmount = Math.max(...data.map(d => d.amount), 100);
  
  // Normalize spacing to fit screen width
  const horizontalPadding = 15;
  const chartWidth = CHART_WIDTH;
  const pointSpacing = data.length > 1 ? (chartWidth - horizontalPadding * 2) / (data.length - 1) : 0;
  
  // Calculate points
  const points = data.map((d, i) => ({
    x: horizontalPadding + i * pointSpacing,
    y: height - 40 - (d.amount / maxAmount) * (height - 80)
  }));

  // Create path string
  const d = points.reduce((acc, p, i) => {
    return i === 0 ? `M${p.x},${p.y}` : `${acc} L${p.x},${p.y}`;
  }, '');

  return (
    <View style={styles.container}>
      <Svg width={chartWidth} height={height}>
        {/* Main Line */}
        <Path
          d={d}
          fill="none"
          stroke={COLORS.primary}
          strokeWidth={3}
        />
        
        {/* Data Points */}
        {points.map((p, i) => {
          // Only show labels for every Nth point if there are many points
          const showLabel = data.length <= 12 || i % Math.floor(data.length / 5) === 0 || i === data.length - 1;

          return (
            <G key={i}>
              <Circle
                cx={p.x}
                cy={p.y}
                r={data.length > 15 ? 2 : 4} // Smaller dots for dense data
                fill={COLORS.background}
                stroke={COLORS.primary}
                strokeWidth={2}
              />
              {showLabel && (
                <SvgText
                  x={p.x}
                  y={height - 5}
                  fontSize="10"
                  fill={COLORS.textSecondary}
                  textAnchor={i === 0 ? "start" : (i === data.length - 1 ? "end" : "middle")}
                  fontWeight="600"
                >
                  {data[i].label}
                </SvgText>
              )}
            </G>
          );
        })}
      </Svg>
    </View>
  );
};

interface DonutChartProps {
  data: { id: string; amount: number; color: string }[];
  size?: number;
  currency?: string;
}

export const DonutChart = ({ data, size = 180, currency = 'USD' }: DonutChartProps) => {
  const total = data.reduce((a, b) => a + b.amount, 0);
  const radius = size / 2;
  const strokeWidth = 30;
  const innerRadius = radius - strokeWidth / 2;
  const circumference = 2 * Math.PI * innerRadius;

  let currentAngle = 0;

  return (
    <View style={styles.donutContainer}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${radius}, ${radius}`}>
          {total === 0 ? (
            <Circle
              cx={radius}
              cy={radius}
              r={innerRadius}
              stroke={COLORS.surface}
              strokeWidth={strokeWidth}
              fill="none"
            />
          ) : (
            data.map((slice, i) => {
              const sliceShare = slice.amount / total;
              const strokeDasharray = `${sliceShare * circumference} ${circumference}`;
              const rotation = (currentAngle / total) * 360;
              currentAngle += slice.amount;

              return (
                <Circle
                  key={slice.id}
                  cx={radius}
                  cy={radius}
                  r={innerRadius}
                  stroke={slice.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={0}
                  fill="none"
                  transform={`rotate(${rotation}, ${radius}, ${radius})`}
                />
              );
            })
          )}
        </G>
      </Svg>
      <View style={styles.donutCenter}>
        <Text style={styles.centerLabel}>Total</Text>
        <Text style={styles.centerValue}>{getCurrencySymbol(currency)}{total.toFixed(0)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.md,
  },
  donutContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SPACING.lg,
  },
  donutCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  centerLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  centerValue: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
    fontWeight: '800',
  },
});
