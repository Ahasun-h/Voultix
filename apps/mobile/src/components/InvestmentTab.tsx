import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {
  TrendingUp,
  ShieldCheck,
  Sparkles,
  PieChart,
  ArrowUpRight,
  Layers,
  Award,
  CheckCircle,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { RiskProfile } from '@workspace/shared';

interface InvestmentTabProps {
  currency: string;
  monthlyInflow: number;
  totalLiquidCash: number;
}

export const InvestmentTab: React.FC<InvestmentTabProps> = ({
  currency,
  monthlyInflow,
  totalLiquidCash,
}) => {
  const [riskProfile, setRiskProfile] = useState<RiskProfile>('Moderate');

  // 20% Savings Target
  const monthlyInvestmentCapacity = Math.round(monthlyInflow * 0.2);

  // Asset allocations based on risk profile
  const allocations: {
    [key in RiskProfile]: {
      name: string;
      pct: number;
      color: string;
      desc: string;
    }[];
  } = {
    Conservative: [
      { name: 'Fixed Deposits & Sovereign Debt', pct: 50, color: '#38BDF8', desc: 'Guaranteed capital preservation & low volatility' },
      { name: 'Large Cap Index Funds (Nifty / S&P)', pct: 20, color: '#A855F7', desc: 'Stable dividend-yielding bluechip growth' },
      { name: 'Liquid Emergency Shield', pct: 20, color: '#10B981', desc: 'Instant liquidity for healthcare & family emergencies' },
      { name: 'Sovereign Gold / Commodities', pct: 10, color: '#F59E0B', desc: 'Inflation hedge and physical store of value' },
    ],
    Moderate: [
      { name: 'Diversified Equity & Index Funds', pct: 50, color: '#A855F7', desc: 'Balanced exposure to tech, consumer & global markets' },
      { name: 'Corporate Bonds & High Yield Debt', pct: 25, color: '#38BDF8', desc: 'Steady recurring interest income' },
      { name: 'Emergency Armor Buffer', pct: 15, color: '#10B981', desc: 'Maintains 6 months survival runway' },
      { name: 'Gold & Alternative Assets', pct: 10, color: '#F59E0B', desc: 'Macro hedge against currency debasement' },
    ],
    Aggressive: [
      { name: 'Growth Stocks & Midcap Equities', pct: 60, color: '#EC4899', desc: 'Maximum capital appreciation targeting 14%+ CAGR' },
      { name: 'Global Tech & Frontier Assets', pct: 20, color: '#A855F7', desc: 'Disruptive innovation & emerging market exposure' },
      { name: 'Liquid Tactical Cash Reserve', pct: 10, color: '#10B981', desc: 'Dry powder to buy during market pullbacks' },
      { name: 'Crypto & Digital Commodities', pct: 10, color: '#F59E0B', desc: 'High-alpha asymmetric risk-reward positioning' },
    ],
  };

  const currentAllocation = allocations[riskProfile];

  // Compound growth calculations
  const annualReturn = riskProfile === 'Conservative' ? 0.08 : riskProfile === 'Moderate' ? 0.12 : 0.15;
  const annualDeposit = monthlyInvestmentCapacity * 12;

  const calculateFutureValue = (years: number) => {
    let fv = totalLiquidCash * Math.pow(1 + annualReturn, years);
    for (let i = 1; i <= years; i++) {
      fv += annualDeposit * Math.pow(1 + annualReturn, years - i);
    }
    return Math.round(fv);
  };

  const fv3 = calculateFutureValue(3);
  const fv5 = calculateFutureValue(5);
  const fv10 = calculateFutureValue(10);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#020617' }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero Header */}
      <View style={styles.heroCard}>
        <View style={styles.heroHeader}>
          <View style={styles.heroIconBox}>
            <TrendingUp size={22} color="#10B981" />
          </View>
          <View>
            <Text style={styles.heroLabel}>Monthly Wealth Generation Capacity</Text>
            <Text style={styles.heroValue}>
              {currency}{monthlyInvestmentCapacity.toLocaleString()}
              <Text style={styles.heroSub}> / month</Text>
            </Text>
          </View>
        </View>
        <Text style={styles.heroDesc}>
          Based on the 50/30/20 rule: 20% of monthly income ({currency}{monthlyInflow.toLocaleString()}) allocated to long-term compounding.
        </Text>
      </View>

      {/* Risk Profile Switcher */}
      <View style={styles.profileSection}>
        <Text style={styles.sectionTitle}>Select Risk Appetite</Text>
        <View style={styles.profileTabs}>
          {(['Conservative', 'Moderate', 'Aggressive'] as RiskProfile[]).map((p) => {
            const isActive = riskProfile === p;
            return (
              <TouchableOpacity
                key={p}
                style={[styles.profileTab, isActive && styles.profileTabActive]}
                onPress={() => {
                  Haptics.selectionAsync();
                  setRiskProfile(p);
                }}
              >
                <Text style={[styles.profileTabText, isActive && styles.profileTabTextActive]}>
                  {p}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Target Asset Allocation */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recommended Asset Allocation</Text>
          <Text style={styles.sectionSub}>Fiduciary strategic distribution</Text>
        </View>

        {/* Stacked Visual Bar */}
        <View style={styles.stackedBar}>
          {currentAllocation.map((item) => (
            <View
              key={item.name}
              style={{
                width: `${item.pct}%`,
                height: 12,
                backgroundColor: item.color,
              }}
            />
          ))}
        </View>

        {/* Allocation Items */}
        {currentAllocation.map((item) => {
          const monthlyAmount = Math.round((monthlyInvestmentCapacity * item.pct) / 100);
          return (
            <View key={item.name} style={styles.allocItem}>
              <View style={[styles.allocDot, { backgroundColor: item.color }]} />
              <View style={{ flex: 1 }}>
                <View style={styles.allocTitleRow}>
                  <Text style={styles.allocName}>{item.name}</Text>
                  <Text style={[styles.allocPct, { color: item.color }]}>{item.pct}%</Text>
                </View>
                <Text style={styles.allocDesc}>{item.desc}</Text>
              </View>
              <View style={styles.allocAmountBox}>
                <Text style={styles.allocAmount}>
                  {currency}{monthlyAmount.toLocaleString()}
                </Text>
                <Text style={styles.allocPerMo}>/mo</Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Compound Wealth Horizon Simulator */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Compound Growth Horizon</Text>
          <Text style={styles.sectionSub}>
            Estimated total wealth at {Math.round(annualReturn * 100)}% expected CAGR
          </Text>
        </View>

        <View style={styles.horizonRow}>
          <View style={styles.horizonItem}>
            <Text style={styles.horizonYear}>3 Years</Text>
            <Text style={styles.horizonValue}>
              {currency}{fv3.toLocaleString()}
            </Text>
            <Text style={styles.horizonRate}>+{Math.round((fv3 / (totalLiquidCash + annualDeposit * 3) - 1) * 100)}% return</Text>
          </View>

          <View style={styles.horizonDivider} />

          <View style={styles.horizonItem}>
            <Text style={styles.horizonYear}>5 Years</Text>
            <Text style={[styles.horizonValue, { color: '#38BDF8' }]}>
              {currency}{fv5.toLocaleString()}
            </Text>
            <Text style={styles.horizonRate}>+{Math.round((fv5 / (totalLiquidCash + annualDeposit * 5) - 1) * 100)}% return</Text>
          </View>

          <View style={styles.horizonDivider} />

          <View style={styles.horizonItem}>
            <Text style={styles.horizonYear}>10 Years</Text>
            <Text style={[styles.horizonValue, { color: '#10B981' }]}>
              {currency}{fv10.toLocaleString()}
            </Text>
            <Text style={styles.horizonRate}>+{Math.round((fv10 / (totalLiquidCash + annualDeposit * 10) - 1) * 100)}% return</Text>
          </View>
        </View>
      </View>

      {/* Fiduciary Action Roadmap */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Automated Action Steps</Text>
          <Text style={styles.sectionSub}>Execute this month to lock in growth</Text>
        </View>

        <View style={styles.stepItem}>
          <CheckCircle size={18} color="#10B981" />
          <View style={{ flex: 1 }}>
            <Text style={styles.stepTitle}>Auto-Debit Standing Instruction</Text>
            <Text style={styles.stepDesc}>
              Schedule {currency}{monthlyInvestmentCapacity.toLocaleString()} on salary arrival day so savings are locked first.
            </Text>
          </View>
        </View>

        <View style={styles.stepItem}>
          <CheckCircle size={18} color="#10B981" />
          <View style={{ flex: 1 }}>
            <Text style={styles.stepTitle}>Maintain 6-Month Emergency Runway</Text>
            <Text style={styles.stepDesc}>
              Keep liquid funds untouched in high-yield savings to avoid forced liquidation during market downturns.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  heroCard: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  heroIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  heroValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  heroSub: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  heroDesc: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
  },
  profileSection: {
    marginBottom: 16,
  },
  profileTabs: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 4,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  profileTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  profileTabActive: {
    backgroundColor: '#1E293B',
  },
  profileTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  profileTabTextActive: {
    color: '#38BDF8',
    fontWeight: '700',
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
  stackedBar: {
    flexDirection: 'row',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 16,
  },
  allocItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  allocDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  allocTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  allocName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  allocPct: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  allocDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  allocAmountBox: {
    alignItems: 'flex-end',
    minWidth: 70,
  },
  allocAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  allocPerMo: {
    fontSize: 10,
    color: '#64748B',
  },
  horizonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  horizonItem: {
    flex: 1,
    alignItems: 'center',
  },
  horizonYear: {
    fontSize: 11,
    color: '#94A3B8',
    marginBottom: 4,
  },
  horizonValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  horizonRate: {
    fontSize: 10,
    color: '#10B981',
    marginTop: 2,
  },
  horizonDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#1E293B',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  stepTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  stepDesc: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
});
