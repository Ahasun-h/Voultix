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
  Landmark,
  CreditCard,
  Plus,
  Trash2,
  ShieldCheck,
  Building2,
  Wallet,
  ArrowUpRight,
  TrendingUp,
  Lock,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { BankAccount, PaymentCard } from '@workspace/shared';
import {
  TRANSLATIONS,
  LanguageCode,
  formatCurrencyLocale,
} from '../i18n/translations';
import { AdMobBanner } from './AdMobBanner';

interface AccountsTabProps {
  currency: string;
  accounts: BankAccount[];
  cards: PaymentCard[];
  isVaultUnlocked: boolean;
  selectedLanguage?: string;
  userTier?: 'free' | 'pro';
  onAddAccount: () => void;
  onDeleteAccount: (id: string) => void;
  onAddCard: () => void;
  onDeleteCard: (id: string) => void;
  onOpenSubscriptionModal?: () => void;
}

export const AccountsTab: React.FC<AccountsTabProps> = ({
  currency,
  accounts,
  cards,
  isVaultUnlocked,
  selectedLanguage = 'en',
  userTier = 'free',
  onAddAccount,
  onDeleteAccount,
  onAddCard,
  onDeleteCard,
  onOpenSubscriptionModal,
}) => {
  const [selectedSegment, setSelectedSegment] = useState<'all' | 'accounts' | 'cards'>('all');

  const langKey = (selectedLanguage as LanguageCode) || 'en';
  const t = (k: string, fb: string) => TRANSLATIONS[langKey]?.[k] || TRANSLATIONS.en[k] || fb;

  const totalBankBalances = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);
  const totalCreditOwed = cards
    .filter((c) => c.cardType === 'Credit' || c.type === 'credit')
    .reduce((sum, c) => sum + (c.currentBalance || 0), 0);
  const totalCreditLimit = cards
    .filter((c) => c.cardType === 'Credit' || c.type === 'credit')
    .reduce((sum, c) => sum + (c.creditLimit || 0), 0);
  const availableCredit = Math.max(0, totalCreditLimit - totalCreditOwed);
  const netLiquid = totalBankBalances - totalCreditOwed;

  const formatAmount = (num: number) => {
    if (!isVaultUnlocked) return '••••••••';
    return formatCurrencyLocale(num, currency, langKey);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#020617' }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Capital Summary Card (Web Style) */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <View style={styles.summaryBadge}>
            <Landmark size={14} color="#10B981" />
            <Text style={styles.summaryBadgeText}>
              {t('accounts.capital_header', 'Capital & Liquid Accounts')}
            </Text>
          </View>
          <Text style={styles.summarySub}>{accounts.length} Accounts • {cards.length} Cards</Text>
        </View>

        <Text style={styles.summaryLabel}>
          {t('accounts.total_bank', 'Total Bank & Cash Balances')}
        </Text>
        <Text style={styles.summaryBalance}>{formatAmount(totalBankBalances)}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCol}>
            <Text style={styles.statLabel}>{t('accounts.credit_owed', 'Credit Owed')}</Text>
            <Text style={[styles.statValue, { color: '#F43F5E' }]}>
              {formatAmount(totalCreditOwed)}
            </Text>
          </View>
          <View style={styles.statCol}>
            <Text style={styles.statLabel}>{t('accounts.available_credit', 'Available Credit')}</Text>
            <Text style={[styles.statValue, { color: '#38BDF8' }]}>
              {formatAmount(availableCredit)}
            </Text>
          </View>
          <View style={styles.statCol}>
            <Text style={styles.statLabel}>{t('accounts.net_liquid', 'Net Liquid')}</Text>
            <Text style={[styles.statValue, { color: netLiquid >= 0 ? '#10B981' : '#F43F5E' }]}>
              {formatAmount(netLiquid)}
            </Text>
          </View>
        </View>
      </View>

      {/* AdMob Banner for Free-Tier Users */}
      <AdMobBanner
        userTier={userTier}
        onUpgradePress={onOpenSubscriptionModal}
        placement="accounts_banner"
        style={{ marginBottom: 16 }}
      />

      {/* Segment Switcher */}
      <View style={styles.segmentRow}>
        <TouchableOpacity
          style={[styles.segmentBtn, selectedSegment === 'all' && styles.segmentBtnActive]}
          onPress={() => setSelectedSegment('all')}
        >
          <Text style={[styles.segmentText, selectedSegment === 'all' && styles.segmentTextActive]}>
            {t('accounts.tab_all', 'All')} ({accounts.length + cards.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentBtn, selectedSegment === 'accounts' && styles.segmentBtnActive]}
          onPress={() => setSelectedSegment('accounts')}
        >
          <Text style={[styles.segmentText, selectedSegment === 'accounts' && styles.segmentTextActive]}>
            {t('accounts.tab_banks', 'Bank Accounts')} ({accounts.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentBtn, selectedSegment === 'cards' && styles.segmentBtnActive]}
          onPress={() => setSelectedSegment('cards')}
        >
          <Text style={[styles.segmentText, selectedSegment === 'cards' && styles.segmentTextActive]}>
            {t('accounts.tab_cards', 'Cards')} ({cards.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* BANK ACCOUNTS SECTION */}
      {(selectedSegment === 'all' || selectedSegment === 'accounts') && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Bank Accounts & Wallets</Text>
              <Text style={styles.sectionSub}>Liquid deposits & checking accounts</Text>
            </View>
            <TouchableOpacity style={styles.addBtn} onPress={onAddAccount}>
              <Plus size={14} color="#0F172A" />
              <Text style={styles.addBtnText}>Add Account</Text>
            </TouchableOpacity>
          </View>

          {accounts.length === 0 ? (
            <View style={styles.emptyCard}>
              <Building2 size={28} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No Bank Accounts Linked</Text>
              <Text style={styles.emptySub}>Tap + Add Account to register savings or checking accounts.</Text>
            </View>
          ) : (
            accounts.map((acc) => (
              <View key={acc.id} style={styles.itemCard}>
                <View style={[styles.iconBox, { backgroundColor: 'rgba(99, 102, 241, 0.12)' }]}>
                  <Landmark size={20} color="#6366F1" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{acc.name || acc.bankName || 'Bank Account'}</Text>
                  <Text style={styles.itemSub}>
                    {acc.type || 'Savings'} • {acc.accountNumberMask || (acc.accountNumber ? `•••• ${acc.accountNumber.slice(-4)}` : '•••• 1234')}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', marginRight: 12 }}>
                  <Text style={styles.itemAmount}>{formatAmount(acc.balance || 0)}</Text>
                  <Text style={styles.itemAmountSub}>Available Balance</Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    Alert.alert('Remove Account', `Delete ${acc.name}?`, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Remove', style: 'destructive', onPress: () => onDeleteAccount(acc.id) },
                    ]);
                  }}
                >
                  <Trash2 size={16} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      )}

      {/* PAYMENT CARDS SECTION */}
      {(selectedSegment === 'all' || selectedSegment === 'cards') && (
        <View style={[styles.section, { marginTop: 24 }]}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Credit & Debit Cards</Text>
              <Text style={styles.sectionSub}>Payment instruments and credit lines</Text>
            </View>
            <TouchableOpacity style={[styles.addBtn, { backgroundColor: '#A855F7' }]} onPress={onAddCard}>
              <Plus size={14} color="#FFFFFF" />
              <Text style={[styles.addBtnText, { color: '#FFFFFF' }]}>Add Card</Text>
            </TouchableOpacity>
          </View>

          {cards.length === 0 ? (
            <View style={styles.emptyCard}>
              <CreditCard size={28} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No Cards Registered</Text>
              <Text style={styles.emptySub}>Tap + Add Card to record credit and debit cards.</Text>
            </View>
          ) : (
            cards.map((card) => {
              const isCredit = card.cardType === 'Credit' || card.type === 'credit';
              const limit = card.creditLimit || 50000;
              const balance = card.currentBalance || 0;
              const utilPct = isCredit && limit > 0 ? Math.round((balance / limit) * 100) : 0;

              return (
                <View key={card.id} style={styles.cardContainer}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardHeaderLeft}>
                      <View style={[styles.iconBox, { backgroundColor: 'rgba(168, 85, 247, 0.12)' }]}>
                        <CreditCard size={20} color="#A855F7" />
                      </View>
                      <View>
                        <Text style={styles.itemName}>{card.name || card.bank || 'Card'}</Text>
                        <Text style={styles.itemSub}>
                          {card.network || 'Visa'} • {card.cardType || 'Credit'} • •••• {card.last4 || (card.cardMask ? card.cardMask.replace(/[^0-9]/g, '') : '1234')}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        Alert.alert('Remove Card', `Delete ${card.name}?`, [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Remove', style: 'destructive', onPress: () => onDeleteCard(card.id) },
                        ]);
                      }}
                    >
                      <Trash2 size={16} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.cardBody}>
                    <View>
                      <Text style={styles.cardAmountLabel}>Current Balance</Text>
                      <Text style={[styles.cardAmountValue, { color: isCredit ? '#F43F5E' : '#10B981' }]}>
                        {formatAmount(balance)}
                      </Text>
                    </View>

                    {isCredit && (
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.cardAmountLabel}>Credit Limit</Text>
                        <Text style={styles.cardLimitValue}>{formatAmount(limit)}</Text>
                      </View>
                    )}
                  </View>

                  {isCredit && (
                    <View style={styles.utilRow}>
                      <View style={styles.utilTrack}>
                        <View
                          style={[
                            styles.utilFill,
                            {
                              width: `${Math.min(100, utilPct)}%`,
                              backgroundColor: utilPct > 50 ? '#F43F5E' : utilPct > 30 ? '#F59E0B' : '#10B981',
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.utilText}>{utilPct}% utilized</Text>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 110,
    backgroundColor: '#020617',
  },
  summaryCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  summaryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  summaryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  summarySub: {
    fontSize: 11,
    color: '#94A3B8',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
  summaryBalance: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 2,
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 12,
  },
  statCol: {
    flex: 1,
  },
  statLabel: {
    fontSize: 10,
    color: '#64748B',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentBtnActive: {
    backgroundColor: '#1E293B',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
  },
  segmentTextActive: {
    color: '#F8FAFC',
    fontWeight: '700',
  },
  section: {
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  sectionSub: {
    fontSize: 11,
    color: '#94A3B8',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  emptyCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  emptySub: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  itemSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  itemAmount: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  itemAmountSub: {
    fontSize: 10,
    color: '#64748B',
  },
  deleteBtn: {
    padding: 6,
  },
  cardContainer: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  cardAmountLabel: {
    fontSize: 10,
    color: '#94A3B8',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  cardAmountValue: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  cardLimitValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#94A3B8',
    marginTop: 2,
  },
  utilRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
  },
  utilTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1E293B',
    overflow: 'hidden',
  },
  utilFill: {
    height: '100%',
    borderRadius: 3,
  },
  utilText: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
});
