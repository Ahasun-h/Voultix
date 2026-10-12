import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import {
  X,
  Check,
  Plus,
  Store,
  Calendar,
  Tag,
  CreditCard,
  Landmark,
  AlertTriangle,
  ChevronDown,
  TrendingDown,
  TrendingUp,
  FileText,
  Briefcase,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { BankAccount, PaymentCard, BudgetItem } from '@workspace/shared';

export interface AddTransactionPayload {
  type: 'expense' | 'income';
  transactionType?: 'expense' | 'cash_withdrawal' | 'credit_card_payment' | 'loan_payment';
  merchant: string;
  amount: number;
  category: string;
  paymentMethod: string;
  accountId?: string;
  cardId?: string;
  date: string;
  taxAmount?: number;
  notes?: string;
}

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  initialType?: 'expense' | 'income';
  accounts?: BankAccount[];
  cards?: PaymentCard[];
  budgetItems?: BudgetItem[];
  onAddTransaction: (tx: AddTransactionPayload) => void;
}

const DEFAULT_EXPENSE_CATEGORIES = [
  'House Monthly Expences',
  'Groceries',
  'Food & Dining',
  'House Rent',
  'Electricity & Bills',
  'Travel',
  'Healthcare',
  'Shopping',
  'Entertainment',
  'Savings',
  'Investments',
  'Other',
];

