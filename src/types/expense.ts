export type ExpenseCategory =
  | 'food'
  | 'coffee'
  | 'transit'
  | 'shopping'
  | 'bills'
  | 'fun';

export type TimeFilter = 'today' | 'week' | 'all';

export interface CategoryMeta {
  id: ExpenseCategory;
  label: string;
  emoji: string;
  color: string;
  tint: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  createdAt: string; // ISO 8601 timestamp
}
