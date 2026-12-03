import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense } from '../types/expense';

const STORAGE_KEY = '@quick_expense_log_items_v1';

/** Loads saved expenses from AsyncStorage, returning an empty array on failure. */
export async function loadExpenses(): Promise<Expense[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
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
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // Storage failures are non-fatal for in-memory session state.
  }
}
