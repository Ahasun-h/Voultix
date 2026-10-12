import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  X,
  Sparkles,
  PiggyBank,
  CreditCard,
  RotateCcw,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  Landmark,
} from 'lucide-react-native';
import { BudgetItem, BankAccount, PaymentCard } from '@workspace/shared';

interface MonthEndSweepModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  budgetItems: BudgetItem[];
  bankAccounts: BankAccount[];
  cards: PaymentCard[];
  onConfirmSweep: (params: {
    destination: 'savings' | 'debt_payoff' | 'rollover';
    amount: number;
    targetId: string;
    notes: string;
  }) => Promise<void> | void;
}

export const MonthEndSweepModal: React.FC<MonthEndSweepModalProps> = ({
  isOpen,
  onClose,
  currency,
  budgetItems,
  bankAccounts,
  cards,
  onConfirmSweep,
}) => {
  const [selectedDestination, setSelectedDestination] = useState<'savings' | 'debt_payoff' | 'rollover'>('savings');
  const [targetBankId, setTargetBankId] = useState<string>(bankAccounts[0]?.id || '');
  const [targetCardId, setTargetCardId] = useState<string>(
    cards.find((c) => c.cardType === 'Credit' || c.type === 'credit')?.id || cards[0]?.id || ''
  );
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Calculate unspent surplus
  const surplusSummary = useMemo(() => {
    let total = 0;
    const items: { category: string; unspent: number }[] = [];
    budgetItems.forEach((b) => {
      const diff = Math.max(0, (b.estimated || 0) - (b.actual || 0));
      if (diff > 0) {
        total += diff;
        items.push({ category: b.category, unspent: diff });
      }
    });
    return { total, items };
  }, [budgetItems]);

  const sweepAmount = customAmount ? Number(customAmount) : surplusSummary.total;

  const handleExecuteSweep = async () => {
    if (sweepAmount <= 0) {
      Alert.alert('No Surplus to Sweep', 'Your budget categories have no unspent balance this cycle.');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsProcessing(true);

    try {
      await onConfirmSweep({
        destination: selectedDestination,
        amount: sweepAmount,
        targetId: selectedDestination === 'savings' ? targetBankId : targetCardId,
        notes: `Month-end surplus sweep executed automatically by Voultix Autonomous Guardian.`,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Month-End Sweep Executed! 🎉',
        `Successfully transferred ${currency}${sweepAmount.toLocaleString()} to ${
          selectedDestination === 'savings'
            ? 'High-Yield Savings Reserve'
            : selectedDestination === 'debt_payoff'
            ? 'Debt & Card Payoff'
            : 'Next Month Rollover'
        }.`,
        [{ text: 'Awesome', onPress: onClose }]
      );
    } catch {
      Alert.alert('Error', 'Could not execute month-end sweep.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal visible={isOpen} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.iconCircle}>
                <PiggyBank size={20} color="#10B981" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Month-End Surplus Sweep</Text>
                <Text style={styles.headerSub}>Capture unspent cash before reset</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {/* Surplus Hero Card */}
            <View style={styles.surplusHero}>
              <View>
                <Text style={styles.surplusLabel}>Total Unspent Budget Surplus</Text>
                <Text style={styles.surplusValue}>
                  {currency}{surplusSummary.total.toLocaleString()}
                </Text>
              </View>
              <View style={styles.sparkleBadge}>
                <Sparkles size={20} color="#10B981" />
              </View>
            </View>

            <Text style={styles.sectionLabel}>Select Sweep Destination</Text>
            {/* Destination options */}
            <View style={styles.destOptionsGrid}>
              {[
                {
                  id: 'savings',
                  title: 'High-Yield Savings',
                  desc: 'Lock in emergency reserve',
                  icon: Landmark,
                  color: '#10B981',
                },
                {
                  id: 'debt_payoff',
                  title: 'Credit Card Payoff',
                  desc: 'Eradicate high-interest debt',
                  icon: CreditCard,
                  color: '#6366F1',
                },
                {
                  id: 'rollover',
                  title: 'Rollover to Next Month',
                  desc: 'Expand future breathing room',
                  icon: RotateCcw,
                  color: '#38BDF8',
                },
              ].map((opt) => {
                const isSelected = selectedDestination === opt.id;
                const Icon = opt.icon;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[styles.destCard, isSelected && styles.destCardActive]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedDestination(opt.id as any);
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.destIconBox, { backgroundColor: `${opt.color}20` }]}>
                      <Icon size={18} color={opt.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.destTitle, isSelected && styles.destTitleActive]}>
                        {opt.title}
                      </Text>
                      <Text style={styles.destDesc}>{opt.desc}</Text>
                    </View>
                    {isSelected && <CheckCircle2 size={16} color="#10B981" />}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Sweep Amount Input */}
            <View style={styles.amountBox}>
              <Text style={styles.amountLabel}>Sweep Amount ({currency})</Text>
              <TextInput
                style={styles.amountInput}
                keyboardType="numeric"
                placeholder={String(surplusSummary.total)}
                placeholderTextColor="#64748B"
                value={customAmount}
                onChangeText={setCustomAmount}
              />
            </View>

            {/* Contributing Category breakdown */}
            <Text style={styles.sectionLabel}>Surplus Category Contributions</Text>
            {surplusSummary.items.map((it, idx) => (
              <View key={idx} style={styles.catContribRow}>
                <Text style={styles.catContribName}>{it.category}</Text>
                <Text style={styles.catContribAmt}>+{currency}{it.unspent.toLocaleString()}</Text>
              </View>
            ))}

            {/* Execute Button */}
            <TouchableOpacity
              style={styles.executeBtn}
              onPress={handleExecuteSweep}
              disabled={isProcessing}
              activeOpacity={0.85}
            >
              <Sparkles size={16} color="#020617" />
              <Text style={styles.executeBtnText}>
                {isProcessing ? 'Executing Sweep...' : `Execute Sweep (${currency}${sweepAmount.toLocaleString()})`}
              </Text>
              <ArrowRight size={16} color="#020617" />
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: '#1E293B',
    maxHeight: '90%',
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  headerSub: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  surplusHero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
  },
  surplusLabel: {
    fontSize: 11,
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  surplusValue: {
    fontSize: 28,
    fontWeight: '900',
    color: '#10B981',
    marginTop: 4,
  },
  sparkleBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  destOptionsGrid: {
    gap: 8,
    marginBottom: 16,
  },
  destCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 12,
    gap: 12,
  },
  destCardActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  destIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  destTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  destTitleActive: {
    color: '#10B981',
  },
  destDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  amountBox: {
    backgroundColor: '#020617',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 14,
    marginBottom: 16,
  },
  amountLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
    marginBottom: 6,
  },
  amountInput: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    paddingVertical: 4,
  },
  catContribRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  catContribName: {
    fontSize: 12,
    color: '#94A3B8',
  },
  catContribAmt: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
  },
  executeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    marginTop: 20,
  },
  executeBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#020617',
  },
});
