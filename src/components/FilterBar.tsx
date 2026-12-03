import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS } from '../constants/categories';
import { CategoryMeta, ExpenseCategory, TimeFilter } from '../types/expense';

interface FilterBarProps {
  categories: CategoryMeta[];
  timeFilter: TimeFilter;
  onChangeTimeFilter: (filter: TimeFilter) => void;
  categoryFilter: ExpenseCategory | 'all';
  onChangeCategoryFilter: (category: ExpenseCategory | 'all') => void;
}

const TIME_OPTIONS: { id: TimeFilter; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: '7 Days' },
  { id: 'all', label: 'All' },
];

export function FilterBar({
  categories,
  timeFilter,
  onChangeTimeFilter,
  categoryFilter,
  onChangeCategoryFilter,
}: FilterBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.segmentedControl}>
        {TIME_OPTIONS.map((option) => {
          const active = timeFilter === option.id;
          return (
            <Pressable
              key={option.id}
              onPress={() => onChangeTimeFilter(option.id)}
              style={[styles.segmentButton, active && styles.segmentButtonActive]}
            >
              <Text
                style={[styles.segmentText, active && styles.segmentTextActive]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        <Pressable
          onPress={() => onChangeCategoryFilter('all')}
          style={[
            styles.chip,
            categoryFilter === 'all' && styles.chipAllActive,
          ]}
        >
          <Text
            style={[
              styles.chipText,
              categoryFilter === 'all' && styles.chipTextActive,
            ]}
          >
            All Categories
          </Text>
        </Pressable>

        {categories.map((category) => {
          const active = categoryFilter === category.id;
          return (
            <Pressable
              key={category.id}
              onPress={() => onChangeCategoryFilter(category.id)}
              style={[
                styles.chip,
                active && {
                  backgroundColor: category.tint,
                  borderColor: category.color,
                },
              ]}
            >
              <Text style={styles.chipEmoji}>{category.emoji}</Text>
              <Text
                style={[
                  styles.chipText,
                  active && { color: category.color, fontWeight: '700' },
                ]}
              >
                {category.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    gap: 12,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 12,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 9,
  },
  segmentButtonActive: {
    backgroundColor: COLORS.surface,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  chipsRow: {
    gap: 8,
    paddingRight: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  chipAllActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipEmoji: {
    fontSize: 14,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
});
