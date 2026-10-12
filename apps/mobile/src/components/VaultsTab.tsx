import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Wallet,
  CreditCard,
  Landmark,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Trash2,
  HandCoins,
} from 'lucide-react-native';
import {
  BankAccount,
  PaymentCard,
  IncomeRecord,
  BankLoan,
  MoneyLentRecord,
} from '@workspace/shared';

interface VaultsTabProps {
  currency: string;
  accounts: BankAccount[];
  cards: PaymentCard[];
  incomes: IncomeRecord[];
  bankLoans: BankLoan[];
  moneyLent: MoneyLentRecord[];
  onAddAccount: () => void;
  onDeleteAccount: (id: string) => void;
  onAddCard: () => void;
  onDeleteCard: (id: string) => void;
  onAddIncome: () => void;
  onDeleteIncome: (id: string) => void;
  onAddLoan: () => void;
  onDeleteLoan: (id: string) => void;
}

export const VaultsTab: React.FC<VaultsTabProps> = ({
  currency,
  accounts,
  cards,
  incomes,
  bankLoans,
  moneyLent,
  onAddAccount,
  onDeleteAccount,
  onAddCard,
  onDeleteCard,
  onAddIncome,
  onDeleteIncome,
  onAddLoan,
  onDeleteLoan,
}) => {
  const [selectedSubTab, setSelectedSubTab] = useState<'accounts' | 'incomes' | 'loans'>('accounts');

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#020617' }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Sub Tabs */}
      <View style={styles.subTabRow}>
        <TouchableOpacity
          style={[styles.subTab, selectedSubTab === 'accounts' && styles.subTabActive]}
          onPress={() => setSelectedSubTab('accounts')}
          activeOpacity={0.7}
        >
          <Text style={[styles.subTabText, selectedSubTab === 'accounts' && styles.subTabTextActive]}>
            Accounts & Cards ({accounts.length + cards.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.subTab, selectedSubTab === 'incomes' && styles.subTabActive]}
          onPress={() => setSelectedSubTab('incomes')}
          activeOpacity={0.7}
        >
          <Text style={[styles.subTabText, selectedSubTab === 'incomes' && styles.subTabTextActive]}>
            Incomes ({incomes.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.subTab, selectedSubTab === 'loans' && styles.subTabActive]}
          onPress={() => setSelectedSubTab('loans')}
          activeOpacity={0.7}
        >
          <Text style={[styles.subTabText, selectedSubTab === 'loans' && styles.subTabTextActive]}>
            Debt & Loans ({bankLoans.length + moneyLent.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* 1. ACCOUNTS & CARDS VIEW */}
      {selectedSubTab === 'accounts' && (
        <View style={styles.tabSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Linked Bank Accounts</Text>
            <TouchableOpacity onPress={onAddAccount}>
              <Text style={styles.linkText}>+ Add Bank</Text>
            </TouchableOpacity>
          </View>

          {accounts.length === 0 ? (
            <View style={styles.emptyBox}>
              <Landmark size={24} color="#64748B" />
              <Text style={styles.emptyText}>No bank accounts synced. Tap + Add Bank.</Text>
            </View>
          ) : (
            accounts.map((acc) => (
              <View key={acc.id} style={styles.cardItem}>
                <View style={styles.cardIconBox}>
                  <Landmark size={20} color="#38BDF8" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{acc.bankName || acc.name}</Text>
                  <Text style={styles.cardSubtitle}>
                    {acc.type} • {acc.accountNumber ? `•••• ${acc.accountNumber.slice(-4)}` : 'Active'}
                  </Text>
                </View>
                <Text style={styles.balanceText}>{currency}{acc.balance.toLocaleString()}</Text>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => {
                    Alert.alert('Remove Account', `Disconnect ${acc.bankName || acc.name}?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Remove', style: 'destructive', onPress: () => onDeleteAccount(acc.id) },
                    ]);
                  }}
                >
                  <Trash2 size={16} color="#64748B" />
                </TouchableOpacity>
              </View>
            ))
          )}

          <View style={[styles.sectionHeader, { marginTop: 24 }]}>
            <Text style={styles.sectionTitle}>Payment & Credit Cards</Text>
            <TouchableOpacity onPress={onAddCard}>
              <Text style={styles.linkText}>+ Add Card</Text>
            </TouchableOpacity>
          </View>

          {cards.length === 0 ? (
            <View style={styles.emptyBox}>
              <CreditCard size={24} color="#64748B" />
              <Text style={styles.emptyText}>No cards registered. Tap + Add Card.</Text>
            </View>
          ) : (
            cards.map((card) => (
              <View key={card.id} style={styles.cardItem}>
                <View style={styles.cardIconBox}>
                  <CreditCard size={20} color="#A855F7" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{card.name || card.bank || 'Credit Card'}</Text>
                  <Text style={styles.cardSubtitle}>
                    {card.cardType || card.type || 'Card'} • •••• {card.last4 || (card.cardMask ? card.cardMask.replace(/[^0-9]/g, '') : '0000')}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', marginRight: 10 }}>
                  <Text style={styles.balanceText}>
                    {currency}{(card.currentBalance || 0).toLocaleString()}
                  </Text>
                  <Text style={styles.limitText}>
                    Limit: {currency}{(card.creditLimit || 0).toLocaleString()}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => {
                    Alert.alert('Remove Card', `Delete ${card.name || 'this card'}?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Remove', style: 'destructive', onPress: () => onDeleteCard(card.id) },
                    ]);
                  }}
                >
                  <Trash2 size={16} color="#64748B" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      )}

      {/* 2. INCOMES VIEW */}
      {selectedSubTab === 'incomes' && (
        <View style={styles.tabSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recurring & Direct Incomes</Text>
            <TouchableOpacity onPress={onAddIncome}>
              <Text style={styles.linkText}>+ Add Stream</Text>
            </TouchableOpacity>
          </View>

          {incomes.length === 0 ? (
            <View style={styles.emptyBox}>
              <ArrowDownLeft size={24} color="#64748B" />
              <Text style={styles.emptyText}>No income streams recorded. Tap + Add Stream.</Text>
            </View>
          ) : (
            incomes.map((inc) => (
              <View key={inc.id} style={styles.cardItem}>
                <View style={[styles.cardIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.12)' }]}>
                  <ArrowDownLeft size={20} color="#10B981" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{inc.sourceName}</Text>
                  <Text style={styles.cardSubtitle}>{inc.frequency} • {inc.date}</Text>
                </View>
                <Text style={[styles.balanceText, { color: '#10B981', marginRight: 10 }]}>
                  +{currency}{(inc.amount || 0).toLocaleString()}
                </Text>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => {
                    Alert.alert('Remove Stream', `Delete income from ${inc.sourceName}?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Remove', style: 'destructive', onPress: () => onDeleteIncome(inc.id) },
                    ]);
                  }}
                >
                  <Trash2 size={16} color="#64748B" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      )}

      {/* 3. LOANS VIEW */}
      {selectedSubTab === 'loans' && (
        <View style={styles.tabSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Bank Loans & EMIs</Text>
            <TouchableOpacity onPress={onAddLoan}>
              <Text style={styles.linkText}>+ Add Loan</Text>
            </TouchableOpacity>
          </View>

          {bankLoans.length === 0 ? (
            <View style={styles.emptyBox}>
              <ArrowUpRight size={24} color="#64748B" />
              <Text style={styles.emptyText}>No bank loans found.</Text>
            </View>
          ) : (
            bankLoans.map((loan) => (
              <View key={loan.id} style={styles.cardItem}>
                <View style={[styles.cardIconBox, { backgroundColor: 'rgba(244, 63, 94, 0.12)' }]}>
                  <ArrowUpRight size={20} color="#F43F5E" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{(loan.lender || 'Bank')} - {loan.loanName}</Text>
                  <Text style={styles.cardSubtitle}>
                    EMI: {currency}{loan.monthlyEmi}/mo • Rate: {loan.interestRate}%
                  </Text>
                </View>
                <Text style={[styles.balanceText, { color: '#F43F5E', marginRight: 10 }]}>
                  {currency}{(loan.outstandingBalance || 0).toLocaleString()}
                </Text>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => {
                    Alert.alert('Delete Loan', `Remove loan ${loan.loanName}?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => onDeleteLoan(loan.id) },
                    ]);
                  }}
                >
                  <Trash2 size={16} color="#64748B" />
                </TouchableOpacity>
              </View>
            ))
          )}

          {/* Money Lent to Others (Receivables) */}
          <View style={[styles.sectionHeader, { marginTop: 24 }]}>
            <Text style={styles.sectionTitle}>Money Lent (Receivables)</Text>
          </View>

          {moneyLent.length === 0 ? (
            <View style={styles.emptyBox}>
              <HandCoins size={24} color="#64748B" />
              <Text style={styles.emptyText}>No receivables currently owed to you.</Text>
            </View>
          ) : (
            moneyLent.map((m) => (
              <View key={m.id} style={styles.cardItem}>
                <View style={[styles.cardIconBox, { backgroundColor: 'rgba(56, 189, 248, 0.12)' }]}>
                  <HandCoins size={20} color="#38BDF8" />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{m.borrowerName}</Text>
                  <Text style={styles.cardSubtitle}>{m.notes || 'Personal loan'} • Due: {m.expectedReturnDate}</Text>
                </View>
                <Text style={[styles.balanceText, { color: '#38BDF8' }]}>
                  {currency}{(m.remainingBalance || 0).toLocaleString()}
                </Text>
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  subTabRow: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginTop: 8,
    marginBottom: 16,
  },
  subTab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderRadius: 10,
  },
  subTabActive: {
    backgroundColor: '#1E293B',
  },
  subTabText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  subTabTextActive: {
    color: '#F8FAFC',
  },
  tabSection: {
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  linkText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10B981',
  },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 14,
    marginBottom: 10,
  },
  cardIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  cardSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  balanceText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  limitText: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  deleteBtn: {
    padding: 6,
    marginLeft: 6,
  },
  emptyBox: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10,
  },
  emptyText: {
    color: '#64748B',
    fontSize: 12,
  },
});
