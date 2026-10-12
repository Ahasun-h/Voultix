import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  TrendingUp,
  Plus,
  Trash2,
  Briefcase,
  DollarSign,
  Calendar,
  Sparkles,
  ArrowDownLeft,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { IncomeRecord } from '@workspace/shared';

interface IncomeTabProps {
  currency: string;
  incomes: IncomeRecord[];
  isVaultUnlocked: boolean;
  onAddIncome: () => void;
  onDeleteIncome: (id: string) => void;
}

export const IncomeTab: React.FC<IncomeTabProps> = ({
  currency,
  incomes,
  isVaultUnlocked,
  onAddIncome,
  onDeleteIncome,
}) => {
  // Monthly inflow normalization
  const monthlyProjected = incomes.reduce((sum, inc) => {
    let mult = 1;
    if (inc.frequency === 'Bi-Weekly') mult = 2.16;
    else if (inc.frequency === 'Weekly') mult = 4.33;
    else if (inc.frequency === 'Quarterly') mult = 0.33;
    else if (inc.frequency === 'Annual') mult = 1 / 12;
    return sum + (inc.amount || 0) * mult;
  }, 0);

  const annualProjected = monthlyProjected * 12;

  const formatAmount = (num: number) => {
    if (!isVaultUnlocked) return '••••••••';
    return `${currency}${Math.round(num).toLocaleString()}`;
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#020617' }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Income Hub Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroHeader}>
          <View style={styles.heroBadge}>
            <TrendingUp size={14} color="#10B981" />
            <Text style={styles.heroBadgeText}>Income Streams Hub</Text>
          </View>
          <Text style={styles.heroSub}>{incomes.length} Active Streams</Text>
        </View>

        <Text style={styles.heroLabel}>Total Monthly Projected Inflow</Text>
        <Text style={styles.heroAmount}>{formatAmount(monthlyProjected)}</Text>

        <View style={styles.annualRow}>
          <View>
            <Text style={styles.annualLabel}>Annualized Gross Potential</Text>
            <Text style={styles.annualValue}>{formatAmount(annualProjected)} / year</Text>
          </View>
          <View style={styles.streamCountBadge}>
            <Sparkles size={12} color="#38BDF8" />
            <Text style={styles.streamCountText}>{incomes.length} Sources</Text>
          </View>
        </View>
      </View>

      {/* Header & Add Button */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>All Income Streams</Text>
          <Text style={styles.subtitle}>Salary, contract, and recurring earnings</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={onAddIncome}>
          <Plus size={14} color="#0F172A" />
          <Text style={styles.addBtnText}>+ Add Stream</Text>
        </TouchableOpacity>
      </View>

      {/* Income List */}
      {incomes.length === 0 ? (
        <View style={styles.emptyCard}>
          <Briefcase size={28} color="#94A3B8" />
          <Text style={styles.emptyTitle}>No Income Streams Recorded</Text>
          <Text style={styles.emptySub}>
            Tap + Add Stream to record your salary, freelance, or business revenue.
          </Text>
        </View>
      ) : (
        incomes.map((inc) => (
          <View key={inc.id} style={styles.itemCard}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(16, 185, 129, 0.12)' }]}>
              <ArrowDownLeft size={20} color="#10B981" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{inc.sourceName}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.freqBadge}>{inc.frequency}</Text>
                <Text style={styles.metaDot}>•</Text>
                <Text style={styles.metaDate}>{inc.date}</Text>
              </View>
            </View>
            <View style={{ alignItems: 'flex-end', marginRight: 10 }}>
              <Text style={styles.amountText}>+{formatAmount(inc.amount || 0)}</Text>
              <Text style={styles.amountSub}>{inc.frequency}</Text>
            </View>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                Alert.alert('Remove Income', `Delete income stream ${inc.sourceName}?`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Remove', style: 'destructive', onPress: () => onDeleteIncome(inc.id) },
                ]);
              }}
            >
              <Trash2 size={16} color="#94A3B8" />
            </TouchableOpacity>
          </View>
        ))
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
  heroCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  heroSub: {
    fontSize: 11,
    color: '#94A3B8',
  },
  heroLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
  heroAmount: {
    fontSize: 26,
    fontWeight: '900',
    color: '#10B981',
    marginTop: 2,
    marginBottom: 12,
  },
  annualRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 10,
  },
  annualLabel: {
    fontSize: 10,
    color: '#64748B',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  annualValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
    marginTop: 2,
  },
  streamCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  streamCountText: {
    fontSize: 11,
    color: '#38BDF8',
    fontWeight: '700',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  subtitle: {
    fontSize: 11,
    color: '#94A3B8',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#10B981',
    paddingHorizontal: 12,
    paddingVertical: 7,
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
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  freqBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  metaDot: {
    color: '#64748B',
    fontSize: 10,
  },
  metaDate: {
    fontSize: 11,
    color: '#94A3B8',
  },
  amountText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#10B981',
  },
  amountSub: {
    fontSize: 10,
    color: '#94A3B8',
  },
  deleteBtn: {
    padding: 6,
  },
});
