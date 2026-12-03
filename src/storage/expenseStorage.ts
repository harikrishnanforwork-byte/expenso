import AsyncStorage from '@react-native-async-storage/async-storage';
import { CategoryMeta, Expense } from '../types/expense';

const EXPENSES_STORAGE_KEY = '@quick_expense_log_items_v1';
const CUSTOM_CATEGORIES_STORAGE_KEY = '@quick_expense_log_custom_categories_v1';

/** Loads saved expenses from AsyncStorage, returning an empty array on failure. */
export async function loadExpenses(): Promise<Expense[]> {
  try {
    const raw = await AsyncStorage.getItem(EXPENSES_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is Expense =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Expense).id === 'string' &&
        typeof (item as Expense).title === 'string' &&
        typeof (item as Expense).amount === 'number' &&
        typeof (item as Expense).category === 'string' &&
        typeof (item as Expense).createdAt === 'string',
    );
  } catch {
    return [];
  }
}

/** Persists the current expense list to AsyncStorage. */
export async function saveExpenses(expenses: Expense[]): Promise<void> {
  try {
    await AsyncStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // Storage failures are non-fatal for in-memory session state.
  }
}

/** Loads user-created categories from AsyncStorage. */
export async function loadCustomCategories(): Promise<CategoryMeta[]> {
  try {
    const raw = await AsyncStorage.getItem(CUSTOM_CATEGORIES_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter(
        (item): item is CategoryMeta =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as CategoryMeta).id === 'string' &&
          typeof (item as CategoryMeta).label === 'string' &&
          typeof (item as CategoryMeta).emoji === 'string' &&
          typeof (item as CategoryMeta).color === 'string' &&
          typeof (item as CategoryMeta).tint === 'string',
      )
      .map((item) => ({ ...item, isCustom: true }));
  } catch {
    return [];
  }
}

/** Persists user-created categories to AsyncStorage. */
export async function saveCustomCategories(
  categories: CategoryMeta[],
): Promise<void> {
  try {
    await AsyncStorage.setItem(
      CUSTOM_CATEGORIES_STORAGE_KEY,
      JSON.stringify(categories),
    );
  } catch {
    // Storage failures are non-fatal for in-memory session state.
  }
}