const DEFAULT_INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investment',
  'Business',
  'Rental',
  'Gift',
  'Dividend',
  'Other',
];

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  currency,
  initialType = 'expense',
  accounts = [],
  cards = [],
  budgetItems = [],
  onAddTransaction,
}) => {
  const [txType, setTxType] = useState<'expense' | 'income'>(initialType);
  const [subType, setSubType] = useState<'expense' | 'cash_withdrawal' | 'credit_card_payment' | 'loan_payment'>('expense');
  const [merchant, setMerchant] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('House Monthly Expences');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [selectedCardId, setSelectedCardId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('Main Checking Account');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [taxAmount, setTaxAmount] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Picker modals for Category and Payment Account
  const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState<boolean>(false);
  const [isAccountPickerOpen, setIsAccountPickerOpen] = useState<boolean>(false);

  // Dynamic Categories from Auth User's Budgets (Web Parity Requirement)
  const userBudgetCategories = useMemo(() => {
    if (budgetItems && budgetItems.length > 0) {
      const cats = budgetItems.map((b) => b.category).filter(Boolean);
      // deduplicate
      const unique = Array.from(new Set(cats));
      return unique;
    }
    return DEFAULT_EXPENSE_CATEGORIES;
  }, [budgetItems]);

  const incomeCategories = DEFAULT_INCOME_CATEGORIES;

  // Selected Category Budget Metric
  const currentBudgetItem = useMemo(() => {
    if (!budgetItems || budgetItems.length === 0) return null;
    return budgetItems.find((b) => b.category.toLowerCase() === category.toLowerCase()) || null;
  }, [budgetItems, category]);

  const budgetLimit = currentBudgetItem?.estimated || 0;
  const spentSoFar = currentBudgetItem?.actual || 0;
  const remainingBudget = Math.max(0, budgetLimit - spentSoFar);
  const isOverBudget = spentSoFar >= budgetLimit && budgetLimit > 0;

  // Selected Payment Account details
  const selectedPaymentAccount = useMemo(() => {
    if (selectedAccountId) {
      return accounts.find((a) => a.id === selectedAccountId) || null;
    }
    return accounts[0] || null;
  }, [accounts, selectedAccountId]);

  const selectedCard = useMemo(() => {
    if (selectedCardId) {
      return cards.find((c) => c.id === selectedCardId) || null;
    }
    return null;
  }, [cards, selectedCardId]);

  // Sync state on modal open
  useEffect(() => {
    if (isOpen) {
      setTxType(initialType);
      setSubType('expense');
      setMerchant('');
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      setTaxAmount('');
      setNotes('');

      // Default category from user budget items
      if (initialType === 'income') {
        setCategory(incomeCategories[0] || 'Salary');
      } else {
        const defaultCat = userBudgetCategories[0] || 'House Monthly Expences';
        setCategory(defaultCat);
      }

      // Default payment account
      if (accounts.length > 0) {
        setSelectedAccountId(accounts[0].id);
        setSelectedCardId('');
        setPaymentMethod(accounts[0].name || accounts[0].bankName || 'Primary Account');
      } else if (cards.length > 0) {
        setSelectedAccountId('');
        setSelectedCardId(cards[0].id);
        setPaymentMethod(cards[0].name || cards[0].bank || 'Card');
      } else {
        setSelectedAccountId('');
        setSelectedCardId('');
        setPaymentMethod('Cash (no linked account)');
      }
    }
  }, [isOpen, initialType, accounts, cards, userBudgetCategories]);

  const handleSwitchType = (type: 'expense' | 'income') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTxType(type);
    if (type === 'income') {
      setCategory('Salary');
    } else {
      setCategory(userBudgetCategories[0] || 'House Monthly Expences');
    }
  };

  const handleSelectCategory = (cat: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCategory(cat);
    setIsCategoryPickerOpen(false);
  };

  const handleSelectAccount = (acc: BankAccount) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedAccountId(acc.id);
    setSelectedCardId('');
    setPaymentMethod(acc.name || acc.bankName || 'Bank Account');
    setIsAccountPickerOpen(false);
  };

  const handleSelectCard = (card: PaymentCard) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedCardId(card.id);
    setSelectedAccountId('');
    setPaymentMethod(`${card.name || card.bank || 'Card'} (${card.cardType})`);
    setIsAccountPickerOpen(false);
  };

  const handleSelectCash = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedAccountId('');
    setSelectedCardId('');
    setPaymentMethod('Cash (no linked account)');
    setIsAccountPickerOpen(false);
  };

  const numAmount = parseFloat(amount) || 0;
  const isValid = merchant.trim().length > 0 && numAmount > 0;

  const handleSubmit = () => {
    if (!isValid) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Incomplete Information',
        'Please enter a valid merchant name and an amount greater than 0.'
      );
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    onAddTransaction({
      type: txType,
      transactionType: txType === 'expense' ? subType : undefined,
      merchant: merchant.trim(),
      amount: numAmount,
      category,
      paymentMethod,
      accountId: selectedAccountId || undefined,
      cardId: selectedCardId || undefined,
      date,
      taxAmount: taxAmount ? parseFloat(taxAmount) : undefined,
      notes: notes.trim() || undefined,
    });

    onClose();
  };

  return (
    <Modal visible={isOpen} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <View style={styles.modalCard}>
          {/* 1. Modal Header matching Web */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <View
                style={[
                  styles.headerIconCircle,
                  txType === 'income' ? styles.headerIconCircleGreen : styles.headerIconCircleRose,
                ]}
              >
                {txType === 'income' ? (
                  <TrendingUp size={20} color="#10B981" />
                ) : (
                  <Plus size={20} color="#F43F5E" />
                )}
              </View>
              <View>
                <Text style={styles.headerTitle}>
                  {txType === 'expense' ? 'Record Expense' : 'Record Income Stream'}
                </Text>
                <Text style={styles.headerSubtitle}>
                  {txType === 'expense'
                    ? 'Log money spent or outflow'
                    : 'Log incoming cash or deposit'}
                </Text>
              </View>
            </View>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {/* 2. Top Sub-Type Pills (Purchase / ATM Cash / Card Bill / Loan EMI) */}
            {txType === 'expense' && (
              <View style={styles.subTypeRow}>
                {[
                  { id: 'expense', label: 'Purchase' },
                  { id: 'cash_withdrawal', label: 'ATM Cash' },
                  { id: 'credit_card_payment', label: 'Card Bill' },
                  { id: 'loan_payment', label: 'Loan / EMI' },
                ].map((st) => {
                  const isActive = subType === st.id;
                  return (
                    <TouchableOpacity
                      key={st.id}
                      style={[styles.subTypePill, isActive && styles.subTypePillActive]}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setSubType(st.id as any);
                      }}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[styles.subTypePillText, isActive && styles.subTypePillTextActive]}
                      >
                        {st.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* 3. Segmented Type Toggle (Expense vs Income) */}
            <View style={styles.typeSegment}>
              <TouchableOpacity
                style={[styles.typeBtn, txType === 'expense' && styles.typeBtnActiveExpense]}
                onPress={() => handleSwitchType('expense')}
                activeOpacity={0.8}
              >
                <TrendingDown
                  size={15}
                  color={txType === 'expense' ? '#F43F5E' : '#64748B'}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[styles.typeBtnText, txType === 'expense' && styles.typeBtnTextActiveExpense]}
                >
                  Expense (Money Out)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.typeBtn, txType === 'income' && styles.typeBtnActiveIncome]}
                onPress={() => handleSwitchType('income')}
                activeOpacity={0.8}
              >
                <TrendingUp
                  size={15}
                  color={txType === 'income' ? '#10B981' : '#64748B'}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[styles.typeBtnText, txType === 'income' && styles.typeBtnTextActiveIncome]}
                >
                  Income (Money In)
                </Text>
              </TouchableOpacity>
            </View>

            {/* 4. Form Fields Grid */}
            <View style={styles.fieldsGrid}>
              {/* Row 1: Merchant / Vendor and Date */}
              <View style={styles.fieldRow}>
                {/* Merchant / Vendor */}
                <View style={styles.fieldCol}>
                  <Text style={styles.fieldLabel}>
                    {txType === 'expense' ? 'Merchant / Store / Vendor' : 'Employer / Client / Payer'}
                  </Text>
                  <View style={styles.inputWrapper}>
                    {txType === 'expense' ? (
                      <Store size={16} color="#64748B" style={styles.inputIcon} />
                    ) : (
                      <Briefcase size={16} color="#64748B" style={styles.inputIcon} />
                    )}
                    <TextInput
                      style={styles.input}
                      placeholder={
                        txType === 'expense' ? "e.g. Nature's Basket" : 'e.g. Acme Corp / Client'
                      }
                      placeholderTextColor="#475569"
                      value={merchant}
                      onChangeText={setMerchant}
                    />
                  </View>
                </View>

                {/* Date */}
                <View style={styles.fieldCol}>
                  <Text style={styles.fieldLabel}>Transaction Date</Text>
                  <View style={styles.inputWrapper}>
                    <Calendar size={16} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor="#475569"
                      value={date}
                      onChangeText={setDate}
                    />
                  </View>
                </View>
              </View>

              {/* Row 2: Total Amount & Expense Budget Category */}
              <View style={styles.fieldRow}>
                {/* Total Amount */}
                <View style={styles.fieldCol}>
                  <View style={styles.labelWithRequired}>
                    <Text style={styles.fieldLabel}>Total Amount ({currency}) *</Text>
                    {numAmount <= 0 && <Text style={styles.requiredBadge}>Required</Text>}
                  </View>
                  <View style={styles.amountInputWrapper}>
                    <View style={styles.currencyPrefixBox}>
                      <Text style={styles.currencyPrefixText}>{currency}</Text>
                    </View>
                    <TextInput
                      style={styles.amountInput}
                      placeholder="0.00"
                      placeholderTextColor="#475569"
                      value={amount}
                      onChangeText={setAmount}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                {/* Expense Budget Category (Derived from Auth User's Budgets) */}
                <View style={styles.fieldCol}>
                  <Text style={styles.fieldLabel}>Expense Budget Category *</Text>
                  <TouchableOpacity
                    style={styles.dropdownButton}
                    onPress={() => setIsCategoryPickerOpen(true)}
                    activeOpacity={0.8}
                  >
                    <Tag size={16} color="#64748B" style={styles.inputIcon} />
                    <Text style={styles.dropdownValue} numberOfLines={1}>
                      {category}
                    </Text>
                    <ChevronDown size={16} color="#94A3B8" />
                  </TouchableOpacity>

                  {/* Live Budget Capacity Indicator underneath category */}
                  {txType === 'expense' && currentBudgetItem && (
                    <View style={styles.budgetStatusStrip}>
                      <Text style={styles.budgetStatusText} numberOfLines={1}>
                        Budget: <Text style={styles.budgetStatusBold}>{currency}{budgetLimit.toLocaleString()}</Text>
                        <Text style={styles.budgetStatusDot}> · </Text>
                        Spent: <Text style={styles.budgetStatusBold}>{currency}{spentSoFar.toLocaleString()}</Text>
                      </Text>
                      <View
                        style={[
                          styles.budgetBadge,
                          isOverBudget
                            ? styles.budgetBadgeRose
                            : remainingBudget <= budgetLimit * 0.2
                            ? styles.budgetBadgeAmber
                            : styles.budgetBadgeEmerald,
                        ]}
                      >
                        <Text
                          style={[
                            styles.budgetBadgeText,
                            isOverBudget
                              ? styles.budgetBadgeTextRose
                              : remainingBudget <= budgetLimit * 0.2
                              ? styles.budgetBadgeTextAmber
                              : styles.budgetBadgeTextEmerald,
                          ]}
                        >
                          {isOverBudget ? '⚠️ ৳0 left' : `${currency}${remainingBudget.toLocaleString()} left`}
                        </Text>
                      </View>
                    </View>
                  )}
                </View>
              </View>

              {/* Row 3: Tax / VAT & Payment Method (Account) */}
              <View style={styles.fieldRow}>
                {/* Tax / VAT */}
                <View style={styles.fieldCol}>
                  <Text style={styles.fieldLabel}>Tax / GST / VAT ({currency})</Text>
                  <View style={styles.amountInputWrapper}>
                    <View style={styles.currencyPrefixBox}>
                      <Text style={styles.currencyPrefixText}>{currency}</Text>
                    </View>
                    <TextInput
                      style={styles.amountInput}
                      placeholder="0.00"
                      placeholderTextColor="#475569"
                      value={taxAmount}
                      onChangeText={setTaxAmount}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                {/* Payment Method (Account) */}
                <View style={styles.fieldCol}>
                  <Text style={styles.fieldLabel}>Payment Method (Account)</Text>
                  <TouchableOpacity
                    style={styles.dropdownButton}
                    onPress={() => setIsAccountPickerOpen(true)}
                    activeOpacity={0.8}
                  >
                    <CreditCard size={16} color="#64748B" style={styles.inputIcon} />
                    <Text style={styles.dropdownValue} numberOfLines={1}>
                      {paymentMethod}
                    </Text>
                    <ChevronDown size={16} color="#94A3B8" />
                  </TouchableOpacity>

                  {/* Available balance helper text */}
                  {selectedPaymentAccount ? (
                    <Text style={styles.accountBalanceHelper}>
                      Available balance: {currency}{Math.round(selectedPaymentAccount.balance || 0).toLocaleString()} — deducted on confirm.
                    </Text>
                  ) : selectedCard ? (
                    <Text style={styles.accountBalanceHelper}>
                      {selectedCard.cardType === 'Credit'
                        ? `Dues: ${currency}${Math.round(selectedCard.currentBalance || 0).toLocaleString()} — credit card dues will increase.`
                        : `Available balance: ${currency}${Math.round(selectedCard.currentBalance || 0).toLocaleString()} — debited on confirm.`}
                    </Text>
                  ) : (
                    <Text style={styles.accountBalanceHelper}>
                      Cash payment — no bank balance will be deducted.
                    </Text>
                  )}
                </View>
              </View>

              {/* Row 4: Notes */}
              <View style={styles.fieldColFull}>
                <Text style={styles.fieldLabel}>Notes</Text>
                <View style={styles.inputWrapper}>
                  <FileText size={16} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Optional note for this record"
                    placeholderTextColor="#475569"
                    value={notes}
                    onChangeText={setNotes}
                  />
                </View>
              </View>
            </View>

            {/* 5. Footer matching Web screenshot */}
            <View style={styles.modalFooter}>
              <View style={styles.footerStatus}>
                {isValid ? (
                  <Text style={styles.footerStatusSuccess} numberOfLines={1}>
                    Will log <Text style={styles.boldText}>{currency}{numAmount.toLocaleString()}</Text> as{' '}
                    <Text style={styles.boldText}>{txType.toUpperCase()}</Text> in{' '}
                    <Text style={styles.boldText}>{category}</Text>
                  </Text>
                ) : (
                  <View style={styles.warningRow}>
                    <AlertTriangle size={14} color="#F59E0B" />
                    <Text style={styles.warningText}>Complete amount and category to finalize</Text>
                  </View>
                )}
              </View>

              <View style={styles.footerBtnGroup}>
                <TouchableOpacity onPress={onClose} style={styles.cancelBtn} activeOpacity={0.7}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.confirmBtn, !isValid && styles.confirmBtnDisabled]}
                  onPress={handleSubmit}
                  disabled={!isValid}
                  activeOpacity={0.85}
                >
                  <Check size={16} color={isValid ? '#020617' : '#64748B'} />
                  <Text
                    style={[styles.confirmBtnText, !isValid && styles.confirmBtnTextDisabled]}
                  >
                    {txType === 'expense'
                      ? 'Confirm & Record Expense'
                      : 'Confirm & Record Income'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>

        {/* Category Picker Sub-Modal */}
        <Modal visible={isCategoryPickerOpen} transparent animationType="fade">
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerCard}>
              <View style={styles.pickerHeader}>
                <Text style={styles.pickerTitle}>Select Budget Category</Text>
                <TouchableOpacity onPress={() => setIsCategoryPickerOpen(false)}>
                  <X size={18} color="#94A3B8" />
                </TouchableOpacity>
              </View>
              <ScrollView style={{ maxHeight: 340 }}>
                {(txType === 'expense' ? userBudgetCategories : incomeCategories).map((cat) => {
                  const isSelected = category === cat;
                  const item = budgetItems.find((b) => b.category.toLowerCase() === cat.toLowerCase());
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.pickerItem, isSelected && styles.pickerItemActive]}
                      onPress={() => handleSelectCategory(cat)}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.pickerItemText, isSelected && styles.pickerItemTextActive]}>
                          {cat}
                        </Text>
                        {item && txType === 'expense' && (
                          <Text style={styles.pickerItemSub}>
                            Budget: {currency}{item.estimated?.toLocaleString()} · Spent: {currency}{item.actual?.toLocaleString()}
                          </Text>
                        )}
                      </View>
                      {isSelected && <Check size={16} color="#10B981" />}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Account Picker Sub-Modal */}
        <Modal visible={isAccountPickerOpen} transparent animationType="fade">
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerCard}>
              <View style={styles.pickerHeader}>
                <Text style={styles.pickerTitle}>Select Payment Account</Text>
                <TouchableOpacity onPress={() => setIsAccountPickerOpen(false)}>
                  <X size={18} color="#94A3B8" />
                </TouchableOpacity>
              </View>
              <ScrollView style={{ maxHeight: 340 }}>
                {accounts.map((acc) => {
                  const isSelected = selectedAccountId === acc.id;
                  return (
                    <TouchableOpacity
                      key={acc.id}
                      style={[styles.pickerItem, isSelected && styles.pickerItemActive]}
                      onPress={() => handleSelectAccount(acc)}
                    >
                      <Landmark size={18} color={isSelected ? '#10B981' : '#94A3B8'} style={{ marginRight: 10 }} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.pickerItemText, isSelected && styles.pickerItemTextActive]}>
                          {acc.name || acc.bankName || 'Bank Account'}
                        </Text>
                        <Text style={styles.pickerItemSub}>
                          Available: {currency}{Math.round(acc.balance || 0).toLocaleString()}
                        </Text>
                      </View>
                      {isSelected && <Check size={16} color="#10B981" />}
                    </TouchableOpacity>
                  );
                })}

                {cards.map((card) => {
                  const isSelected = selectedCardId === card.id;
                  return (
                    <TouchableOpacity
                      key={card.id}
                      style={[styles.pickerItem, isSelected && styles.pickerItemActive]}
                      onPress={() => handleSelectCard(card)}
                    >
                      <CreditCard size={18} color={isSelected ? '#38BDF8' : '#94A3B8'} style={{ marginRight: 10 }} />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.pickerItemText, isSelected && styles.pickerItemTextActive]}>
                          {card.name || card.bank || 'Card'} ({card.cardType})
                        </Text>
                        <Text style={styles.pickerItemSub}>
                          {card.cardType === 'Credit' ? 'Dues: ' : 'Balance: '}{currency}{Math.round(card.currentBalance || 0).toLocaleString()}
                        </Text>
                      </View>
                      {isSelected && <Check size={16} color="#38BDF8" />}
                    </TouchableOpacity>
                  );
                })}

                <TouchableOpacity
                  style={[styles.pickerItem, !selectedAccountId && !selectedCardId && styles.pickerItemActive]}
                  onPress={handleSelectCash}
                >
                  <Briefcase size={18} color={!selectedAccountId && !selectedCardId ? '#10B981' : '#94A3B8'} style={{ marginRight: 10 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.pickerItemText, !selectedAccountId && !selectedCardId && styles.pickerItemTextActive]}>
                      Cash (no linked account)
                    </Text>
                    <Text style={styles.pickerItemSub}>Physical cash outflow</Text>
                  </View>
                  {!selectedAccountId && !selectedCardId && <Check size={16} color="#10B981" />}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.8)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 32 : 20,
    maxHeight: '94%',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIconCircleRose: {
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.3)',
  },
  headerIconCircleGreen: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 1,
  },
  closeBtn: {
    padding: 6,
    backgroundColor: '#1E293B',
    borderRadius: 10,
  },
  scrollBody: {
    paddingBottom: 20,
  },

  // Sub-Type Pills
  subTypeRow: {
    flexDirection: 'row',
    backgroundColor: '#020617',
    borderRadius: 12,
    padding: 3,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 4,
  },
  subTypePill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subTypePillActive: {
    backgroundColor: '#1E293B',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  subTypePillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  subTypePillTextActive: {
    color: '#F43F5E',
    fontWeight: '800',
  },

  // Type Segmented Toggle
  typeSegment: {
    flexDirection: 'row',
    backgroundColor: '#020617',
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 6,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
  },
  typeBtnActiveExpense: {
    backgroundColor: 'rgba(244, 63, 94, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.4)',
  },
  typeBtnActiveIncome: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  typeBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  typeBtnTextActiveExpense: {
    color: '#F43F5E',
    fontWeight: '800',
  },
  typeBtnTextActiveIncome: {
    color: '#10B981',
    fontWeight: '800',
  },

  // Form Grid
  fieldsGrid: {
    gap: 14,
  },
  fieldRow: {
    flexDirection: 'column',
    gap: 14,
  },
  fieldCol: {
    flex: 1,
  },
  fieldColFull: {
    width: '100%',
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  labelWithRequired: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  requiredBadge: {
    fontSize: 9,
    fontWeight: '700',
    color: '#F59E0B',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingHorizontal: 12,
    height: 46,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
  },

  // Amount Input
  amountInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    overflow: 'hidden',
    height: 46,
  },
  currencyPrefixBox: {
    width: 44,
    height: '100%',
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#334155',
  },
  currencyPrefixText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  amountInput: {
    flex: 1,
    paddingHorizontal: 12,
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },

  // Dropdown Button
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingHorizontal: 12,
    height: 46,
  },
  dropdownValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#F8FAFC',
  },

  // Live Budget Status Strip underneath category
  budgetStatusStrip: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  budgetStatusText: {
    fontSize: 11,
    color: '#94A3B8',
    flex: 1,
    marginRight: 6,
  },
  budgetStatusBold: {
    color: '#F8FAFC',
    fontWeight: '700',
  },
  budgetStatusDot: {
    color: '#64748B',
  },
  budgetBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  budgetBadgeEmerald: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  budgetBadgeAmber: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  budgetBadgeRose: {
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.3)',
  },
  budgetBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  budgetBadgeTextEmerald: {
    color: '#10B981',
  },
  budgetBadgeTextAmber: {
    color: '#F59E0B',
  },
  budgetBadgeTextRose: {
    color: '#F43F5E',
  },

  // Payment Account balance helper
  accountBalanceHelper: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 5,
    paddingHorizontal: 2,
  },

  // Footer
  modalFooter: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    gap: 12,
  },
  footerStatus: {
    minHeight: 20,
    justifyContent: 'center',
  },
  footerStatusSuccess: {
    fontSize: 11,
    color: '#94A3B8',
  },
  boldText: {
    color: '#F8FAFC',
    fontWeight: '800',
  },
  warningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  warningText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F59E0B',
  },
  footerBtnGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  cancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#94A3B8',
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    gap: 6,
    shadowColor: '#10B981',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3,
  },
  confirmBtnDisabled: {
    backgroundColor: '#1E293B',
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#020617',
  },
  confirmBtnTextDisabled: {
    color: '#64748B',
  },

  // Picker Modal Sheet
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  pickerCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  pickerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 6,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  pickerItemActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  pickerItemText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#94A3B8',
  },
  pickerItemTextActive: {
    color: '#F8FAFC',
  },
  pickerItemSub: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
});
