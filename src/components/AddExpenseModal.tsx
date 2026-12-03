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
import {
  COLORS,
  CUSTOM_CATEGORY_EMOJIS,
  CUSTOM_CATEGORY_PALETTES,
  FALLBACK_CATEGORY,
} from '../constants/categories';
import { CategoryMeta, Expense, ExpenseCategory } from '../types/expense';

interface AddExpenseModalProps {
  visible: boolean;
  editingExpense: Expense | null;
  categories: CategoryMeta[];
  onAddCategory: (category: CategoryMeta) => CategoryMeta;
  onDeleteCategory: (categoryId: string) => void;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    amount: number;
    category: ExpenseCategory;
  }) => void;
}

const QUICK_AMOUNTS = [50, 100, 200, 500, 1000];

export function AddExpenseModal({
  visible,
  editingExpense,
  categories,
  onAddCategory,
  onDeleteCategory,
  onClose,
  onSave,
}: AddExpenseModalProps) {
  const [amountText, setAmountText] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [error, setError] = useState('');

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmoji, setCustomEmoji] = useState(CUSTOM_CATEGORY_EMOJIS[0]);
  const [customPaletteIndex, setCustomPaletteIndex] = useState(0);
  const [customError, setCustomError] = useState('');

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
    setShowCustomForm(false);
    setCustomName('');
    setCustomEmoji(CUSTOM_CATEGORY_EMOJIS[0]);
    setCustomPaletteIndex(0);
    setCustomError('');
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

  const handleCreateCustomCategory = () => {
    const trimmed = customName.trim();
    if (!trimmed) {
      setCustomError('Enter a category name');
      return;
    }

    const palette =
      CUSTOM_CATEGORY_PALETTES[customPaletteIndex] ?? CUSTOM_CATEGORY_PALETTES[0];
    const slug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const created = onAddCategory({
      id: `custom-${slug || 'tag'}-${Date.now().toString(36)}`,
      label: trimmed,
      emoji: customEmoji,
      color: palette.color,
      tint: palette.tint,
      isCustom: true,
    });

    setCategory(created.id);
    setShowCustomForm(false);
    setCustomName('');
    setCustomError('');
  };

  const handleRemoveCustomCategory = (categoryId: string) => {
    onDeleteCategory(categoryId);
    if (category === categoryId) {
      setCategory(categories[0]?.id ?? 'food');
    }
  };

  const handleSubmit = () => {
    const parsedAmount = Number.parseFloat(amountText);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter an amount greater than ₹0.00');
      return;
    }

    const selectedMeta =
      categories.find((item) => item.id === category) ?? FALLBACK_CATEGORY;
    const cleanTitle = title.trim() || selectedMeta.label;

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
              <Text style={styles.currencyPrefix}>₹</Text>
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
                  <Text style={styles.presetText}>+₹{preset}</Text>
                </Pressable>
              ))}
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Text style={styles.label}>Note (optional)</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Chai, Lunch, Metro"
              placeholderTextColor={COLORS.textMuted}
              maxLength={50}
              returnKeyType="done"
              style={styles.textInput}
            />

            <View style={styles.categoryHeaderRow}>
              <Text style={styles.label}>Category</Text>
              <Pressable
                onPress={() => {
                  setShowCustomForm((prev) => !prev);
                  setCustomError('');
                }}
                hitSlop={8}
              >
                <Text style={styles.addCategoryToggle}>
                  {showCustomForm ? 'Close' : '+ Custom Category'}
                </Text>
              </Pressable>
            </View>

            {showCustomForm ? (
              <View style={styles.customCard}>
                <Text style={styles.customTitle}>New Preferred Category</Text>
                <TextInput
                  value={customName}
                  onChangeText={(text) => {
                    setCustomName(text);
                    if (customError) {
                      setCustomError('');
                    }
                  }}
                  placeholder="e.g., Gym, Pets, Recharge"
                  placeholderTextColor={COLORS.textMuted}
                  maxLength={20}
                  style={styles.customInput}
                />

                <View style={styles.pickerRow}>
                  {CUSTOM_CATEGORY_EMOJIS.map((emoji) => (
                    <Pressable
                      key={emoji}
                      onPress={() => setCustomEmoji(emoji)}
                      style={[
                        styles.emojiOption,
                        customEmoji === emoji && styles.emojiOptionActive,
                      ]}
                    >
                      <Text style={styles.emojiOptionText}>{emoji}</Text>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.pickerRow}>
                  {CUSTOM_CATEGORY_PALETTES.map((palette, index) => (
                    <Pressable
                      key={palette.color}
                      onPress={() => setCustomPaletteIndex(index)}
                      style={[
                        styles.colorOption,
                        { backgroundColor: palette.color },
                        customPaletteIndex === index && styles.colorOptionActive,
                      ]}
                    />
                  ))}
                </View>

                {customError ? (
                  <Text style={styles.errorText}>{customError}</Text>
                ) : null}

                <Pressable
                  onPress={handleCreateCustomCategory}
                  style={styles.createCategoryButton}
                >
                  <Text style={styles.createCategoryText}>Save Category</Text>
                </Pressable>
              </View>
            ) : null}

            <View style={styles.categoryGrid}>
              {categories.map((item) => {
                const selected = category === item.id;
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.categoryOption,
                      selected && {
                        backgroundColor: item.tint,
                        borderColor: item.color,
                      },
                    ]}
                  >
                    <Pressable
                      onPress={() => setCategory(item.id)}
                      style={styles.categorySelectArea}
                    >
                      <Text style={styles.categoryEmoji}>{item.emoji}</Text>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.categoryLabel,
                          selected && { color: item.color, fontWeight: '700' },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                    {item.isCustom ? (
                      <Pressable
                        onPress={() => handleRemoveCustomCategory(item.id)}
                        hitSlop={8}
                        style={styles.removeCustomBtn}
                        accessibilityLabel={`Delete ${item.label} category`}
                      >
                        <Text style={styles.removeCustomText}>×</Text>
                      </Pressable>
                    ) : null}
                  </View>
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
  categoryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  addCategoryToggle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.accent,
  },
  customCard: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    gap: 10,
  },
  customTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  customInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  pickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emojiOption: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emojiOptionActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
  },
  emojiOptionText: {
    fontSize: 16,
  },
  colorOption: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionActive: {
    borderColor: COLORS.primary,
    transform: [{ scale: 1.12 }],
  },
  createCategoryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  createCategoryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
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
    borderRadius: 14,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
  },
  categorySelectArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
  },
  categoryEmoji: {
    fontSize: 15,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  removeCustomBtn: {
    paddingLeft: 4,
    paddingVertical: 4,
  },
  removeCustomText: {
    fontSize: 16,
    lineHeight: 16,
    fontWeight: '700',
    color: COLORS.textMuted,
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
