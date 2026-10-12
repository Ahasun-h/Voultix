import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  Layers,
  Search,
  X,
  TrendingUp,
  HandCoins,
  Landmark,
  Receipt,
  PieChart,
  Repeat,
  Bot,
  Compass,
  Sliders,
  BarChart3,
  Sparkles,
  Camera,
  PiggyBank,
  Calculator,
  Bell,
  Crown,
  Globe,
  Shield,
  RefreshCw,
  LogOut,
  ChevronRight,
  Zap,
} from 'lucide-react-native';

import {
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  LanguageCode,
} from '../i18n/translations';
import { AdMobBanner } from './AdMobBanner';

export type HubCategory = 'all' | 'core' | 'ai' | 'automation' | 'settings';

export interface AllHubsTabProps {
  currency: string;
  userName?: string;
  selectedLanguage?: string;
  userTier?: 'free' | 'pro';
  onNavigateToTab: (tab: any) => void;
  onOpenRebalancer: () => void;
  onOpenSweepModal: () => void;
  onOpenCalculator: () => void;
  onOpenPushModal: () => void;
  onOpenSubscriptionModal: () => void;
  onOpenLanguageModal: () => void;
  onOpenAdminModal: () => void;
  onOpenAccountModal: () => void;
  onLock: () => void;
}

interface HubItem {
  id: string;
  category: 'core' | 'ai' | 'automation' | 'settings';
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  icon: any;
  iconColor: string;
  iconBg: string;
  action: () => void;
}

