export type ExpenseCategory = string;

export type TimeFilter = 'today' | 'week' | 'all';

export interface CategoryMeta {
  id: ExpenseCategory;
  label: string;
  emoji: string;
  color: string;
  tint: string;
  isCustom?: boolean;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  createdAt: string; // ISO 8601 timestamp
}
