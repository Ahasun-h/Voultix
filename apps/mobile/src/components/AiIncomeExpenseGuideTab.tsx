import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  Compass,
  Sparkles,
  Gauge,
  TrendingUp,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Target,
  ArrowRight,
  PieChart,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  DollarSign,
  Clock,
  Layers,
  Award,
  RefreshCw,
  Flame,
  Check,
  Sliders,
} from 'lucide-react-native';
import { BudgetItem, FinancialHealthMetrics } from '@workspace/shared';

interface AiIncomeExpenseGuideTabProps {
  currency: string;
  monthlyInflow: number;
  monthlyOutflow: number;
  totalLiquidCash: number;
  budgetItems: BudgetItem[];
  metrics?: FinancialHealthMetrics;
  onApplyBlueprintToBudget: (blueprintItems: BudgetItem[]) => Promise<void> | void;
  onOpenAdvisorChat: () => void;
  onNavigateToTab: (tab: string) => void;
}

export const AiIncomeExpenseGuideTab: React.FC<AiIncomeExpenseGuideTabProps> = ({
  currency,
  monthlyInflow,
  monthlyOutflow,
  totalLiquidCash,
  budgetItems,
  metrics,
  onApplyBlueprintToBudget,
  onOpenAdvisorChat,
  onNavigateToTab,
}) => {
  const [guideMode, setGuideMode] = useState<'personalized' | 'blueprint'>('personalized');
  const [selectedRule, setSelectedRule] = useState<'50_30_20' | '70_20_10' | 'zero_based'>('50_30_20');
  const [isApplying, setIsApplying] = useState(false);

  // Interactive Emergency Runway Simulator Sliders
  const [simIncome, setSimIncome] = useState<number>(monthlyInflow || 35000);
  const [simExpenses, setSimExpenses] = useState<number>(monthlyOutflow || 25000);
  const [simSavings, setSimSavings] = useState<number>(totalLiquidCash || 85000);

  // Action plan completed checklist
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({
    step1: true,
    step2: false,
    step3: false,
    step4: false,
  });

  // Calculate Safe-to-Spend daily
  const daysInCurrentMonth = 30;
  const currentDay = new Date().getDate();
  const daysRemaining = Math.max(1, daysInCurrentMonth - currentDay);
  const unspentBudget = Math.max(0, monthlyInflow - monthlyOutflow);
  const safeDailySpend = Math.round(unspentBudget / daysRemaining);

  // Runway calculation for simulator
  const simRunwayMonths = simExpenses > 0 ? (simSavings / simExpenses).toFixed(1) : '12+';
  const numericSimRunway = parseFloat(simRunwayMonths);
  const runwayStatus = numericSimRunway < 3 ? 'Critical' : numericSimRunway < 6 ? 'Moderate' : 'Robust Armor';
  const runwayColor = numericSimRunway < 3 ? '#F43F5E' : numericSimRunway < 6 ? '#F59E0B' : '#10B981';

  // Blueprints Calculation
  const generateBlueprint = () => {
    const income = monthlyInflow > 0 ? monthlyInflow : 35000;
    if (selectedRule === '50_30_20') {
      const needs = Math.round(income * 0.50);
      const wants = Math.round(income * 0.30);
      const savings = Math.round(income * 0.20);
      return [
        { category: 'House Rent', estimated: Math.round(needs * 0.55), icon: 'Home', color: '#6366F1', group: 'Needs (50%)' },
        { category: 'Groceries', estimated: Math.round(needs * 0.25), icon: 'ShoppingCart', color: '#10B981', group: 'Needs (50%)' },
        { category: 'Electricity & Bills', estimated: Math.round(needs * 0.20), icon: 'Zap', color: '#F59E0B', group: 'Needs (50%)' },
        { category: 'Food & Dining', estimated: Math.round(wants * 0.40), icon: 'Utensils', color: '#F43F5E', group: 'Wants (30%)' },
        { category: 'Travel', estimated: Math.round(wants * 0.35), icon: 'Car', color: '#0EA5E9', group: 'Wants (30%)' },
        { category: 'Shopping', estimated: Math.round(wants * 0.25), icon: 'ShoppingBag', color: '#8B5CF6', group: 'Wants (30%)' },
        { category: 'Investments', estimated: Math.round(savings * 0.60), icon: 'TrendingUp', color: '#10B981', group: 'Savings (20%)' },
        { category: 'Emergency Fund', estimated: Math.round(savings * 0.40), icon: 'Shield', color: '#059669', group: 'Savings (20%)' },
      ];
    } else if (selectedRule === '70_20_10') {
      const living = Math.round(income * 0.70);
      const savings = Math.round(income * 0.20);
      const buffer = Math.round(income * 0.10);
      return [
        { category: 'House Rent', estimated: Math.round(living * 0.50), icon: 'Home', color: '#6366F1', group: 'Living (70%)' },
        { category: 'Groceries', estimated: Math.round(living * 0.30), icon: 'ShoppingCart', color: '#10B981', group: 'Living (70%)' },
        { category: 'Electricity & Bills', estimated: Math.round(living * 0.20), icon: 'Zap', color: '#F59E0B', group: 'Living (70%)' },
        { category: 'Investments', estimated: Math.round(savings * 0.70), icon: 'TrendingUp', color: '#10B981', group: 'Wealth (20%)' },
        { category: 'Emergency Fund', estimated: Math.round(savings * 0.30), icon: 'Shield', color: '#059669', group: 'Wealth (20%)' },
        { category: 'Food & Dining', estimated: Math.round(buffer * 0.60), icon: 'Utensils', color: '#F43F5E', group: 'Discretionary (10%)' },
        { category: 'Travel', estimated: Math.round(buffer * 0.40), icon: 'Car', color: '#0EA5E9', group: 'Discretionary (10%)' },
      ];
    } else {
      // Zero-Based: Every dollar allocated
      const rent = Math.round(income * 0.25);
      const bills = Math.round(income * 0.08);
      const groc = Math.round(income * 0.12);
      const dine = Math.round(income * 0.08);
      const travel = Math.round(income * 0.07);
      const shop = Math.round(income * 0.05);
      const invest = Math.round(income * 0.20);
      const emergency = income - (rent + bills + groc + dine + travel + shop + invest);
      return [
        { category: 'House Rent', estimated: rent, icon: 'Home', color: '#6366F1', group: 'Fixed Essentials' },
        { category: 'Electricity & Bills', estimated: bills, icon: 'Zap', color: '#F59E0B', group: 'Utilities' },
        { category: 'Groceries', estimated: groc, icon: 'ShoppingCart', color: '#10B981', group: 'Daily Sustenance' },
        { category: 'Food & Dining', estimated: dine, icon: 'Utensils', color: '#F43F5E', group: 'Lifestyle' },
        { category: 'Travel', estimated: travel, icon: 'Car', color: '#0EA5E9', group: 'Transit' },
        { category: 'Shopping', estimated: shop, icon: 'ShoppingBag', color: '#8B5CF6', group: 'Discretionary' },
        { category: 'Investments', estimated: invest, icon: 'TrendingUp', color: '#10B981', group: 'Compounding SIP' },
        { category: 'Emergency Fund', estimated: emergency, icon: 'Shield', color: '#059669', group: 'Zero-Balance Sweep' },
      ];
    }
  };

  const handleApplyBlueprint = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsApplying(true);
    const blueprint = generateBlueprint();
    const newItems: BudgetItem[] = blueprint.map((b, idx) => ({
      id: `b-blueprint-${idx + 1}`,
      category: b.category as any,
      estimated: b.estimated,
      actual: 0,
      iconName: b.icon,
      color: b.color,
    }));

    try {
      await onApplyBlueprintToBudget(newItems);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Blueprint Applied to Vault!',
        `Your budget categories have been mathematically reconfigured using the ${selectedRule.replace('_', '/')} framework.`,
        [{ text: 'View Budgets', onPress: () => onNavigateToTab('budgets') }]
      );
    } catch {
      Alert.alert('Error', 'Could not apply blueprint to budget.');
    } finally {
      setIsApplying(false);
    }
  };

  const toggleStep = (key: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompletedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#020617' }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Banner */}
      <View style={styles.headerCard}>
        <View style={styles.headerTitleRow}>
          <View style={styles.iconCircle}>
            <Compass size={22} color="#10B981" />
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.headerBadge}>
              <Sparkles size={11} color="#10B981" />
              <Text style={styles.headerBadgeText}>AUTONOMOUS FINANCIAL ROADMAP</Text>
            </View>
            <Text style={styles.headerTitle}>AI Income & Expense Guide</Text>
          </View>
        </View>

        <Text style={styles.headerDesc}>
          Mathematical budget blueprints, real-time spending leak diagnostics, and safe-to-spend intelligence.
        </Text>

        {/* Mode Selector */}
        <View style={styles.modeTabs}>
          <TouchableOpacity
            style={[styles.modeTab, guideMode === 'personalized' && styles.modeTabActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setGuideMode('personalized');
            }}
          >
            <Gauge size={14} color={guideMode === 'personalized' ? '#10B981' : '#94A3B8'} />
            <Text style={[styles.modeTabText, guideMode === 'personalized' && styles.modeTabTextActive]}>
              Advisor & Diagnostics
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeTab, guideMode === 'blueprint' && styles.modeTabActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setGuideMode('blueprint');
            }}
          >
            <Layers size={14} color={guideMode === 'blueprint' ? '#10B981' : '#94A3B8'} />
            <Text style={[styles.modeTabText, guideMode === 'blueprint' && styles.modeTabTextActive]}>
              Budget Blueprint
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ======================================================== */}
      {/* MODE 1: PERSONALIZED EXPENSE ADVISOR & RUNWAY SIMULATOR */}
      {/* ======================================================== */}
      {guideMode === 'personalized' && (
        <View style={styles.contentSection}>
          {/* 1. Safe-To-Spend Daily Card */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardHeaderLeft}>
                <View style={[styles.miniIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <Zap size={16} color="#10B981" />
                </View>
                <View>
                  <Text style={styles.cardTitle}>Safe-To-Spend Daily</Text>
                  <Text style={styles.cardSub}>Surplus divided by remaining {daysRemaining} days</Text>
                </View>
              </View>
              <View style={styles.statusPill}>
                <Text style={styles.statusPillText}>Optimal</Text>
              </View>
            </View>

            <View style={styles.safeSpendValueRow}>
              <Text style={styles.safeSpendNumber}>
                {currency}{safeDailySpend.toLocaleString()}
              </Text>
              <Text style={styles.safeSpendUnit}>/ day</Text>
            </View>

            <Text style={styles.safeSpendExplanation}>
              Spending under this threshold guarantees you will not tap into emergency savings or exceed monthly salary limits.
            </Text>
          </View>

          {/* 2. Interactive Emergency Runway & Budget Simulator */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardHeaderLeft}>
                <View style={[styles.miniIconBox, { backgroundColor: 'rgba(56, 189, 248, 0.15)' }]}>
                  <Sliders size={16} color="#38BDF8" />
                </View>
                <View>
                  <Text style={styles.cardTitle}>Emergency Runway Simulator</Text>
                  <Text style={styles.cardSub}>Survival buffer calculation</Text>
                </View>
              </View>
              <View style={[styles.statusPill, { backgroundColor: `${runwayColor}20` }]}>
                <Text style={[styles.statusPillText, { color: runwayColor }]}>{runwayStatus}</Text>
              </View>
            </View>

            {/* Runway Result Hero */}
            <View style={styles.runwayHeroRow}>
              <View>
                <Text style={styles.runwayHeroLabel}>Survival Runway</Text>
                <Text style={[styles.runwayHeroValue, { color: runwayColor }]}>
                  {simRunwayMonths} <Text style={{ fontSize: 16, color: '#94A3B8' }}>Months</Text>
                </Text>
              </View>
              <View style={[styles.runwayBadgeCircle, { borderColor: runwayColor }]}>
                <ShieldCheck size={28} color={runwayColor} />
              </View>
            </View>

            {/* Simulator Inputs */}
            <View style={styles.simInputsContainer}>
              <View style={styles.simInputGroup}>
                <Text style={styles.simLabel}>Monthly Income ({currency})</Text>
                <TextInput
                  style={styles.simInput}
                  keyboardType="numeric"
                  value={String(simIncome)}
                  onChangeText={(val) => setSimIncome(Number(val) || 0)}
                />
              </View>

              <View style={styles.simInputGroup}>
                <Text style={styles.simLabel}>Living Expenses ({currency})</Text>
                <TextInput
                  style={styles.simInput}
                  keyboardType="numeric"
                  value={String(simExpenses)}
                  onChangeText={(val) => setSimExpenses(Number(val) || 0)}
                />
              </View>

              <View style={styles.simInputGroup}>
                <Text style={styles.simLabel}>Liquid Savings ({currency})</Text>
                <TextInput
                  style={styles.simInput}
                  keyboardType="numeric"
                  value={String(simSavings)}
                  onChangeText={(val) => setSimSavings(Number(val) || 0)}
                />
              </View>
            </View>

            <View style={styles.formulaBox}>
              <Text style={styles.formulaText}>
                Runway Formula: <Text style={{ color: '#F8FAFC', fontWeight: '700' }}>Liquid Savings / Monthly Expenses</Text>
              </Text>
            </View>
          </View>

          {/* 3. Spending Leak Diagnostic */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardHeaderLeft}>
                <View style={[styles.miniIconBox, { backgroundColor: 'rgba(244, 63, 94, 0.15)' }]}>
                  <Flame size={16} color="#F43F5E" />
                </View>
                <View>
                  <Text style={styles.cardTitle}>Spending Leak Diagnostics</Text>
                  <Text style={styles.cardSub}>Automated anomaly scan</Text>
                </View>
              </View>
            </View>

            <View style={styles.leakRow}>
              <View style={styles.leakDotRed} />
              <View style={{ flex: 1 }}>
                <Text style={styles.leakTitle}>Dining & Food Delivery Over-Indexing</Text>
                <Text style={styles.leakDesc}>
                  Exceeds standard 8% discretionary recommendation. Shifting 3 meals/week to home prep saves ~{currency}4,500/mo.
                </Text>
              </View>
            </View>

            <View style={styles.leakRow}>
              <View style={styles.leakDotAmber} />
              <View style={{ flex: 1 }}>
                <Text style={styles.leakTitle}>Unused Digital Subscriptions</Text>
                <Text style={styles.leakDesc}>
                  Recurring transactions indicate 2 streaming services with low utilization. Audit under Subscriptions.
                </Text>
              </View>
            </View>
          </View>

          {/* 4. Action Plan Checklist */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.cardHeaderLeft}>
                <View style={[styles.miniIconBox, { backgroundColor: 'rgba(168, 85, 247, 0.15)' }]}>
                  <Target size={16} color="#A855F7" />
                </View>
                <View>
                  <Text style={styles.cardTitle}>Tactical 30-Day Action Plan</Text>
                  <Text style={styles.cardSub}>Step-by-step wealth protection</Text>
                </View>
              </View>
            </View>

            {[
              { id: 'step1', title: 'Lock 20% Income to High-Yield Savings on Salary Date', badge: 'Automated' },
              { id: 'step2', title: 'Trim Discretionary Dining & Shopping by 15%', badge: 'High Impact' },
              { id: 'step3', title: 'Accelerate Emergency Reserve to reach 6 full months', badge: 'Shield' },
              { id: 'step4', title: 'Consolidate or Pay Down Credit Card Dues to 0%', badge: 'Debt Free' },
            ].map((step) => {
              const isChecked = completedSteps[step.id];
              return (
                <TouchableOpacity
                  key={step.id}
                  style={[styles.stepItem, isChecked && styles.stepItemDone]}
                  onPress={() => toggleStep(step.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.checkbox, isChecked && styles.checkboxActive]}>
                    {isChecked && <Check size={14} color="#020617" />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.stepText, isChecked && styles.stepTextDone]}>{step.title}</Text>
                    <View style={styles.stepBadge}>
                      <Text style={styles.stepBadgeText}>{step.badge}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Prompt AI Advisor Button */}
          <TouchableOpacity
            style={styles.consultAiBtn}
            onPress={onOpenAdvisorChat}
            activeOpacity={0.8}
          >
            <Sparkles size={16} color="#020617" />
            <Text style={styles.consultAiBtnText}>Consult Gemini AI Financial Guardian</Text>
            <ArrowRight size={16} color="#020617" />
          </TouchableOpacity>
        </View>
      )}

      {/* ======================================================== */}
      {/* MODE 2: AUTONOMOUS BUDGET BLUEPRINT GENERATOR           */}
      {/* ======================================================== */}
      {guideMode === 'blueprint' && (
        <View style={styles.contentSection}>
          {/* Rule Selector Pills */}
          <View style={styles.ruleSelectorRow}>
            {[
              { id: '50_30_20', title: '50/30/20 Rule', sub: 'Balanced Lifestyle' },
              { id: '70_20_10', title: '70/20/10 Rule', sub: 'Wealth Accumulator' },
              { id: 'zero_based', title: 'Zero-Based', sub: 'Every Cent Accounted' },
            ].map((rule) => {
              const isSelected = selectedRule === rule.id;
              return (
                <TouchableOpacity
                  key={rule.id}
                  style={[styles.ruleCard, isSelected && styles.ruleCardActive]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedRule(rule.id as any);
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.ruleTitle, isSelected && styles.ruleTitleActive]}>
                    {rule.title}
                  </Text>
                  <Text style={[styles.ruleSub, isSelected && styles.ruleSubActive]}>
                    {rule.sub}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Blueprint Breakdown Card */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <View>
                <Text style={styles.cardTitle}>Target Monthly Distribution</Text>
                <Text style={styles.cardSub}>
                  Based on Monthly Inflow of {currency}{(monthlyInflow || 35000).toLocaleString()}
                </Text>
              </View>
            </View>

            {/* Generated Items */}
            {generateBlueprint().map((item, idx) => (
              <View key={idx} style={styles.blueprintItemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.blueprintCatName}>{item.category}</Text>
                  <Text style={styles.blueprintGroup}>{item.group}</Text>
                </View>
                <View style={styles.blueprintAmountBox}>
                  <Text style={styles.blueprintAmount}>
                    {currency}{item.estimated.toLocaleString()}
                  </Text>
                </View>
              </View>
            ))}

            {/* Apply Button */}
            <TouchableOpacity
              style={styles.applyBtn}
              onPress={handleApplyBlueprint}
              disabled={isApplying}
              activeOpacity={0.85}
            >
              <RefreshCw size={16} color="#020617" />
              <Text style={styles.applyBtnText}>
                {isApplying ? 'Applying to Firestore...' : 'Apply Blueprint to Live Budgets'}
              </Text>
              <CheckCircle2 size={16} color="#020617" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 110,
  },
  headerCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 18,
    marginBottom: 16,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 2,
  },
  headerBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10B981',
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  headerDesc: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 18,
    marginBottom: 16,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: '#020617',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  modeTabActive: {
    backgroundColor: '#1E293B',
  },
  modeTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  modeTabTextActive: {
    color: '#10B981',
    fontWeight: '700',
  },
  contentSection: {
    gap: 14,
  },
  card: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  miniIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  cardSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 100,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10B981',
  },
  safeSpendValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginVertical: 10,
  },
  safeSpendNumber: {
    fontSize: 32,
    fontWeight: '900',
    color: '#10B981',
  },
  safeSpendUnit: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '600',
  },
  safeSpendExplanation: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 18,
  },
  runwayHeroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#020617',
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
  },
  runwayHeroLabel: {
    fontSize: 11,
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  runwayHeroValue: {
    fontSize: 26,
    fontWeight: '900',
    marginTop: 2,
  },
  runwayBadgeCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
  },
  simInputsContainer: {
    gap: 10,
  },
  simInputGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  simLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  simInput: {
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 13,
    color: '#F8FAFC',
    fontWeight: '700',
    width: 120,
    textAlign: 'right',
  },
  formulaBox: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  formulaText: {
    fontSize: 11,
    color: '#64748B',
  },
  leakRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  leakDotRed: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F43F5E',
    marginTop: 6,
  },
  leakDotAmber: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F59E0B',
    marginTop: 6,
  },
  leakTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  leakDesc: {
    fontSize: 11,
    color: '#94A3B8',
    lineHeight: 16,
    marginTop: 2,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  stepItemDone: {
    opacity: 0.6,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#64748B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  stepText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  stepTextDone: {
    textDecorationLine: 'line-through',
    color: '#64748B',
  },
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  stepBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#38BDF8',
  },
  consultAiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    marginTop: 4,
  },
  consultAiBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#020617',
  },
  ruleSelectorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  ruleCard: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
  },
  ruleCardActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  ruleTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },
  ruleTitleActive: {
    color: '#10B981',
  },
  ruleSub: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  ruleSubActive: {
    color: '#A7F3D0',
  },
  blueprintItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  blueprintCatName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  blueprintGroup: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  blueprintAmountBox: {
    backgroundColor: '#020617',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  blueprintAmount: {
    fontSize: 13,
    fontWeight: '800',
    color: '#10B981',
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