export const AllHubsTab: React.FC<AllHubsTabProps> = ({
  currency,
  userName = 'User',
  selectedLanguage = 'en',
  userTier = 'free',
  onNavigateToTab,
  onOpenRebalancer,
  onOpenSweepModal,
  onOpenCalculator,
  onOpenPushModal,
  onOpenSubscriptionModal,
  onOpenLanguageModal,
  onOpenAdminModal,
  onOpenAccountModal,
  onLock,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<HubCategory>('all');

  const langKey = (selectedLanguage as LanguageCode) || 'en';
  const currentLangInfo = useMemo(() => {
    return SUPPORTED_LANGUAGES.find((l) => l.code === langKey) || SUPPORTED_LANGUAGES[0];
  }, [langKey]);

  const hubs: HubItem[] = useMemo(
    () => [
      // 1. Core Financial Management
      {
        id: 'income',
        category: 'core',
        title: 'Income Hub',
        subtitle: 'Inflows, salary streams & annual run-rate',
        badge: 'Core',
        badgeColor: '#10B981',
        icon: TrendingUp,
        iconColor: '#10B981',
        iconBg: 'rgba(16, 185, 129, 0.15)',
        action: () => onNavigateToTab('income'),
      },
      {
        id: 'loans',
        category: 'core',
        title: 'Loans & Debt Hub',
        subtitle: 'Bank loans, monthly EMIs & money lent',
        badge: 'Debts',
        badgeColor: '#6366F1',
        icon: HandCoins,
        iconColor: '#6366F1',
        iconBg: 'rgba(99, 102, 241, 0.15)',
        action: () => onNavigateToTab('loans'),
      },
      {
        id: 'accounts',
        category: 'core',
        title: 'Accounts & Cards',
        subtitle: 'Bank accounts, credit limits & utilization',
        badge: 'Wallets',
        badgeColor: '#38BDF8',
        icon: Landmark,
        iconColor: '#38BDF8',
        iconBg: 'rgba(56, 189, 248, 0.15)',
        action: () => onNavigateToTab('accounts'),
      },
      {
        id: 'expenses',
        category: 'core',
        title: 'Daily Expenses',
        subtitle: 'Transaction ledger, categories & payment methods',
        badge: 'Ledger',
        badgeColor: '#F43F5E',
        icon: Receipt,
        iconColor: '#F43F5E',
        iconBg: 'rgba(244, 63, 94, 0.15)',
        action: () => onNavigateToTab('expenses'),
      },
      {
        id: 'budgets',
        category: 'core',
        title: 'Budget Planner',
        subtitle: 'Monthly category limits, alerts & progress',
        badge: '50/30/20',
        badgeColor: '#F59E0B',
        icon: PieChart,
        iconColor: '#F59E0B',
        iconBg: 'rgba(245, 158, 11, 0.15)',
        action: () => onNavigateToTab('budgets'),
      },
      {
        id: 'recurring',
        category: 'core',
        title: 'Subscriptions & Rules',
        subtitle: 'Recurring bills, Netflix, Spotify & utilities',
        badge: 'Auto-Pay',
        badgeColor: '#38BDF8',
        icon: Repeat,
        iconColor: '#38BDF8',
        iconBg: 'rgba(56, 189, 248, 0.15)',
        action: () => onNavigateToTab('recurring'),
      },

      // 2. AI & Financial Intelligence
      {
        id: 'advisor',
        category: 'ai',
        title: 'AI Expense Advisor',
        subtitle: 'Interactive Gemini counselor & savings coach',
        badge: 'AI Chat',
        badgeColor: '#A855F7',
        icon: Bot,
        iconColor: '#A855F7',
        iconBg: 'rgba(168, 85, 247, 0.15)',
        action: () => onNavigateToTab('advisor'),
      },
      {
        id: 'ai_guide',
        category: 'ai',
        title: 'AI Financial Roadmap',
        subtitle: 'Automated 50/30/20 budget blueprint engine',
        badge: 'Blueprint',
        badgeColor: '#10B981',
        icon: Compass,
        iconColor: '#10B981',
        iconBg: 'rgba(16, 185, 129, 0.15)',
        action: () => onNavigateToTab('ai_guide'),
      },
      {
        id: 'rebalance',
        category: 'ai',
        title: '50/30/20 Rebalancer',
        subtitle: 'Algorithmic spending equilibrium optimizer',
        badge: 'Smart Tool',
        badgeColor: '#10B981',
        icon: Sliders,
        iconColor: '#10B981',
        iconBg: 'rgba(16, 185, 129, 0.15)',
        action: onOpenRebalancer,
      },
      {
        id: 'analytics',
        category: 'ai',
        title: 'Cash Flow Analytics',
        subtitle: 'Monthly inflow vs outflow trends & runway',
        badge: 'Trends',
        badgeColor: '#F59E0B',
        icon: BarChart3,
        iconColor: '#F59E0B',
        iconBg: 'rgba(245, 158, 11, 0.15)',
        action: () => onNavigateToTab('analytics'),
      },
      {
        id: 'investment',
        category: 'ai',
        title: 'Wealth & Investments',
        subtitle: 'Asset allocation guide & growth projection',
        badge: 'Growth',
        badgeColor: '#34D399',
        icon: Sparkles,
        iconColor: '#34D399',
        iconBg: 'rgba(52, 211, 153, 0.15)',
        action: () => onNavigateToTab('investment'),
      },

      // 3. Productivity & Automation
      {
        id: 'scanner',
        category: 'automation',
        title: 'Scan Receipt OCR',
        subtitle: 'Instant camera & receipt image auto-extraction',
        badge: 'Scanner',
        badgeColor: '#6366F1',
        icon: Camera,
        iconColor: '#6366F1',
        iconBg: 'rgba(99, 102, 241, 0.15)',
        action: () => onNavigateToTab('scanner'),
      },
      {
        id: 'sweep',
        category: 'automation',
        title: 'Month-End Sweep',
        subtitle: 'Sweep unspent monthly surplus into high-yield funds',
        badge: 'Surplus',
        badgeColor: '#38BDF8',
        icon: PiggyBank,
        iconColor: '#38BDF8',
        iconBg: 'rgba(56, 189, 248, 0.15)',
        action: onOpenSweepModal,
      },
      {
        id: 'calc',
        category: 'automation',
        title: 'Financial Calculator',
        subtitle: 'Quick math, tax breakdown & currency calculations',
        badge: 'Utility',
        badgeColor: '#EC4899',
        icon: Calculator,
        iconColor: '#EC4899',
        iconBg: 'rgba(236, 72, 153, 0.15)',
        action: onOpenCalculator,
      },
      {
        id: 'push',
        category: 'automation',
        title: 'Push Notifications',
        subtitle: 'Manage alert threshold triggers & live banners',
        badge: 'Alerts',
        badgeColor: '#F43F5E',
        icon: Bell,
        iconColor: '#F43F5E',
        iconBg: 'rgba(244, 63, 94, 0.15)',
        action: onOpenPushModal,
      },

      // 4. Workspace & Settings
      {
        id: 'vip',
        category: 'settings',
        title: 'Pro VIP Membership',
        subtitle: 'Full feature access, unlimited AI & backup sync',
        badge: 'Premium',
        badgeColor: '#F59E0B',
        icon: Crown,
        iconColor: '#F59E0B',
        iconBg: 'rgba(245, 158, 11, 0.15)',
        action: onOpenSubscriptionModal,
      },
      {
        id: 'language',
        category: 'settings',
        title: langKey === 'bn' ? 'ভাষা ও অঞ্চল' : langKey === 'hi' ? 'भाषा और क्षेत्र' : langKey === 'es' ? 'Idioma y Región' : 'Language & Locale',
        subtitle: `Active: ${currentLangInfo.name} (${currentLangInfo.nativeName}) ${currentLangInfo.flag} • Tap to switch`,
        badge: currentLangInfo.code.toUpperCase(),
        badgeColor: '#38BDF8',
        icon: Globe,
        iconColor: '#38BDF8',
        iconBg: 'rgba(56, 189, 248, 0.15)',
        action: onOpenLanguageModal,
      },
      {
        id: 'admin',
        category: 'settings',
        title: 'Admin Console',
        subtitle: 'System telemetry, Firebase sync & Gemini models',
        badge: 'Telemetry',
        badgeColor: '#F43F5E',
        icon: Shield,
        iconColor: '#F43F5E',
        iconBg: 'rgba(244, 63, 94, 0.15)',
        action: onOpenAdminModal,
      },
      {
        id: 'account_switch',
        category: 'settings',
        title: 'Web App Cloud Sync',
        subtitle: 'Live bidirectional sync with Web Firestore workspace',
        badge: 'Sync',
        badgeColor: '#10B981',
        icon: RefreshCw,
        iconColor: '#10B981',
        iconBg: 'rgba(16, 185, 129, 0.15)',
        action: onOpenAccountModal,
      },
      {
        id: 'lock',
        category: 'settings',
        title: 'Lock & Sign Out',
        subtitle: 'Secure biometric vault lock and session exit',
        badge: 'Security',
        badgeColor: '#F43F5E',
        icon: LogOut,
        iconColor: '#F43F5E',
        iconBg: 'rgba(244, 63, 94, 0.15)',
        action: onLock,
      },
    ],
    [
      onNavigateToTab,
      onOpenRebalancer,
      onOpenSweepModal,
      onOpenCalculator,
      onOpenPushModal,
      onOpenSubscriptionModal,
      onOpenLanguageModal,
      onOpenAdminModal,
      onOpenAccountModal,
      onLock,
      currentLangInfo,
      langKey,
    ]
  );

  const filteredHubs = useMemo(() => {
    return hubs.filter((h) => {
      const matchesCategory =
        activeCategory === 'all' || h.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        h.title.toLowerCase().includes(q) ||
        h.subtitle.toLowerCase().includes(q) ||
        (h.badge && h.badge.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [hubs, activeCategory, searchQuery]);

  const categories: { id: HubCategory; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: hubs.length },
    {
      id: 'core',
      label: 'Core Finance',
      count: hubs.filter((h) => h.category === 'core').length,
    },
    {
      id: 'ai',
      label: 'AI & Intelligence',
      count: hubs.filter((h) => h.category === 'ai').length,
    },
    {
      id: 'automation',
      label: 'Automation',
      count: hubs.filter((h) => h.category === 'automation').length,
    },
    {
      id: 'settings',
      label: 'Workspace',
      count: hubs.filter((h) => h.category === 'settings').length,
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Hero Header Banner */}
      <View style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <View style={styles.heroIconBox}>
            <Layers size={22} color="#38BDF8" />
          </View>
          <View style={styles.parityBadge}>
            <Zap size={11} color="#38BDF8" />
            <Text style={styles.parityBadgeText}>FULL WEB PARITY</Text>
          </View>
        </View>

        <Text style={styles.heroTitle}>All Financial Hubs</Text>
        <Text style={styles.heroSubtitle}>
          Access all 18+ comprehensive finance suites, AI advisors, automated
          sweepers, and workspace management tools.
        </Text>

        {/* Quick Search Bar */}
        <View style={styles.searchBox}>
          <Search size={16} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search all hubs (e.g., loans, ai, budgets)..."
            placeholderTextColor="#64748B"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={16} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 2. Category Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
      >
        {categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryPill,
                isActive && styles.categoryPillActive,
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActiveCategory(cat.id);
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.categoryPillText,
                  isActive && styles.categoryPillTextActive,
                ]}
              >
                {cat.label}
              </Text>
              <View
                style={[
                  styles.categoryCount,
                  isActive && styles.categoryCountActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryCountText,
                    isActive && styles.categoryCountTextActive,
                  ]}
                >
                  {cat.count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* AdMob Banner for Free-Tier Users */}
      <AdMobBanner
        userTier={userTier}
        onUpgradePress={onOpenSubscriptionModal}
        placement="all_hubs_banner"
        style={{ marginHorizontal: 16, marginTop: 12, marginBottom: 4 }}
      />

      {/* 3. Hubs Grid List */}
      <View style={styles.hubsList}>
        {filteredHubs.map((hub) => {
          const Icon = hub.icon;
          return (
            <TouchableOpacity
              key={hub.id}
              style={styles.hubCard}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                hub.action();
              }}
              activeOpacity={0.7}
            >
              <View style={[styles.hubIconBox, { backgroundColor: hub.iconBg }]}>
                <Icon size={20} color={hub.iconColor} />
              </View>

              <View style={styles.hubContent}>
                <View style={styles.hubHeaderRow}>
                  <Text style={styles.hubTitle}>{hub.title}</Text>
                  {hub.badge && (
                    <View
                      style={[
                        styles.hubBadge,
                        {
                          backgroundColor: `${hub.badgeColor || '#38BDF8'}1A`,
                          borderColor: `${hub.badgeColor || '#38BDF8'}40`,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.hubBadgeText,
                          { color: hub.badgeColor || '#38BDF8' },
                        ]}
                      >
                        {hub.badge}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.hubSubtitle} numberOfLines={1}>
                  {hub.subtitle}
                </Text>
              </View>

              <View style={styles.arrowWrap}>
                <ChevronRight size={16} color="#64748B" />
              </View>
            </TouchableOpacity>
          );
        })}

        {filteredHubs.length === 0 && (
          <View style={styles.emptyState}>
            <Layers size={36} color="#64748B" />
            <Text style={styles.emptyTitle}>No matching hubs found</Text>
            <Text style={styles.emptySub}>
              Try searching for &quot;loans&quot;, &quot;income&quot;, &quot;ai&quot;, or &quot;budget&quot;
            </Text>
          </View>
        )}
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
    paddingBottom: 120,
  },
  heroCard: {
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  heroIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  parityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  parityBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#38BDF8',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#F8FAFC',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 18,
    marginBottom: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#F8FAFC',
    padding: 0,
  },
  categoryScroll: {
    gap: 8,
    paddingBottom: 14,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  categoryPillActive: {
    backgroundColor: '#1E293B',
    borderColor: '#38BDF8',
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  categoryPillTextActive: {
    color: '#F8FAFC',
    fontWeight: '700',
  },
  categoryCount: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
  },
  categoryCountActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
  },
  categoryCountText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '700',
  },
  categoryCountTextActive: {
    color: '#38BDF8',
  },
  hubsList: {
    gap: 10,
  },
  hubCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  hubIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  hubContent: {
    flex: 1,
  },
  hubHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  hubTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  hubBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    borderWidth: 1,
  },
  hubBadgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  hubSubtitle: {
    fontSize: 11,
    color: '#94A3B8',
  },
  arrowWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#020617',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  emptyState: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 8,
    marginTop: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  emptySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
});
