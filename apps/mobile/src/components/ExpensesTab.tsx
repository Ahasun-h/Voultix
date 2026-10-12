import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Search,
  Plus,
  ShoppingBag,
  Coffee,
  Home,
  Zap,
  Car,
  HeartPulse,
  Trash2,
  CreditCard,
} from 'lucide-react-native';
import { ExpenseRecord, BudgetCategory } from '@workspace/shared';
import {
  TRANSLATIONS,
  LanguageCode,
  formatCurrencyLocale,
} from '../i18n/translations';
import { AdMobBanner } from './AdMobBanner';

interface ExpensesTabProps {
  currency: string;
  transactions: ExpenseRecord[];
  selectedLanguage?: string;
  userTier?: 'free' | 'pro';
  onAddTransaction: () => void;
  onDeleteTransaction: (id: string) => void;
  onOpenSubscriptionModal?: () => void;
}

export const ExpensesTab: React.FC<ExpensesTabProps> = ({
  currency,
  transactions,
  selectedLanguage = 'en',
  userTier = 'free',
  onAddTransaction,
  onDeleteTransaction,
  onOpenSubscriptionModal,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'needs' | 'wants' | 'savings'>('all');

  const langKey = (selectedLanguage as LanguageCode) || 'en';
  const t = (k: string, fb: string) => TRANSLATIONS[langKey]?.[k] || TRANSLATIONS.en[k] || fb;

  const getCategoryIcon = (category: string) => {
    switch ((category || '').toLowerCase()) {
      case 'groceries':
        return <ShoppingBag size={18} color="#10B981" />;
      case 'dining':
      case 'food & dining':
        return <Coffee size={18} color="#F59E0B" />;
      case 'house rent':
      case 'rent':
        return <Home size={18} color="#38BDF8" />;
      case 'electricity & bills':
      case 'utilities':
        return <Zap size={18} color="#A855F7" />;
      case 'travel':
        return <Car size={18} color="#EC4899" />;
      case 'healthcare':
        return <HeartPulse size={18} color="#EF4444" />;
      default:
        return <CreditCard size={18} color="#94A3B8" />;
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    const merchant = tx.merchantName || '';
    const cat = tx.category || '';
    const matchesSearch =
      merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cat.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedFilter === 'needs') {
      return ['house rent', 'electricity & bills', 'groceries', 'healthcare'].includes(cat.toLowerCase());
    }
    if (selectedFilter === 'wants') {
      return ['food & dining', 'travel', 'shopping', 'entertainment', 'other'].includes(cat.toLowerCase());
    }
    if (selectedFilter === 'savings') {
      return ['savings', 'investments', 'emergency fund'].includes(cat.toLowerCase());
    }

    return true;
  });

  const totalFiltered = filteredTransactions.reduce((acc, curr) => acc + (curr.amount || 0), 0);

  const filterLabels: Record<string, string> = {
    all: t('expenses.filter_all', 'ALL'),
    needs: t('expenses.filter_needs', 'NEEDS'),
    wants: t('expenses.filter_wants', 'WANTS'),
    savings: t('expenses.filter_savings', 'SAVINGS'),
  };

  return (
    <View style={styles.container}>
      {/* Top Controls: Search & Add */}
      <View style={styles.topBar}>
        <View style={styles.searchWrapper}>
          <Search size={18} color="#64748B" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('expenses.search_placeholder', 'Search transactions, merchants...')}
            placeholderTextColor="#64748B"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <TouchableOpacity style={styles.addButton} onPress={onAddTransaction} activeOpacity={0.8}>
          <Plus size={20} color="#020617" />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {(['all', 'needs', 'wants', 'savings'] as const).map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[styles.filterChip, selectedFilter === filter && styles.filterChipActive]}
            onPress={() => setSelectedFilter(filter)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedFilter === filter && styles.filterChipTextActive,
              ]}
            >
              {filterLabels[filter]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Summary Row */}
      <View style={styles.summaryBar}>
        <Text style={styles.summaryLabel}>
          {t('expenses.showing', 'Showing {count} records').replace('{count}', String(filteredTransactions.length))}
        </Text>
        <Text style={styles.summaryTotal}>
          {t('expenses.total', 'Total')}: -{formatCurrencyLocale(totalFiltered, currency, langKey)}
        </Text>
      </View>

      {/* Embedded AdMob Banner for Free-tier users */}
      <AdMobBanner
        userTier={userTier}
        onUpgradeClick={onOpenSubscriptionModal}
        selectedLanguage={selectedLanguage}
      />

      {/* Transactions List */}
      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {filteredTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <CreditCard size={40} color="#334155" />
            <Text style={styles.emptyTitle}>{t('expenses.empty_title', 'No Transactions Found')}</Text>
            <Text style={styles.emptySubtitle}>{t('expenses.empty_sub', 'No records in Firestore. Tap + to log one.')}</Text>
          </View>
        ) : (
          filteredTransactions.map((tx) => (
            <View key={tx.id} style={styles.transactionCard}>
              <View style={styles.iconCircle}>{getCategoryIcon(tx.category)}</View>

              <View style={styles.txDetails}>
                <Text style={styles.merchantName}>{tx.merchantName}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.categoryText}>{tx.category}</Text>
                  <Text style={styles.dot}>•</Text>
                  <Text style={styles.dateText}>{tx.date}</Text>
                </View>
              </View>

              <View style={styles.amountContainer}>
                <Text style={styles.amountText}>
                  -{formatCurrencyLocale(tx.amount, currency, langKey)}
                </Text>
                <Text style={styles.paymentMethodText}>{tx.paymentMethod}</Text>
              </View>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => {
                  Alert.alert(
                    t('expenses.delete_title', 'Delete Expense'),
                    t('expenses.delete_msg', 'Remove {name} ({amount})?')
                      .replace('{name}', tx.merchantName)
                      .replace('{amount}', `${currency}${tx.amount}`),
                    [
                      { text: t('action.cancel', 'Cancel'), style: 'cancel' },
                      {
                        text: t('action.delete', 'Delete'),
                        style: 'destructive',
                        onPress: () => onDeleteTransaction(tx.id),
                      },
                    ]
                  );
                }}
              >
                <Trash2 size={16} color="#64748B" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  topBar: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingHorizontal: 12,
    height: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  filterChipActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#10B981',
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  filterChipTextActive: {
    color: '#10B981',
  },
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  summaryTotal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F43F5E',
  },
  listContent: {
    paddingBottom: 110,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#94A3B8',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 14,
    marginBottom: 10,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  txDetails: {
    flex: 1,
  },
  merchantName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  categoryText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  dot: {
    fontSize: 10,
    color: '#64748B',
    marginHorizontal: 5,
  },
  dateText: {
    fontSize: 11,
    color: '#64748B',
  },
  amountContainer: {
    alignItems: 'flex-end',
    marginRight: 10,
  },
  amountText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F43F5E',
  },
  paymentMethodText: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  deleteButton: {
    padding: 6,
  },
});
