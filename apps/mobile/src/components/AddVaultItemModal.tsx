import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { X, Check } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

interface AddVaultItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  type: 'account' | 'card' | 'income' | 'loan';
  onAddAccount: (acc: { bankName: string; type: string; balance: number; accountNumber: string }) => void;
  onAddCard: (card: { cardName: string; bankName: string; cardType: string; creditLimit: number; currentBalance: number; lastFour: string }) => void;
  onAddIncome: (inc: { source: string; amount: number; frequency: string; category: string }) => void;
  onAddLoan: (loan: { bankName: string; loanName: string; outstandingBalance: number; monthlyEmi: number; interestRate: number }) => void;
}

export const AddVaultItemModal: React.FC<AddVaultItemModalProps> = ({
  isOpen,
  onClose,
  currency,
  type,
  onAddAccount,
  onAddCard,
  onAddIncome,
  onAddLoan,
}) => {
  // Form fields
  const [name, setName] = useState('');
  const [secondaryName, setSecondaryName] = useState('');
  const [amount, setAmount] = useState('');
  const [limit, setLimit] = useState('');
  const [extra, setExtra] = useState('');

  const resetFields = () => {
    setName('');
    setSecondaryName('');
    setAmount('');
    setLimit('');
    setExtra('');
  };

  const handleSubmit = () => {
    const numAmount = parseFloat(amount) || 0;

    if (!name.trim()) {
      Alert.alert('Required', 'Please enter a name/title.');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (type === 'account') {
      onAddAccount({
        bankName: name.trim(),
        type: secondaryName.trim() || 'Checking',
        balance: numAmount,
        accountNumber: extra.trim() || '1234',
      });
    } else if (type === 'card') {
      onAddCard({
        cardName: name.trim(),
        bankName: secondaryName.trim() || 'Bank',
        cardType: 'Credit',
        creditLimit: parseFloat(limit) || 50000,
        currentBalance: numAmount,
        lastFour: extra.trim() || '1234',
      });
    } else if (type === 'income') {
      onAddIncome({
        source: name.trim(),
        amount: numAmount,
        frequency: secondaryName.trim() || 'Monthly',
        category: 'Salary',
      });
    } else if (type === 'loan') {
      onAddLoan({
        bankName: secondaryName.trim() || 'Bank',
        loanName: name.trim(),
        outstandingBalance: numAmount,
        monthlyEmi: parseFloat(limit) || 2500,
        interestRate: parseFloat(extra) || 9.5,
      });
    }

    resetFields();
    onClose();
  };

  const getTitle = () => {
    switch (type) {
      case 'account':
        return 'Add Bank Account';
      case 'card':
        return 'Add Payment Card';
      case 'income':
        return 'Add Income Stream';
      case 'loan':
        return 'Add Bank Loan';
    }
  };

  return (
    <Modal visible={isOpen} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <View style={styles.modalCard}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>{getTitle()}</Text>
            <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
              <X size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>
              {type === 'account' ? 'Bank Name' : type === 'card' ? 'Card Label' : type === 'income' ? 'Income Source' : 'Loan Title'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={type === 'account' ? 'e.g. Standard Chartered' : type === 'card' ? 'e.g. Sapphire Preferred' : type === 'income' ? 'e.g. Primary Job' : 'e.g. Home Mortgage'}
              placeholderTextColor="#475569"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>
              {type === 'account' ? 'Account Type (Checking, Savings)' : type === 'card' ? 'Issuing Bank' : type === 'income' ? 'Frequency (Monthly, Bi-Weekly)' : 'Lender Bank'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={type === 'account' ? 'e.g. Savings' : type === 'card' ? 'e.g. Chase' : type === 'income' ? 'e.g. Monthly' : 'e.g. HSBC'}
              placeholderTextColor="#475569"
              value={secondaryName}
              onChangeText={setSecondaryName}
            />

            <Text style={styles.label}>
              {type === 'account' ? `Current Balance (${currency})` : type === 'card' ? `Current Spent Balance (${currency})` : type === 'income' ? `Amount per cycle (${currency})` : `Outstanding Principal (${currency})`}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 15000"
              placeholderTextColor="#475569"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />

            {type === 'card' && (
              <>
                <Text style={styles.label}>Credit Limit ({currency})</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 50000"
                  placeholderTextColor="#475569"
                  value={limit}
                  onChangeText={setLimit}
                  keyboardType="numeric"
                />
              </>
            )}

            {type === 'loan' && (
              <>
                <Text style={styles.label}>Monthly EMI ({currency})</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 3500"
                  placeholderTextColor="#475569"
                  value={limit}
                  onChangeText={setLimit}
                  keyboardType="numeric"
                />
              </>
            )}

            <Text style={styles.label}>
              {type === 'card' || type === 'account' ? 'Last 4 Digits' : type === 'loan' ? 'Annual Interest Rate %' : 'Notes'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={type === 'card' || type === 'account' ? 'e.g. 4821' : type === 'loan' ? 'e.g. 8.5' : 'Optional notes'}
              placeholderTextColor="#475569"
              value={extra}
              onChangeText={setExtra}
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit} activeOpacity={0.85}>
              <Check size={18} color="#020617" />
              <Text style={styles.saveBtnText}>Save to Cloud Vault</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.75)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#020617',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    height: 48,
    color: '#F8FAFC',
    fontSize: 14,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 24,
    marginBottom: 20,
    gap: 8,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#020617',
  },
});
