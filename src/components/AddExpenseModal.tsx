import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CATEGORIES, CATEGORY_MAP, COLORS } from '../constants/categories';
import { Expense, ExpenseCategory } from '../types/expense';

interface AddExpenseModalProps {
  visible: boolean;
  editingExpense: Expense | null;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    amount: number;
    category: ExpenseCategory;
  }) => void;
}

const QUICK_AMOUNTS = [5, 10, 15, 25, 50];

export function AddExpenseModal({
  visible,
  editingExpense,
  onClose,
  onSave,
}: AddExpenseModalProps) {
  const [amountText, setAmountText] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) {
      return;
    }
    if (editingExpense) {
      setAmountText(editingExpense.amount.toFixed(2));
      setTitle(editingExpense.title);
      setCategory(editingExpense.category);
    } else {
      setAmountText('');
      setTitle('');
      setCategory('food');
    }
    setError('');
  }, [visible, editingExpense]);

  const handleAmountChange = (raw: string) => {
    const normalized = raw.replace(/[^0-9.]/g, '');
    const parts = normalized.split('.');
    if (parts.length > 2) {
      return;
    }
    if (parts[1] && parts[1].length > 2) {
      return;
    }
    setAmountText(normalized);
    if (error) {
      setError('');
    }
  };

  const handleSubmit = () => {
    const parsedAmount = Number.parseFloat(amountText);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter an amount greater than $0.00');
      return;
    }

    const fallbackTitle = CATEGORY_MAP[category].label;
    const cleanTitle = title.trim() || fallbackTitle;

    onSave({
      id: editingExpense?.id,
      title: cleanTitle,
      amount: Math.round(parsedAmount * 100) / 100,
      category,
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />

        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <Text style={styles.heading}>
              {editingExpense ? 'Edit Expense' : 'Log Expense'}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Text style={styles.cancelLink}>Cancel</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>Amount</Text>
            <View style={styles.amountBox}>
              <Text style={styles.currencyPrefix}>$</Text>
              <TextInput
                value={amountText}
                onChangeText={handleAmountChange}
                placeholder="0.00"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="decimal-pad"
                autoFocus={!editingExpense}
                style={styles.amountInput}
              />
            </View>

            <View style={styles.presetsRow}>
              {QUICK_AMOUNTS.map((preset) => (
                <Pressable
                  key={preset}
                  onPress={() => {
                    setAmountText(String(preset));
                    setError('');
                  }}
                  style={styles.presetChip}
                >
                  <Text style={styles.presetText}>+${preset}</Text>
                </Pressable>
              ))}
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Text style={styles.label}>Note (optional)</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={`e.g., Lunch, Latte, Bus pass`}
              placeholderTextColor={COLORS.textMuted}
              maxLength={50}
              returnKeyType="done"
              style={styles.textInput}
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((item) => {
                const selected = category === item.id;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setCategory(item.id)}
                    style={[
                      styles.categoryOption,
                      selected && {
                        backgroundColor: item.tint,
                        borderColor: item.color,
                      },
                    ]}
                  >
                    <Text style={styles.categoryEmoji}>{item.emoji}</Text>
                    <Text
                      style={[
                        styles.categoryLabel,
                        selected && { color: item.color, fontWeight: '700' },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <Pressable onPress={handleSubmit} style={styles.saveButton}>
            <Text style={styles.saveButtonText}>
              {editingExpense ? 'Save Changes' : 'Add Expense'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
    maxHeight: '88%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  heading: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cancelLink: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 8,
    marginTop: 10,
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  currencyPrefix: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textSecondary,
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.textPrimary,
    paddingVertical: 2,
  },
  presetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  presetChip: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  presetText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
  },
  textInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  categoryOption: {
    width: '31%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  saveButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
