import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FALLBACK_CATEGORY } from '../constants/categories';
import { CategoryMeta, Expense } from '../types/expense';
import { formatCurrency, formatExpenseDate } from '../utils/format';

interface ExpenseItemProps {
  expense: Expense;
  categoryMap: Record<string, CategoryMeta>;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export function ExpenseItem({
  expense,
  categoryMap,
  onEdit,
  onDelete,
}: ExpenseItemProps) {
  const category = categoryMap[expense.category] ?? FALLBACK_CATEGORY;

  return (
    <Pressable
      onPress={() => onEdit(expense)}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={[styles.avatar, { backgroundColor: category.tint }]}>
        <Text style={styles.emoji}>{category.emoji}</Text>
      </View>

      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={1}>
          {expense.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={[styles.categoryTag, { color: category.color }]}>
            {category.label}
          </Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.timestamp}>
            {formatExpenseDate(expense.createdAt)}
          </Text>
        </View>
      </View>

      <View style={styles.rightColumn}>
        <Text style={styles.amount}>-{formatCurrency(expense.amount)}</Text>
        <Pressable
          onPress={() => onDelete(expense.id)}
          hitSlop={10}
          style={styles.deleteButton}
          accessibilityLabel={`Delete ${expense.title}`}
        >
          <Text style={styles.deleteText}>Remove</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rowPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  emoji: {
    fontSize: 20,
  },
  details: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 5,
  },
  categoryTag: {
    fontSize: 12,
    fontWeight: '700',
  },
  dot: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  timestamp: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  rightColumn: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  deleteButton: {
    marginTop: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    backgroundColor: COLORS.dangerSoft,
  },
  deleteText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.danger,
  },
});
