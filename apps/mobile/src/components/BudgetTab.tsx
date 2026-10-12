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
  Sparkles,
  AlertTriangle,
  Sliders,
  Plus,
  PiggyBank,
  ChevronRight,
} from 'lucide-react-native';
import { BudgetItem, BudgetCategory } from '@workspace/shared';
import {
  TRANSLATIONS,
  LanguageCode,
  formatCurrencyLocale,
} from '../i18n/translations';
import { AdMobBanner } from './AdMobBanner';

interface BudgetTabProps {
  currency: string;
  budgets: BudgetItem[];
  selectedLanguage?: string;
  userTier?: 'free' | 'pro';
  onRebalanceBudgets: () => void;
  onOpenSweepModal?: () => void;
  onSelectCategoryForRebalance?: (cat: BudgetCategory) => void;
  onAddBudgetItem?: () => void;
  onOpenSubscriptionModal?: () => void;
}

export const BudgetTab: React.FC<BudgetTabProps> = ({
  currency,
  budgets,
  selectedLanguage = 'en',
  userTier = 'free',
  onRebalanceBudgets,
  onOpenSweepModal,
  onSelectCategoryForRebalance,
  onAddBudgetItem,
  onOpenSubscriptionModal,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<'All' | 'Needs' | 'Wants' | 'Savings'>('All');

  const langKey = (selectedLanguage as LanguageCode) || 'en';
  const t = (k: string, fb: string) => TRANSLATIONS[langKey]?.[k] || TRANSLATIONS.en[k] || fb;

  const formatAmount = (num: number) => formatCurrencyLocale(num, currency, langKey);

  const getCategoryGroup = (cat: BudgetCategory): 'Needs' | 'Wants' | 'Savings' => {
    switch (cat) {
      case 'House Rent':
      case 'Electricity & Bills':
      case 'Groceries':
      case 'Healthcare':
        return 'Needs';
      case 'Food & Dining':
      case 'Travel':
      case 'Shopping':
      case 'Entertainment':
      case 'Other':
        return 'Wants';
      case 'Savings':
      case 'Investments':
      case 'Emergency Fund':
        return 'Savings';
      default:
        return 'Wants';
    }
  };

  const filteredBudgets = budgets.filter((b) => {
    if (selectedGroup === 'All') return true;
    return getCategoryGroup(b.category) === selectedGroup;
  });

  const totalAllocated = budgets.reduce((acc, curr) => acc + (curr.estimated || 0), 0);
  const totalSpent = budgets.reduce((acc, curr) => acc + (curr.actual || 0), 0);
  const overallCapacity = totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0;
  const totalUnspentSurplus = Math.max(0, totalAllocated - totalSpent);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#020617' }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* 50/30/20 Target Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.headerTitleRow}>
          <View>
            <Text style={styles.headerCardLabel}>{t('budget.active_monthly', 'Active Monthly Budget')}</Text>
            <Text style={styles.headerCardValue}>
              {formatAmount(totalSpent)} / {formatAmount(totalAllocated)}
            </Text>
          </View>
          <View style={styles.capacityBadge}>
            <Text style={styles.capacityText}>
              {t('budget.spent_badge', `${overallCapacity}% Spent`).replace('{percent}', String(overallCapacity))}
            </Text>
          </View>
        </View>

        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${Math.min(100, overallCapacity)}%`,
                backgroundColor: overallCapacity > 85 ? '#F43F5E' : '#10B981',
              },
            ]}
          />
        </View>

        {/* Action Buttons Row */}
        <View style={styles.headerBtnsRow}>
          <TouchableOpacity style={styles.rebalanceBtn} onPress={onRebalanceBudgets} activeOpacity={0.8}>
            <Sparkles size={14} color="#10B981" />
            <Text style={styles.rebalanceBtnText}>{t('budget.rebalance_btn', 'AI Rebalance')}</Text>
            <Sliders size={13} color="#10B981" />
          </TouchableOpacity>

          {onOpenSweepModal && (
            <TouchableOpacity style={styles.sweepBtn} onPress={onOpenSweepModal} activeOpacity={0.8}>
              <PiggyBank size={14} color="#38BDF8" />
              <Text style={styles.sweepBtnText}>{t('budget.sweep_btn', 'Surplus Sweep')}</Text>
              <Text style={styles.sweepBadgeText}>+{formatAmount(totalUnspentSurplus)}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* AdMob Banner for Free-Tier Users */}
      <AdMobBanner
        userTier={userTier}
        onUpgradePress={onOpenSubscriptionModal}
        placement="budget_banner"
        style={{ marginTop: 14 }}
      />

      {/* Group Switcher */}
      <View style={styles.groupSwitchRow}>
        {(['All', 'Needs', 'Wants', 'Savings'] as const).map((group) => {
          const groupLabel =
            group === 'All'
              ? t('accounts.tab_all', 'All')
              : group === 'Needs'
              ? t('expenses.filter_needs', 'Needs')
              : group === 'Wants'
              ? t('expenses.filter_wants', 'Wants')
              : t('expenses.filter_savings', 'Savings');

          return (
            <TouchableOpacity
              key={group}
              style={[styles.groupTab, selectedGroup === group && styles.groupTabActive]}
              onPress={() => setSelectedGroup(group)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.groupTabText,
                  selectedGroup === group && styles.groupTabTextActive,
                ]}
              >
                {groupLabel}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Category Budget Items */}
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>
          {t('section.smart_planning', 'Category Spending Guardrails')}
        </Text>
        <Text style={styles.sectionSub}>Tap category to recalibrate</Text>
      </View>

      {filteredBudgets.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>No budget categories defined in this group.</Text>
        </View>
      ) : (
        filteredBudgets.map((item) => {
          const group = getCategoryGroup(item.category);
          const percent = item.estimated > 0 ? Math.round((item.actual / item.estimated) * 100) : 0;
          const isNearLimit = percent >= 85;
          const isOverLimit = percent >= 100;

          return (
            <TouchableOpacity
              key={item.id}
              style={styles.budgetItemCard}
              onPress={() => onSelectCategoryForRebalance && onSelectCategoryForRebalance(item.category as BudgetCategory)}
              activeOpacity={0.75}
            >
              <View style={styles.itemHeader}>
                <View>
                  <Text style={styles.categoryName}>{item.category}</Text>
                  <Text style={styles.groupBadgeText}>{group} (50/30/20)</Text>
                </View>
                <View style={styles.spentContainer}>
                  <Text style={styles.spentAmount}>
                    {formatAmount(item.actual)} / {formatAmount(item.estimated)}
                  </Text>
                  <Text
                    style={[
                      styles.percentLabel,
                      isOverLimit ? styles.textRed : isNearLimit ? styles.textAmber : styles.textGreen,
                    ]}
                  >
                    {percent}%
                  </Text>
                </View>
              </View>

              <View style={styles.progressBarBackground}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${Math.min(100, percent)}%`,
                      backgroundColor: isOverLimit ? '#F43F5E' : isNearLimit ? '#F59E0B' : '#10B981',
                    },
                  ]}
                />
              </View>

              {isNearLimit && (
                <View style={styles.warningNote}>
                  <AlertTriangle size={13} color="#F59E0B" />
                  <Text style={styles.warningText}>
                    {t('budget.warning_limit', `Approaching limit (${percent}%). AI rebalancing recommended.`).replace('{percent}', String(percent))}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  headerCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 20,
    marginTop: 8,
  },
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerCardLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  headerCardValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
    marginTop: 4,
  },
  capacityBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
  },
  capacityText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
  },
  progressBarBackground: {
    height: 7,
    backgroundColor: '#020617',
    borderRadius: 100,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 100,
  },
  headerBtnsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  rebalanceBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  rebalanceBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
  },
  sweepBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  sweepBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#38BDF8',
  },
  sweepBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10B981',
  },
  sectionSub: {
    fontSize: 11,
    color: '#64748B',
  },
  groupSwitchRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  groupTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  groupTabActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: '#38BDF8',
  },
  groupTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  groupTabTextActive: {
    color: '#38BDF8',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  budgetItemCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 16,
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  groupBadgeText: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  spentContainer: {
    alignItems: 'flex-end',
  },
  spentAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E2E8F0',
  },
  percentLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  textGreen: {
    color: '#10B981',
  },
  textAmber: {
    color: '#F59E0B',
  },
  textRed: {
    color: '#F43F5E',
  },
  warningNote: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  warningText: {
    fontSize: 11,
    color: '#F59E0B',
  },
  emptyBox: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 12,
  },
});
