import { DEFAULT_CATEGORIES, FALLBACK_CATEGORY } from '../constants/categories';
import { CategoryMeta, Expense, ExpenseCategory, TimeFilter } from '../types/expense';

/** Formats a numeric amount into a clean INR string. */
export function formatCurrency(amount: number): string {
  try {
    return `₹${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  } catch {
    return `₹${amount.toFixed(2)}`;
  }
}

/** Checks whether two Date instances fall on the same local calendar day. */
export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Checks whether a date falls within the last 7 calendar days (including today). */
export function isWithinLast7Days(date: Date, now: Date): boolean {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sevenDaysAgo = new Date(startOfToday);
  sevenDaysAgo.setDate(startOfToday.getDate() - 6);
  return date >= sevenDaysAgo && date <= now;
}

/** Formats an ISO timestamp into a readable relative label with time. */
export function formatExpenseDate(isoString: string, now: Date = new Date()): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const timePart = date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (isSameDay(date, now)) {
    return `Today · ${timePart}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDay(date, yesterday)) {
    return `Yesterday · ${timePart}`;
  }

  const datePart = date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });
  return `${datePart} · ${timePart}`;
}

/** Filters expenses by time range and optional category, sorted newest first. */
export function filterExpenses(
  expenses: Expense[],
  timeFilter: TimeFilter,
  categoryFilter: ExpenseCategory | 'all',
  now: Date = new Date(),
): Expense[] {
  return expenses
    .filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (timeFilter === 'all') {
        return true;
      }
      const created = new Date(item.createdAt);
      if (timeFilter === 'today') {
        return isSameDay(created, now);
      }
      return isWithinLast7Days(created, now);
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export interface CategoryBreakdownItem {
  category: CategoryMeta;
  total: number;
  percentage: number;
}

/** Computes sorted non-zero spending totals per category. */
export function calculateCategoryBreakdown(
  expenses: Expense[],
  categories: CategoryMeta[] = DEFAULT_CATEGORIES,
): CategoryBreakdownItem[] {
  const grandTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
  if (grandTotal <= 0) {
    return [];
  }

  const knownIds = new Set(categories.map((category) => category.id));
  const totalsByCategory = new Map<ExpenseCategory, number>();
  let fallbackTotal = 0;

  for (const expense of expenses) {
    if (knownIds.has(expense.category)) {
      totalsByCategory.set(
        expense.category,
        (totalsByCategory.get(expense.category) ?? 0) + expense.amount,
      );
    } else {
      fallbackTotal += expense.amount;
    }
  }

  const items = categories
    .map((category) => {
      const total = totalsByCategory.get(category.id) ?? 0;
      return {
        category,
        total,
        percentage: (total / grandTotal) * 100,
      };
    })
    .filter((entry) => entry.total > 0);

  if (fallbackTotal > 0) {
    items.push({
      category: FALLBACK_CATEGORY,
      total: fallbackTotal,
      percentage: (fallbackTotal / grandTotal) * 100,
    });
  }

  return items.sort((a, b) => b.total - a.total);
}
