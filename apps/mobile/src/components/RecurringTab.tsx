import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import {
  Calendar,
  Plus,
  Trash2,
  CheckCircle,
  Clock,
  Sparkles,
  AlertTriangle,
  X,
  Repeat,
  DollarSign,
  Layers,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { RecurringTransactionRule, BudgetCategory } from '@workspace/shared';

interface RecurringTabProps {
  currency: string;
  recurringRules: RecurringTransactionRule[];
  onAddRule: (rule: {
    name: string;
    amount: number;
    category: string;
    frequency: 'monthly' | 'weekly' | 'yearly';
    nextDueDate: string;
  }) => void;
  onDeleteRule: (id: string) => void;
  onMarkPaid: (rule: RecurringTransactionRule) => void;
}

export const RecurringTab: React.FC<RecurringTabProps> = ({
  currency,
  recurringRules,
  onAddRule,
  onDeleteRule,
  onMarkPaid,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<BudgetCategory>('Electricity & Bills');
  const [frequency, setFrequency] = useState<'monthly' | 'weekly' | 'yearly'>('monthly');
  const [nextDueDate, setNextDueDate] = useState(
    new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0]
  );

  const categories: BudgetCategory[] = [
    'Electricity & Bills',
    'House Rent',
    'Entertainment',
    'Food & Dining',
    'Groceries',
    'Healthcare',
    'Other',
  ];

  // Calculate monthly recurring total
  const monthlyBurden = recurringRules.reduce((sum, r) => {
    let mult = 1;
    if (r.frequency === 'weekly') mult = 4.33;
    else if (r.frequency === 'yearly') mult = 1 / 12;
    return sum + (r.amount || 0) * mult;
  }, 0);

  const handleCreate = () => {
    const numAmount = parseFloat(amount) || 0;
    if (!name.trim() || numAmount <= 0) {
      Alert.alert('Required Fields', 'Please enter a name and positive amount.');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onAddRule({
      name: name.trim(),
      amount: numAmount,
      category,
      frequency,
      nextDueDate: nextDueDate.trim() || new Date().toISOString().split('T')[0],
    });

    setName('');
    setAmount('');
    setIsModalOpen(false);
  };

  const getDaysUntil = (dueDateStr: string) => {
    try {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const due = new Date(dueDateStr);
      due.setHours(0, 0, 0, 0);
      const diffDays = Math.round((due.getTime() - now.getTime()) / (1000 * 3600 * 24));
      if (diffDays < 0) return { label: 'Overdue', color: '#EF4444' };
      if (diffDays === 0) return { label: 'Due Today', color: '#F59E0B' };
      if (diffDays === 1) return { label: 'Due Tomorrow', color: '#F59E0B' };
      return { label: `Due in ${diffDays}d`, color: diffDays <= 3 ? '#F59E0B' : '#10B981' };
    } catch {
      return { label: dueDateStr, color: '#94A3B8' };
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#020617' }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Monthly Burden Hero Banner */}
      <View style={styles.burdenCard}>
        <View style={styles.burdenHeader}>
          <View style={styles.burdenIconBox}>
            <Repeat size={20} color="#38BDF8" />
          </View>
          <View>
            <Text style={styles.burdenLabel}>Monthly Recurring Burden</Text>
            <Text style={styles.burdenValue}>
              {currency}{Math.round(monthlyBurden).toLocaleString()}
              <Text style={styles.burdenSub}> / month</Text>
            </Text>
          </View>
        </View>
        <Text style={styles.burdenDesc}>
          {recurringRules.length} active recurring commitments & subscriptions.
        </Text>
      </View>

      {/* Header and Add Action */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Subscriptions & Bills</Text>
          <Text style={styles.subtitle}>Auto-scheduled payment rules</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setIsModalOpen(true);
          }}
        >
          <Plus size={16} color="#0B132B" />
          <Text style={styles.addBtnText}>Add Rule</Text>
        </TouchableOpacity>
      </View>

      {/* Rules List */}
      {recurringRules.length === 0 ? (
        <View style={styles.emptyCard}>
          <Repeat size={32} color="#475569" />
          <Text style={styles.emptyTitle}>No Subscriptions Found</Text>
          <Text style={styles.emptySubtitle}>
            Add recurring commitments like Netflix, Rent, Spotify, or Gym memberships.
          </Text>
        </View>
      ) : (
        recurringRules.map((rule) => {
          const dueStatus = getDaysUntil(rule.nextDueDate);
          return (
            <View key={rule.id} style={styles.ruleCard}>
              <View style={styles.ruleLeft}>
                <View style={styles.ruleIconBox}>
                  <Calendar size={18} color="#A855F7" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ruleName}>{rule.name}</Text>
                  <View style={styles.tagRow}>
                    <Text style={styles.ruleCategory}>{rule.category}</Text>
                    <Text style={styles.dot}>•</Text>
                    <Text style={styles.ruleFreq}>{rule.frequency.toUpperCase()}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.ruleRight}>
                <Text style={styles.ruleAmount}>
                  {currency}{(rule.amount || 0).toLocaleString()}
                </Text>
                <View style={[styles.dueBadge, { borderColor: dueStatus.color }]}>
                  <Clock size={10} color={dueStatus.color} />
                  <Text style={[styles.dueText, { color: dueStatus.color }]}>
                    {dueStatus.label}
                  </Text>
                </View>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.payBtn}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    onMarkPaid(rule);
                  }}
                >
                  <CheckCircle size={14} color="#10B981" />
                  <Text style={styles.payBtnText}>Log Payment</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => {
                    Alert.alert('Delete Rule', `Remove ${rule.name}?`, [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Remove',
                        style: 'destructive',
                        onPress: () => onDeleteRule(rule.id),
                      },
                    ]);
                  }}
                >
                  <Trash2 size={16} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}

      {/* Add Subscription Modal */}
      <Modal visible={isModalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Recurring Rule</Text>
              <TouchableOpacity onPress={() => setIsModalOpen(false)}>
                <X size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Subscription / Bill Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Netflix, Wifi, House Rent"
                placeholderTextColor="#64748B"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.inputLabel}>Amount ({currency})</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#64748B"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />

              <Text style={styles.inputLabel}>Billing Frequency</Text>
              <View style={styles.freqRow}>
                {(['monthly', 'weekly', 'yearly'] as const).map((f) => (
                  <TouchableOpacity
                    key={f}
                    style={[styles.freqChip, frequency === f && styles.freqChipActive]}
                    onPress={() => setFrequency(f)}
                  >
                    <Text
                      style={[styles.freqChipText, frequency === f && styles.freqChipTextActive]}
                    >
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
                {categories.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.catChip, category === c && styles.catChipActive]}
                    onPress={() => setCategory(c)}
                  >
                    <Text style={[styles.catChipText, category === c && styles.catChipTextActive]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>Next Due Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#64748B"
                value={nextDueDate}
                onChangeText={setNextDueDate}
              />

              <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}>
                <Sparkles size={16} color="#0B132B" />
                <Text style={styles.saveBtnText}>Save Subscription Rule</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  burdenCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
  },
  burdenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  burdenIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  burdenLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  burdenValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  burdenSub: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  burdenDesc: {
    fontSize: 12,
    color: '#64748B',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#38BDF8',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B132B',
  },
  emptyCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94A3B8',
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  ruleCard: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  ruleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  ruleIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(168, 85, 247, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  ruleCategory: {
    fontSize: 11,
    color: '#94A3B8',
  },
  dot: {
    color: '#475569',
    fontSize: 11,
  },
  ruleFreq: {
    fontSize: 10,
    fontWeight: '700',
    color: '#38BDF8',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  ruleRight: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  ruleAmount: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  dueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
  },
  dueText: {
    fontSize: 11,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  payBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
  },
  deleteBtn: {
    padding: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#F8FAFC',
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  freqRow: {
    flexDirection: 'row',
    gap: 8,
  },
  freqChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  freqChipActive: {
    backgroundColor: '#38BDF8',
    borderColor: '#38BDF8',
  },
  freqChipText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
  },
  freqChipTextActive: {
    color: '#0B132B',
    fontWeight: '700',
  },
  catScroll: {
    marginBottom: 6,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#1E293B',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  catChipActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: '#38BDF8',
  },
  catChipText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  catChipTextActive: {
    color: '#38BDF8',
    fontWeight: '700',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#38BDF8',
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 20,
    marginBottom: 20,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B132B',
  },
});
