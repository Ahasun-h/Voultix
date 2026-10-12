import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
} from 'react-native';
import {
  PieChart,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  Target,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign,
  AlertCircle,
} from 'lucide-react-native';
import { ExpenseRecord, BudgetItem } from '@workspace/shared';

interface AnalyticsTabProps {
  currency: string;
  expenses: ExpenseRecord[];
  budgets: BudgetItem[];
  monthlyInflow: number;
  monthlyOutflow: number;
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({
  currency,
  expenses,
  budgets,
  monthlyInflow,
  monthlyOutflow,
}) => {
  // Aggregate expenses by category
  const categoryTotals: { [category: string]: number } = {};
  let totalSpent = 0;

  expenses.forEach((e) => {
    const cat = e.category || 'Other';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + (e.amount || 0);
    totalSpent += e.amount || 0;
  });

  // Fallback to budgets if expenses empty
  if (totalSpent === 0 && budgets.length > 0) {
    budgets.forEach((b) => {
      if (b.actual && b.actual > 0) {
        categoryTotals[b.category] = b.actual;
        totalSpent += b.actual;
      }
    });
  }

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  // 50/30/20 breakdown
  const needsCategories = [
    'House Rent',
    'Electricity & Bills',
    'Groceries',
    'Healthcare',
  ];
  const wantsCategories = ['Food & Dining', 'Entertainment', 'Shopping', 'Travel'];

  let needsTotal = 0;
  let wantsTotal = 0;
  let savingsTotal = Math.max(0, monthlyInflow - monthlyOutflow);

  sortedCategories.forEach(([cat, amt]) => {
    if (needsCategories.includes(cat)) needsTotal += amt;
    else if (wantsCategories.includes(cat)) wantsTotal += amt;
    else needsTotal += amt * 0.5;
  });

  const basePool = monthlyInflow > 0 ? monthlyInflow : Math.max(1, totalSpent);
  const needsPct = Math.round((needsTotal / basePool) * 100);
  const wantsPct = Math.round((wantsTotal / basePool) * 100);
  const savingsPct = Math.round((savingsTotal / basePool) * 100);

  // Top merchants
  const merchantTotals: { [merchant: string]: number } = {};
  expenses.forEach((e) => {
    const m = e.merchantName || 'Unknown';
    merchantTotals[m] = (merchantTotals[m] || 0) + (e.amount || 0);
  });
  const topMerchants = Object.entries(merchantTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Safe daily spend
  const daysInMonth = 30;
  const remainingCash = Math.max(0, monthlyInflow - needsTotal);
  const safeDailySpend = Math.round(remainingCash / daysInMonth);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#020617' }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Cashflow Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <Text style={styles.summaryTitle}>Monthly Cashflow Dynamic</Text>
          <View style={styles.rateBadge}>
            <Text style={styles.rateText}>{savingsPct}% Saved</Text>
          </View>
        </View>

        <View style={styles.flowRow}>
          <View style={styles.flowItem}>
            <View style={[styles.flowIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.12)' }]}>
              <ArrowDownLeft size={16} color="#10B981" />
            </View>
            <View>
              <Text style={styles.flowLabel}>Total Inflow</Text>
              <Text style={[styles.flowValue, { color: '#10B981' }]}>
                +{currency}{monthlyInflow.toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.flowDivider} />

          <View style={styles.flowItem}>
            <View style={[styles.flowIconBox, { backgroundColor: 'rgba(244, 63, 94, 0.12)' }]}>
              <ArrowUpRight size={16} color="#F43F5E" />
            </View>
            <View>
              <Text style={styles.flowLabel}>Total Outflow</Text>
              <Text style={[styles.flowValue, { color: '#F43F5E' }]}>
                -{currency}{monthlyOutflow.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        {/* Daily Velocity Indicator */}
        <View style={styles.velocityBox}>
          <Sparkles size={14} color="#38BDF8" />
          <Text style={styles.velocityText}>
            Safe Daily Spend Allowance: <Text style={{ fontWeight: '800', color: '#F8FAFC' }}>{currency}{safeDailySpend.toLocaleString()} / day</Text>
          </Text>
        </View>
      </View>

      {/* 50/30/20 Distribution Analysis */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>50/30/20 Budget Variance</Text>
          <Text style={styles.sectionSub}>Target vs Live Distribution</Text>
        </View>

        {/* Needs Bar */}
        <View style={styles.barGroup}>
          <View style={styles.barHeader}>
            <Text style={styles.barLabel}>Essential Needs (Target 50%)</Text>
            <Text style={[styles.barValue, { color: needsPct > 55 ? '#EF4444' : '#10B981' }]}>
              {needsPct}% • {currency}{Math.round(needsTotal).toLocaleString()}
            </Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${Math.min(100, needsPct)}%`,
                  backgroundColor: needsPct > 55 ? '#EF4444' : '#10B981',
                },
              ]}
            />
          </View>
        </View>

        {/* Wants Bar */}
        <View style={styles.barGroup}>
          <View style={styles.barHeader}>
            <Text style={styles.barLabel}>Discretionary Wants (Target 30%)</Text>
            <Text style={[styles.barValue, { color: wantsPct > 35 ? '#F59E0B' : '#38BDF8' }]}>
              {wantsPct}% • {currency}{Math.round(wantsTotal).toLocaleString()}
            </Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${Math.min(100, wantsPct)}%`,
                  backgroundColor: wantsPct > 35 ? '#F59E0B' : '#38BDF8',
                },
              ]}
            />
          </View>
        </View>

        {/* Savings Bar */}
        <View style={styles.barGroup}>
          <View style={styles.barHeader}>
            <Text style={styles.barLabel}>Wealth & Savings (Target 20%)</Text>
            <Text style={[styles.barValue, { color: '#A855F7' }]}>
              {savingsPct}% • {currency}{Math.round(savingsTotal).toLocaleString()}
            </Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${Math.min(100, savingsPct)}%`,
                  backgroundColor: '#A855F7',
                },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Category Spending Breakdown */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Spending By Category</Text>
          <Text style={styles.sectionSub}>Relative weight of ledger expenses</Text>
        </View>

        {sortedCategories.length === 0 ? (
          <Text style={styles.emptyText}>No expenses logged this billing cycle.</Text>
        ) : (
          sortedCategories.map(([cat, amt], idx) => {
            const pct = totalSpent > 0 ? Math.round((amt / totalSpent) * 100) : 0;
            const colors = ['#38BDF8', '#A855F7', '#10B981', '#F59E0B', '#EC4899', '#6366F1'];
            const barColor = colors[idx % colors.length];

            return (
              <View key={cat} style={styles.catRow}>
                <View style={styles.catLeft}>
                  <View style={[styles.catDot, { backgroundColor: barColor }]} />
                  <Text style={styles.catName}>{cat}</Text>
                </View>
                <View style={styles.catMiddle}>
                  <View style={styles.miniTrack}>
                    <View style={[styles.miniFill, { width: `${pct}%`, backgroundColor: barColor }]} />
                  </View>
                </View>
                <View style={styles.catRight}>
                  <Text style={styles.catAmount}>{currency}{amt.toLocaleString()}</Text>
                  <Text style={styles.catPct}>{pct}%</Text>
                </View>
              </View>
            );
          })
        )}
      </View>

      {/* Top Merchants Leaderboard */}
      {topMerchants.length > 0 && (
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Merchant Outlets</Text>
            <Text style={styles.sectionSub}>Highest drain destinations</Text>
          </View>

          {topMerchants.map(([merchant, amt], rank) => (
            <View key={merchant} style={styles.merchantRow}>
              <View style={styles.merchantRank}>
                <Text style={styles.rankNum}>#{rank + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.merchantName}>{merchant}</Text>
              </View>
              <Text style={styles.merchantAmount}>
                {currency}{amt.toLocaleString()}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  summaryCard: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  rateBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  rateText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
  },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  flowItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  flowIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowLabel: {
    fontSize: 11,
    color: '#94A3B8',
  },
  flowValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  flowDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#1E293B',
    marginHorizontal: 12,
  },
  velocityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    borderRadius: 10,
    padding: 10,
  },
  velocityText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  sectionCard: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  sectionHeader: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  sectionSub: {
    fontSize: 12,
    color: '#64748B',
  },
  barGroup: {
    marginBottom: 14,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  barLabel: {
    fontSize: 12,
    color: '#94A3B8',
  },
  barValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1E293B',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  catLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: 130,
  },
  catDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  catName: {
    fontSize: 13,
    color: '#F8FAFC',
    fontWeight: '500',
  },
  catMiddle: {
    flex: 1,
    marginHorizontal: 8,
  },
  miniTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1E293B',
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: 3,
  },
  catRight: {
    alignItems: 'flex-end',
    width: 80,
  },
  catAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  catPct: {
    fontSize: 10,
    color: '#64748B',
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    paddingVertical: 12,
  },
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  merchantRank: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNum: {
    fontSize: 11,
    fontWeight: '700',
    color: '#38BDF8',
  },
  merchantName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  merchantAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
});
