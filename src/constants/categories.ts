import { CategoryMeta, ExpenseCategory } from '../types/expense';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'food',
    label: 'Food',
    emoji: '🍽️',
    color: '#D97706',
    tint: '#FEF3C7',
  },
  {
    id: 'coffee',
    label: 'Coffee',
    emoji: '☕',
    color: '#92400E',
    tint: '#FDE68A',
  },
  {
    id: 'transit',
    label: 'Transit',
    emoji: '🚇',
    color: '#0284C7',
    tint: '#E0F2FE',
  },
  {
    id: 'shopping',
    label: 'Shopping',
    emoji: '🛍️',
    color: '#DB2777',
    tint: '#FCE7F3',
  },
  {
    id: 'bills',
    label: 'Bills',
    emoji: '🧾',
    color: '#4F46E5',
    tint: '#E0E7FF',
  },
  {
    id: 'fun',
    label: 'Fun',
    emoji: '🎮',
    color: '#059669',
    tint: '#D1FAE5',
  },
];

export const CATEGORY_MAP: Record<ExpenseCategory, CategoryMeta> =
  CATEGORIES.reduce(
    (acc, category) => {
      acc[category.id] = category;
      return acc;
    },
    {} as Record<ExpenseCategory, CategoryMeta>,
  );

export const COLORS = {
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF2F7',
  primary: '#0F172A',
  accent: '#2563EB',
  accentSoft: '#DBEAFE',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
};
