import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  Camera,
  Plus,
  ArrowRight,
  Calculator,
  AlertTriangle,
  ChevronRight,
  Wallet,
  Receipt,
  PieChart,
  Repeat,
  BarChart3,
  HandCoins,
  Landmark,
} from 'lucide-react-native';
import { BudgetItem } from '@workspace/shared';
import {
  LanguageCode,
  TRANSLATIONS,
  formatCurrencyLocale,
} from '../i18n/translations';
import { AdMobBanner } from './AdMobBanner';

interface OverviewTabProps {
  currency: string;
  totalLiquidCash: number;
  monthlyInflow: number;
  monthlyOutflow: number;
  netWorth: number;
  healthScore: number;
  scoreRating: string;
  budgetItems: BudgetItem[];
  userName?: string;
  isVaultUnlocked?: boolean;
  selectedLanguage?: string;
  userTier?: 'free' | 'pro';
  onOpenAddExpense: () => void;
  onOpenAddIncome?: () => void;
  onOpenScanReceipt: () => void;
  onOpenCalculator: () => void;
  onNavigateToTab: (tab: string) => void;
  onOpenSubscriptionModal?: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  currency,
  totalLiquidCash,
  monthlyInflow,
  monthlyOutflow,
  netWorth,
  healthScore,
  scoreRating,
  budgetItems,
  userName = 'Habib',
  isVaultUnlocked = true,
  selectedLanguage = 'en',
  userTier = 'free',
  onOpenAddExpense,
  onOpenAddIncome,
  onOpenScanReceipt,
  onOpenCalculator,
  onNavigateToTab,
  onOpenSubscriptionModal,
}) => {
  const langKey = (selectedLanguage as LanguageCode) || 'en';
  const t = (k: string, fb: string) => TRANSLATIONS[langKey]?.[k] || TRANSLATIONS.en[k] || fb;

  const hour = new Date().getHours();
  const getGreeting = () => {
    if (langKey === 'bn') return hour < 12 ? 'শুভ সকাল' : hour < 18 ? 'শুভ অপরাহ্ন' : 'শুভ সন্ধ্যা';
    if (langKey === 'hi') return hour < 12 ? 'सुप्रभात' : hour < 18 ? 'शुभ दोपहर' : 'शुभ संध्या';
    if (langKey === 'es') return hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';
    if (langKey === 'ar') return hour < 12 ? 'صباح الخير' : 'مساء الخير';
    if (langKey === 'fr') return hour < 18 ? 'Bonjour' : 'Bonsoir';
    if (langKey === 'de') return hour < 12 ? 'Guten Morgen' : hour < 18 ? 'Guten Tag' : 'Guten Abend';
    return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  };
  const greeting = getGreeting();
  const firstName = userName ? userName.split(' ')[0] : 'Member';

  const savingsRate = monthlyInflow > 0
    ? Math.max(0, Math.round(((monthlyInflow - monthlyOutflow) / monthlyInflow) * 100))
    : 0;

  const runwayMonths = monthlyOutflow > 0
    ? (totalLiquidCash / monthlyOutflow).toFixed(1)
    : '0.0';

  const numericRunway = parseFloat(runwayMonths);
  const isRunwaySolid = numericRunway >= 6;
  const isRunwayWarning = numericRunway < 3;

  // 50/30/20 actual sums
  const needsAllocated = budgetItems
    .filter((b) => ['House Rent', 'Electricity & Bills', 'Groceries', 'Healthcare'].includes(b.category))
    .reduce((s, b) => s + (b.estimated || 0), 0);
  const needsSpent = budgetItems
    .filter((b) => ['House Rent', 'Electricity & Bills', 'Groceries', 'Healthcare'].includes(b.category))
    .reduce((s, b) => s + (b.actual || 0), 0);

  const wantsAllocated = budgetItems
    .filter((b) => ['Food & Dining', 'Travel', 'Shopping', 'Entertainment', 'Other'].includes(b.category))
    .reduce((s, b) => s + (b.estimated || 0), 0);
  const wantsSpent = budgetItems
    .filter((b) => ['Food & Dining', 'Travel', 'Shopping', 'Entertainment', 'Other'].includes(b.category))
    .reduce((s, b) => s + (b.actual || 0), 0);

  const savingsAllocated = budgetItems
    .filter((b) => ['Savings', 'Investments', 'Emergency Fund'].includes(b.category))
    .reduce((s, b) => s + (b.estimated || 0), 0);
  const savingsSpent = budgetItems
    .filter((b) => ['Savings', 'Investments', 'Emergency Fund'].includes(b.category))
    .reduce((s, b) => s + (b.actual || 0), 0);

  const formatAmount = (val: number) => {
    if (!isVaultUnlocked) return '••••••••';
    return formatCurrencyLocale(val, currency, langKey);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      {/* 1. WELCOME & QUICK ACTION COMMAND BAR (Web Parity) */}
      <View style={styles.welcomeCard}>
        <View style={styles.welcomeHeaderRow}>
          <View>
            <View style={styles.welcomeNameRow}>
              <Text style={styles.welcomeTitle}>{greeting}, {firstName}</Text>
              <View style={[styles.privacyPill, isVaultUnlocked ? styles.privacyPillGreen : styles.privacyPillAmber]}>
                <View style={[styles.privacyDot, isVaultUnlocked ? styles.privacyDotGreen : styles.privacyDotAmber]} />
                <Text style={[styles.privacyPillText, isVaultUnlocked ? styles.privacyPillTextGreen : styles.privacyPillTextAmber]}>
                  {isVaultUnlocked ? (langKey === 'bn' ? 'দৃশ্যমান' : 'Visible') : (langKey === 'bn' ? 'লুকানো' : 'Hidden')}
                </Text>
              </View>
            </View>
            <Text style={styles.welcomeSub}>
              {langKey === 'bn' ? 'আপনার আয়, বাজেট ও খরচ এক নজরে' : 'Your money at a glance — income, budgets and spending in one place'}
            </Text>
          </View>
        </View>

        {/* Primary 1-Tap Daily Action Buttons matching Web */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.btnExpense}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onOpenAddExpense();
            }}
            activeOpacity={0.8}
          >
            <Plus size={16} color="#FFFFFF" />
            <Text style={styles.btnActionText}>{t('action.record_expense', 'Add Expense')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnIncome}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (onOpenAddIncome) onOpenAddIncome();
              else onNavigateToTab('income');
            }}
            activeOpacity={0.8}
          >
            <TrendingUp size={16} color="#FFFFFF" />
            <Text style={styles.btnActionText}>{t('action.record_income', 'Add Income')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnScan}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onOpenScanReceipt();
            }}
            activeOpacity={0.8}
          >
            <Camera size={16} color="#4F46E5" />
            <Text style={styles.btnScanText}>{t('action.scan_receipt', 'Scan Receipt')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. CURRENT BALANCE & CAPITAL POSITION BANNER (Dark Slate Gradient) */}
      <View style={styles.balanceHeroCard}>
        <View style={styles.heroTopRow}>
          <View style={styles.liveIndicatorRow}>
            <Wallet size={14} color="#34D399" />
            <Text style={styles.liveIndicatorText}>CURRENT BALANCE</Text>
            <View style={styles.livePill}>
              <View style={styles.livePillDot} />
              <Text style={styles.livePillText}>Live</Text>
            </View>
          </View>
        </View>

        <Text style={styles.heroBalanceText}>
          {formatAmount(totalLiquidCash)}
        </Text>

        {/* Position Row */}
        <View style={styles.positionRow}>
          <View style={styles.positionItem}>
            <View style={[styles.posDot, { backgroundColor: '#34D399' }]} />
            <Text style={styles.posLabel}>Net Worth: </Text>
            <Text style={styles.posVal}>{formatAmount(netWorth)}</Text>
          </View>
          <View style={styles.positionItem}>
            <View style={[styles.posDot, { backgroundColor: '#60A5FA' }]} />
            <Text style={styles.posLabel}>Savings Rate: </Text>
            <Text style={styles.posVal}>{savingsRate}%</Text>
          </View>
        </View>

        {/* 4 Quick Hub Navigation Cards on Hero */}
        <View style={styles.hubGrid}>
          <TouchableOpacity
            style={styles.hubTile}
            onPress={() => onNavigateToTab('income')}
            activeOpacity={0.7}
          >
            <Text style={styles.hubTileLabel}>INFLOW</Text>
            <Text style={[styles.hubTileVal, { color: '#34D399' }]}>
              +{formatAmount(monthlyInflow)}
            </Text>
            <Text style={styles.hubTileSub}>Income Hub →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.hubTile}
            onPress={() => onNavigateToTab('daily_expenses')}
            activeOpacity={0.7}
          >
            <Text style={styles.hubTileLabel}>OUTFLOW</Text>
            <Text style={[styles.hubTileVal, { color: '#F87171' }]}>
              -{formatAmount(monthlyOutflow)}
            </Text>
            <Text style={styles.hubTileSub}>Expenses →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.hubTile}
            onPress={() => onNavigateToTab('loans')}
            activeOpacity={0.7}
          >
            <Text style={styles.hubTileLabel}>DEBT / EMI</Text>
            <Text style={styles.hubTileVal}>Active</Text>
            <Text style={styles.hubTileSub}>Bank Loans →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.hubTile}
            onPress={() => onNavigateToTab('loans')}
            activeOpacity={0.7}
          >
            <Text style={styles.hubTileLabel}>RECEIVABLE</Text>
            <Text style={styles.hubTileVal}>Lent</Text>
            <Text style={styles.hubTileSub}>Money Lent →</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* AdMob Banner for Free-Tier Users */}
      <AdMobBanner
        userTier={userTier}
        onUpgradePress={onOpenSubscriptionModal}
        placement="overview_hero_banner"
        style={{ marginBottom: 14 }}
      />

      {/* 3. Emergency Runway Armor Card */}
      <View style={styles.armorCard}>
        <View style={styles.armorHeader}>
          {isRunwaySolid ? (
            <ShieldCheck size={24} color="#10B981" />
          ) : isRunwayWarning ? (
            <ShieldAlert size={24} color="#EF4444" />
          ) : (
            <ShieldCheck size={24} color="#F59E0B" />
          )}
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.armorTitle}>Emergency Runway Armor</Text>
            <Text style={styles.armorSub}>
              {isRunwaySolid
                ? '🟢 Robust Financial Armor (>6 Months)'
                : isRunwayWarning
                ? '⚠️ Critical Runway Alert (<3 Months)'
                : '🟡 Moderate Buffer (3-6 Months)'}
            </Text>
          </View>
          <View style={styles.armorBadge}>
            <Text style={styles.armorBadgeText}>{runwayMonths} Mo</Text>
          </View>
        </View>
        <View style={styles.barBackground}>
          <View
            style={[
              styles.barFill,
              {
                width: `${Math.min(100, (numericRunway / 6) * 100)}%`,
                backgroundColor: isRunwaySolid ? '#10B981' : isRunwayWarning ? '#EF4444' : '#F59E0B',
              },
            ]}
          />
        </View>
      </View>

      {/* 4. Financial Health Score & 50/30/20 Guardrails */}
      <View style={styles.healthCard}>
        <View style={styles.healthHeader}>
          <View>
            <Text style={styles.healthTitle}>Financial Health Score</Text>
            <Text style={styles.healthSub}>Automated 50/30/20 & liquidity audit</Text>
          </View>
          <View style={styles.scoreCircle}>
            <Text style={styles.scoreNumber}>{healthScore}</Text>
            <Text style={styles.scoreMax}>/100</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* 50/30/20 Mini Breakdown */}
        <View style={styles.ruleSection}>
          <View style={styles.ruleRow}>
            <Text style={styles.ruleLabel}>Needs (50% Target)</Text>
            <Text style={styles.ruleAmount}>
              {formatAmount(needsSpent)} / {formatAmount(needsAllocated)}
            </Text>
          </View>
          <View style={styles.barBackground}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${needsAllocated > 0 ? Math.min(100, (needsSpent / needsAllocated) * 100) : 0}%`,
                  backgroundColor: '#38BDF8',
                },
              ]}
            />
          </View>

          <View style={[styles.ruleRow, { marginTop: 10 }]}>
            <Text style={styles.ruleLabel}>Wants (30% Target)</Text>
            <Text style={styles.ruleAmount}>
              {formatAmount(wantsSpent)} / {formatAmount(wantsAllocated)}
            </Text>
          </View>
          <View style={styles.barBackground}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${wantsAllocated > 0 ? Math.min(100, (wantsSpent / wantsAllocated) * 100) : 0}%`,
                  backgroundColor: '#F59E0B',
                },
              ]}
            />
          </View>

          <View style={[styles.ruleRow, { marginTop: 10 }]}>
            <Text style={styles.ruleLabel}>Savings & Investments (20% Target)</Text>
            <Text style={styles.ruleAmount}>
              {formatAmount(savingsSpent)} / {formatAmount(savingsAllocated)}
            </Text>
          </View>
          <View style={styles.barBackground}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${savingsAllocated > 0 ? Math.min(100, (savingsSpent / savingsAllocated) * 100) : 0}%`,
                  backgroundColor: '#10B981',
                },
              ]}
            />
          </View>
        </View>
      </View>

      {/* 5. Complete Financial Suite Quick Nav */}
      <View style={styles.suiteSection}>
        <Text style={styles.sectionHeading}>Financial Intelligence Hubs</Text>
        <View style={styles.suiteRow}>
          <TouchableOpacity
            style={styles.suiteItem}
            onPress={() => onNavigateToTab('recurring')}
            activeOpacity={0.7}
          >
            <View style={[styles.suiteIconWrap, { backgroundColor: 'rgba(2, 132, 199, 0.15)' }]}>
              <Repeat size={18} color="#38BDF8" />
            </View>
            <Text style={styles.suiteItemTitle}>Subscriptions</Text>
            <Text style={styles.suiteItemDesc}>Recurring Rules</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.suiteItem}
            onPress={() => onNavigateToTab('analytics')}
            activeOpacity={0.7}
          >
            <View style={[styles.suiteIconWrap, { backgroundColor: 'rgba(217, 119, 6, 0.15)' }]}>
              <BarChart3 size={18} color="#FBBF24" />
            </View>
            <Text style={styles.suiteItemTitle}>Analytics</Text>
            <Text style={styles.suiteItemDesc}>Cash Flow Trends</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.suiteItem}
            onPress={() => onNavigateToTab('investment')}
            activeOpacity={0.7}
          >
            <View style={[styles.suiteIconWrap, { backgroundColor: 'rgba(5, 150, 105, 0.15)' }]}>
              <Sparkles size={18} color="#34D399" />
            </View>
            <Text style={styles.suiteItemTitle}>Wealth Growth</Text>
            <Text style={styles.suiteItemDesc}>Asset Allocation</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 110,
  },
  welcomeCard: {
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  welcomeHeaderRow: {
    marginBottom: 14,
  },
  welcomeNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  privacyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
  },
  privacyPillGreen: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  privacyPillAmber: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  privacyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  privacyDotGreen: {
    backgroundColor: '#10B981',
  },
  privacyDotAmber: {
    backgroundColor: '#F59E0B',
  },
  privacyPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  privacyPillTextGreen: {
    color: '#34D399',
  },
  privacyPillTextAmber: {
    color: '#FBBF24',
  },
  welcomeSub: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 16,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  btnExpense: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E11D48',
    paddingVertical: 10,
    borderRadius: 14,
    gap: 4,
  },
  btnIncome: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#059669',
    paddingVertical: 10,
    borderRadius: 14,
    gap: 4,
  },
  btnScan: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
    paddingVertical: 10,
    borderRadius: 14,
    gap: 4,
  },
  btnActionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  btnScanText: {
    color: '#818CF8',
    fontSize: 11,
    fontWeight: '700',
  },
  balanceHeroCard: {
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  liveIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveIndicatorText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#34D399',
    letterSpacing: 0.8,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  livePillDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#34D399',
  },
  livePillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#34D399',
  },
  heroBalanceText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  positionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  positionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  posDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  posLabel: {
    fontSize: 11,
    color: '#94A3B8',
  },
  posVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  hubGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  hubTile: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 14,
    padding: 8,
  },
  hubTileLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#94A3B8',
    marginBottom: 2,
  },
  hubTileVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  hubTileSub: {
    fontSize: 8,
    color: '#64748B',
  },
  armorCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
  },
  armorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  armorTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  armorSub: {
    fontSize: 11,
    color: '#94A3B8',
  },
  armorBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  armorBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  barBackground: {
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    borderRadius: 3,
  },
  healthCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
  },
  healthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  healthTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  healthSub: {
    fontSize: 11,
    color: '#94A3B8',
  },
  scoreCircle: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  scoreNumber: {
    fontSize: 18,
    fontWeight: '900',
    color: '#10B981',
  },
  scoreMax: {
    fontSize: 11,
    color: '#64748B',
    marginLeft: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginVertical: 14,
  },
  ruleSection: {
    gap: 6,
  },
  ruleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  ruleLabel: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
  },
  ruleAmount: {
    fontSize: 11,
    color: '#F8FAFC',
    fontWeight: '700',
  },
  suiteSection: {
    marginBottom: 16,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 10,
  },
  suiteRow: {
    flexDirection: 'row',
    gap: 10,
  },
  suiteItem: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    alignItems: 'center',
  },
  suiteIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  suiteItemTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  suiteItemDesc: {
    fontSize: 9,
    color: '#94A3B8',
    textAlign: 'center',
  },
});
