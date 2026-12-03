import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AddExpenseModal } from './src/components/AddExpenseModal';
import { ExpenseItem } from './src/components/ExpenseItem';
import { FilterBar } from './src/components/FilterBar';
import { SummaryCard } from './src/components/SummaryCard';
import {
  buildCategoryMap,
  COLORS,
  DEFAULT_CATEGORIES,
} from './src/constants/categories';
import {
  loadCustomCategories,
  loadExpenses,
  saveCustomCategories,
  saveExpenses,
} from './src/storage/expenseStorage';
import {
  CategoryMeta,
  Expense,
  ExpenseCategory,
  TimeFilter,
} from './src/types/expense';
import { filterExpenses } from './src/utils/format';

function createExpenseId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function ExpenseLogScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [customCategories, setCustomCategories] = useState<CategoryMeta[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('today');
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | 'all'>(
    'all',
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([loadExpenses(), loadCustomCategories()]).then(
      ([storedExpenses, storedCategories]) => {
        if (active) {
          setExpenses(storedExpenses);
          setCustomCategories(storedCategories);
          setHydrated(true);
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    saveExpenses(expenses);
  }, [expenses, hydrated]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    saveCustomCategories(customCategories);
  }, [customCategories, hydrated]);

  const allCategories = useMemo(
    () => [...DEFAULT_CATEGORIES, ...customCategories],
    [customCategories],
  );

  const categoryMap = useMemo(
    () => buildCategoryMap(allCategories),
    [allCategories],
  );

  const periodExpenses = useMemo(
    () => filterExpenses(expenses, timeFilter, 'all'),
    [expenses, timeFilter],
  );

  const visibleExpenses = useMemo(
    () => filterExpenses(expenses, timeFilter, categoryFilter),
    [expenses, timeFilter, categoryFilter],
  );

  const handleOpenCreate = () => {
    setEditingExpense(null);
    setModalVisible(true);
  };

  const handleOpenEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setModalVisible(true);
  };

  const handleAddCategory = (newCategory: CategoryMeta): CategoryMeta => {
    const existing = allCategories.find(
      (item) => item.label.toLowerCase() === newCategory.label.toLowerCase(),
    );
    if (existing) {
      return existing;
    }
    setCustomCategories((prev) => [...prev, newCategory]);
    return newCategory;
  };

  const handleDeleteCategory = (categoryId: string) => {
    setCustomCategories((prev) =>
      prev.filter((item) => item.id !== categoryId),
    );
    if (categoryFilter === categoryId) {
      setCategoryFilter('all');
    }
  };

  const handleSaveExpense = (payload: {
    id?: string;
    title: string;
    amount: number;
    category: ExpenseCategory;
  }) => {
    if (payload.id) {
      setExpenses((prev) =>
        prev.map((item) =>
          item.id === payload.id
            ? {
                ...item,
                title: payload.title,
                amount: payload.amount,
                category: payload.category,
              }
            : item,
        ),
      );
    } else {
      const nextExpense: Expense = {
        id: createExpenseId(),
        title: payload.title,
        amount: payload.amount,
        category: payload.category,
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => [nextExpense, ...prev]);
    }
    setModalVisible(false);
    setEditingExpense(null);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAll = () => {
    if (expenses.length === 0) {
      return;
    }
    if (Platform.OS === 'web') {
      if (
        typeof window !== 'undefined' &&
        window.confirm('Clear all saved expenses?')
      ) {
        setExpenses([]);
      }
      return;
    }
    Alert.alert(
      'Clear All Expenses',
      'Remove every logged expense from this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => setExpenses([]),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.appTitle}>Quick Expense Log</Text>
            <Text style={styles.appSubtitle}>Simple daily spending tracker</Text>
          </View>
          {expenses.length > 0 ? (
            <Pressable onPress={handleClearAll} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>Clear</Text>
            </Pressable>
          ) : null}
        </View>

        <FlatList
          data={visibleExpenses}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <>
              <SummaryCard
                expenses={periodExpenses}
                categories={allCategories}
                timeFilter={timeFilter}
              />
              <FilterBar
                categories={allCategories}
                timeFilter={timeFilter}
                onChangeTimeFilter={setTimeFilter}
                categoryFilter={categoryFilter}
                onChangeCategoryFilter={setCategoryFilter}
              />
            </>
          }
          renderItem={({ item }) => (
            <ExpenseItem
              expense={item}
              categoryMap={categoryMap}
              onEdit={handleOpenEdit}
              onDelete={handleDeleteExpense}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>🧾</Text>
              <Text style={styles.emptyTitle}>No expenses here yet</Text>
              <Text style={styles.emptySubtitle}>
                {categoryFilter !== 'all'
                  ? 'Try switching categories or time range, or log a new expense.'
                  : 'Keep track of coffee, meals, and daily purchases in seconds.'}
              </Text>
            </View>
          }
        />

        <View style={styles.fabContainer}>
          <Pressable
            onPress={handleOpenCreate}
            style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          >
            <Text style={styles.fabText}>+ Log Expense</Text>
          </Pressable>
        </View>
      </View>

      <AddExpenseModal
        visible={modalVisible}
        editingExpense={editingExpense}
        categories={allCategories}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
        onClose={() => {
          setModalVisible(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ExpenseLogScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 14,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
  },
  appSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.danger,
  },
  listContent: {
    paddingBottom: 96,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 4,
  },
  emptyEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 22,
    left: 18,
    right: 18,
    alignItems: 'center',
  },
  fab: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 28,
    paddingVertical: 15,
    borderRadius: 999,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  fabPressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.92,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
