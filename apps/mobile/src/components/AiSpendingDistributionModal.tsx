import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  Sparkles,
  X,
  Sliders,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  RefreshCw,
  Scale,
  Check,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react-native';
import { BudgetItem, BudgetCategory } from '@workspace/shared';

interface RebalanceResult {
  category: BudgetCategory;
  oldEstimated: number;
  newEstimated: number;
  difference: number;
  isUserLocked: boolean;
  rationale: string;
}

interface AiSpendingDistributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  monthlySalary: number;
  budgetItems: BudgetItem[];
  onApplyDistribution: (newBudgetItems: BudgetItem[]) => Promise<void> | void;
}

export const AiSpendingDistributionModal: React.FC<AiSpendingDistributionModalProps> = ({
  isOpen,
  onClose,
  currency,
  monthlySalary,
  budgetItems,
  onApplyDistribution,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<BudgetCategory>(
    (budgetItems[0]?.category as BudgetCategory) || 'Travel'
  );

  const currentItem = budgetItems.find((b) => b.category === selectedCategory);
  const [updatedAmount, setUpdatedAmount] = useState<string>(
    String(currentItem ? currentItem.estimated : 3500)
  );

  const [isLoading, setIsLoading] = useState(false);
  const [rebalanceResults, setRebalanceResults] = useState<RebalanceResult[] | null>(null);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isApplying, setIsApplying] = useState(false);

  // Sync when selected category changes
  const handleSelectCategory = (cat: BudgetCategory) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedCategory(cat);
    const item = budgetItems.find((b) => b.category === cat);
    if (item) {
      setUpdatedAmount(String(item.estimated));
    }
    setRebalanceResults(null);
    setAiSummary('');
  };

  const handleCalculateRebalance = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const newAmount = Number(updatedAmount);
    if (isNaN(newAmount) || newAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please specify a positive budget target.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const income = Math.max(1000, monthlySalary || 35000);
      const oldAmount = currentItem ? currentItem.estimated : newAmount;
      const difference = newAmount - oldAmount;

      const fixedNeeds = ['House Rent', 'Healthcare'];
      const flexibleNeeds = ['Electricity & Bills', 'Groceries'];
      const discretionary = ['Food & Dining', 'Shopping', 'Entertainment', 'Travel', 'Other'];
      const futureSavings = ['Investments', 'Emergency Fund', 'Savings'];

      const otherCategories = budgetItems.filter((b) => b.category !== selectedCategory);
      const remainingTotalTarget = Math.max(1000, income - newAmount);
      const currentOthersSum = otherCategories.reduce((s, c) => s + (c.estimated || 0), 0);

      const computed: RebalanceResult[] = [
        {
          category: selectedCategory,
          oldEstimated: oldAmount,
          newEstimated: newAmount,
          difference: difference,
          isUserLocked: true,
          rationale: `Locked by you to ${currency}${newAmount.toLocaleString()}`,
        },
      ];

      otherCategories.forEach((catObj, index) => {
        const catName = catObj.category;
        const currentVal = catObj.estimated || 1000;
        let finalAmount = currentVal;
        let catRationale = 'Maintained at steady allocation.';

        if (fixedNeeds.includes(catName)) {
          finalAmount = currentVal;
          catRationale = 'Protected essential living cost.';
        } else if (currentOthersSum > 0) {
          const baseRatio = currentVal / currentOthersSum;
          let weight = 1.0;
          if (discretionary.includes(catName)) weight = 1.4;
          if (futureSavings.includes(catName)) weight = 0.8;
          if (flexibleNeeds.includes(catName)) weight = 0.6;

          const adjustment = Math.round(difference * baseRatio * weight);
          finalAmount = Math.max(300, currentVal - adjustment);

          if (difference > 0) {
            catRationale = discretionary.includes(catName)
              ? `Trimmed by ${currency}${Math.abs(currentVal - finalAmount).toLocaleString()} to absorb ${selectedCategory} expansion.`
              : `Calibrated to safeguard emergency liquidity.`;
          } else {
            catRationale = futureSavings.includes(catName)
              ? `Boosted by ${currency}${Math.abs(finalAmount - currentVal).toLocaleString()} to compound wealth from savings.`
              : `Optimized with surplus funds.`;
          }
        }

        // Exact balance match on last category
        if (index === otherCategories.length - 1) {
          const already = computed.slice(1).reduce((s, c) => s + c.newEstimated, 0);
          finalAmount = Math.max(300, remainingTotalTarget - already);
        }

        computed.push({
          category: catName,
          oldEstimated: currentVal,
          newEstimated: finalAmount,
          difference: finalAmount - currentVal,
          isUserLocked: false,
          rationale: catRationale,
        });
      });

      setRebalanceResults(computed);
      setAiSummary(
        difference > 0
          ? `Absorbed the +${currency}${difference.toLocaleString()} increase in ${selectedCategory} by trimming discretionary lifestyle allocations (Dining, Shopping) while protecting housing and emergency funds.`
          : `Captured the ${currency}${Math.abs(difference).toLocaleString()} surplus in ${selectedCategory} and directed it into high-yield investments and compounding reserves.`
      );
      setIsLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 400);
  };

  const handleApplyToVault = async () => {
    if (!rebalanceResults) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsApplying(true);

    try {
      const updatedBudgetItems: BudgetItem[] = budgetItems.map((item) => {
        const found = rebalanceResults.find((r) => r.category === item.category);
        if (found) {
          return {
            ...item,
            estimated: found.newEstimated,
          };
        }
        return item;
      });

      await onApplyDistribution(updatedBudgetItems);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        '50/30/20 Equilibrium Synchronized',
        'Your category budgets have been updated and synced with Firebase Firestore.',
        [{ text: 'Great', onPress: onClose }]
      );
    } catch {
      Alert.alert('Error', 'Failed to synchronize budget rebalance.');
    } finally {
      setIsApplying(false);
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
                <Sparkles size={20} color="#10B981" />
              </View>
              <View>
                <Text style={styles.headerTitle}>AI 50/30/20 Rebalancer</Text>
                <Text style={styles.headerSub}>Dynamic mathematical budget equilibrium</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {/* 1. Category Selector */}
            <Text style={styles.sectionLabel}>Select Category to Adjust</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
              {budgetItems.map((item) => {
                const isSelected = selectedCategory === item.category;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.catPill, isSelected && styles.catPillActive]}
                    onPress={() => handleSelectCategory(item.category as BudgetCategory)}
                  >
                    <Text style={[styles.catPillText, isSelected && styles.catPillTextActive]}>
                      {item.category}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* 2. Target Amount Input */}
            <View style={styles.amountInputCard}>
              <View style={styles.amountHeaderRow}>
                <Text style={styles.amountLabel}>New Target for {selectedCategory}</Text>
                <Text style={styles.amountOld}>
                  Current: {currency}{(currentItem?.estimated || 0).toLocaleString()}
                </Text>
              </View>

              <View style={styles.inputWrapper}>
                <Text style={styles.currencyPrefix}>{currency}</Text>
                <TextInput
                  style={styles.amountTextInput}
                  keyboardType="numeric"
                  value={updatedAmount}
                  onChangeText={setUpdatedAmount}
                />
              </View>

              {/* Quick Increment buttons */}
              <View style={styles.quickIncRow}>
                {[-1000, -500, 500, 1000].map((delta) => (
                  <TouchableOpacity
                    key={delta}
                    style={styles.quickIncBtn}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      const cur = Number(updatedAmount) || 0;
                      setUpdatedAmount(String(Math.max(500, cur + delta)));
                    }}
                  >
                    <Text style={styles.quickIncText}>
                      {delta > 0 ? `+${currency}${delta}` : `-${currency}${Math.abs(delta)}`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Calculate Button */}
            <TouchableOpacity
              style={styles.calcBtn}
              onPress={handleCalculateRebalance}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <>
                  <Scale size={16} color="#020617" />
                  <Text style={styles.calcBtnText}>Calculate Equilibrium</Text>
                  <ArrowRight size={16} color="#020617" />
                </>
              )}
            </TouchableOpacity>

            {/* 3. Rebalance Results Table */}
            {rebalanceResults && (
              <View style={styles.resultsContainer}>
                {/* AI Summary Banner */}
                <View style={styles.aiSummaryCard}>
                  <Sparkles size={16} color="#10B981" />
                  <Text style={styles.aiSummaryText}>{aiSummary}</Text>
                </View>

                <Text style={styles.sectionLabel}>Rebalanced Allocations</Text>
                {rebalanceResults.map((r, i) => {
                  const isUp = r.difference > 0;
                  const isDown = r.difference < 0;
                  return (
                    <View key={i} style={[styles.resultRow, r.isUserLocked && styles.resultRowLocked]}>
                      <View style={{ flex: 1 }}>
                        <View style={styles.rowTitleRow}>
                          <Text style={styles.rowCategory}>{r.category}</Text>
                          {r.isUserLocked && (
                            <View style={styles.lockedBadge}>
                              <Text style={styles.lockedBadgeText}>USER LOCKED</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.rowRationale}>{r.rationale}</Text>
                      </View>

                      <View style={styles.rowRightCol}>
                        <Text style={styles.rowNewAmt}>
                          {currency}{r.newEstimated.toLocaleString()}
                        </Text>
                        {r.difference !== 0 && (
                          <View
                            style={[
                              styles.diffBadge,
                              isUp ? styles.diffBadgeRed : styles.diffBadgeGreen,
                            ]}
                          >
                            {isUp ? (
                              <TrendingUp size={11} color="#F43F5E" />
                            ) : (
                              <TrendingDown size={11} color="#10B981" />
                            )}
                            <Text
                              style={[
                                styles.diffText,
                                isUp ? { color: '#F43F5E' } : { color: '#10B981' },
                              ]}
                            >
                              {isUp ? `+${currency}${r.difference}` : `-${currency}${Math.abs(r.difference)}`}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}

                {/* Apply Button */}
                <TouchableOpacity
                  style={styles.applyBtn}
                  onPress={handleApplyToVault}
                  disabled={isApplying}
                  activeOpacity={0.85}
                >
                  <RefreshCw size={16} color="#020617" />
                  <Text style={styles.applyBtnText}>
                    {isApplying ? 'Synchronizing Firestore...' : 'Apply Changes to Live Budgets'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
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
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  catScroll: {
    marginBottom: 16,
  },
  catPill: {
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    marginRight: 8,
  },
  catPillActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#10B981',
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  catPillTextActive: {
    color: '#10B981',
    fontWeight: '700',
  },
  amountInputCard: {
    backgroundColor: '#020617',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 16,
    marginBottom: 14,
  },
  amountHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  amountLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  amountOld: {
    fontSize: 12,
    color: '#64748B',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 12,
  },
  currencyPrefix: {
    fontSize: 22,
    fontWeight: '900',
    color: '#10B981',
    marginRight: 6,
  },
  amountTextInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  quickIncRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickIncBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  quickIncText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
  },
  calcBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    marginBottom: 16,
  },
  calcBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#020617',
  },
  resultsContainer: {
    marginTop: 8,
  },
  aiSummaryCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  aiSummaryText: {
    flex: 1,
    fontSize: 12,
    color: '#A7F3D0',
    lineHeight: 18,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  resultRowLocked: {
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  rowTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowCategory: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  lockedBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  lockedBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#10B981',
  },
  rowRationale: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    paddingRight: 8,
  },
  rowRightCol: {
    alignItems: 'flex-end',
  },
  rowNewAmt: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  diffBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  diffBadgeGreen: {},
  diffBadgeRed: {},
  diffText: {
    fontSize: 10,
    fontWeight: '700',
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    marginTop: 18,
  },
  applyBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#020617',
  },
});
