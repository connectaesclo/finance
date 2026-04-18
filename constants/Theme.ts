/**
 * Clean & Minimalist Theme for Finance App
 */

export const COLORS = {
  primary: '#007AFF', // Electric Blue
  background: '#FFFFFF', // Pure White
  surface: '#F8F9FA', // Off-white/Gray
  text: '#1A1A1A', // Deep Charcoal
  textSecondary: '#666666', // Gray
  border: '#EEEEEE', // Light Border
  success: '#34C759', // Green
  error: '#FF3B30', // Red
  card: '#FFFFFF',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const TYPOGRAPHY = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 24,
    fontWeight: '600' as const,
    color: COLORS.text,
  },
  body: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 24,
  },
  caption: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
};

export const SHADOWS = {
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
};

export default {
  COLORS,
  SPACING,
  TYPOGRAPHY,
  SHADOWS,
};
