import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  Dimensions 
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/Theme';
import { CATEGORIES } from '../constants/Categories';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = (width - (SPACING.lg * 2) - (SPACING.md * 2)) / 3;

interface CategoryGridProps {
  selectedCategory: string;
  onSelect: (category: string) => void;
}

export const CategoryGrid = ({ selectedCategory, onSelect }: CategoryGridProps) => {
  return (
    <View style={styles.grid}>
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isSelected = selectedCategory === cat.id;

        return (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.item,
              isSelected && styles.selectedItem
            ]}
            onPress={() => onSelect(cat.id)}
            activeOpacity={0.7}
          >
            <View style={[
              styles.iconContainer,
              isSelected && styles.selectedIconContainer
            ]}>
              <Icon 
                size={24} 
                color={isSelected ? COLORS.primary : COLORS.textSecondary} 
              />
            </View>
            <Text style={[
              styles.label,
              isSelected && styles.selectedLabel
            ]}>
              {cat.id}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    justifyContent: 'flex-start',
  },
  item: {
    width: ITEM_WIDTH,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectedItem: {
    // Optional: add background or scale
  },
  selectedIconContainer: {
    backgroundColor: COLORS.primary + '10',
    borderColor: COLORS.primary,
  },
  label: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  selectedLabel: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
