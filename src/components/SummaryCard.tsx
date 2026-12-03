import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants/categories';
import { CategoryMeta, Expense, TimeFilter } from '../types/expense';
import { calculateCategoryBreakdown, formatCurrency } from '../utils/format';

interface SummaryCardProps {
  expenses: Expense[];
  categories: CategoryMeta[];
  timeFilter: TimeFilter;
}

const PERIOD_LABELS: Record<TimeFilter, string> = {
  today: "Today's Spend",
  week: 'Last 7 Days',
  all: 'All-Time Spend',
};

export function SummaryCard({
  expenses,
  categories,
  timeFilter,
}: SummaryCardProps) {
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const count = expenses.length;
  const average = count > 0 ? total / count : 0;
  const breakdown = calculateCategoryBreakdown(expenses, categories);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.periodLabel}>{PERIOD_LABELS[timeFilter]}</Text>
          <Text style={styles.totalText}>{formatCurrency(total)}</Text>
        </View>
        <View style={styles.statsPill}>
          <Text style={styles.statsText}>
            {count} {count === 1 ? 'entry' : 'entries'}
          </Text>
          <Text style={styles.statsSubtext}>
            Avg {formatCurrency(average)}
          </Text>
        </View>
      </View>

      {breakdown.length > 0 ? (
        <View style={styles.breakdownSection}>
          <View style={styles.progressBar}>
            {breakdown.map((entry) => (
              <View
                key={entry.category.id}
                style={[
                  styles.progressSegment,
                  {
                    width: `${Math.max(entry.percentage, 4)}%`,
                    backgroundColor: entry.category.color,
                  },
                ]}
              />
            ))}
          </View>

          <View style={styles.legendRow}>
            {breakdown.slice(0, 3).map((entry) => (
              <View key={entry.category.id} style={styles.legendItem}>
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: entry.category.color },
                  ]}
                />
                <Text style={styles.legendText} numberOfLines={1}>
                  {entry.category.label} {Math.round(entry.percentage)}%
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <Text style={styles.emptyHint}>
          Tap + Log Expense below to track your first purchase.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 5,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  periodLabel: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  totalText: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    marginTop: 4,
    letterSpacing: -0.5,
  },
  statsPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'flex-end',
  },
  statsText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '700',
  },
  statsSubtext: {
    color: '#CBD5E1',
    fontSize: 11,
    marginTop: 2,
  },
  breakdownSection: {
    marginTop: 18,
  },
  progressBar: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    flexDirection: 'row',
    overflow: 'hidden',
    gap: 2,
  },
  progressSegment: {
    height: '100%',
    borderRadius: 999,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '500',
  },
  emptyHint: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 14,
  },
});
