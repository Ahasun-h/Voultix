import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  AlertTriangle,
  AlertOctagon,
  X,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react-native';
import { BudgetItem } from '@workspace/shared';

interface RealTimeAlertsBannerProps {
  budgetItems: BudgetItem[];
  totalLiquidCash: number;
  monthlyOutflow: number;
  currency: string;
  onOpenRebalancer: () => void;
  onNavigateToBudgets: () => void;
}

export const RealTimeAlertsBanner: React.FC<RealTimeAlertsBannerProps> = ({
  budgetItems,
  totalLiquidCash,
  monthlyOutflow,
  currency,
  onOpenRebalancer,
  onNavigateToBudgets,
}) => {
  const [isDismissed, setIsDismissed] = React.useState(false);

  if (isDismissed) return null;

  // 1. Check runway alert
  const runwayMonths = monthlyOutflow > 0 ? totalLiquidCash / monthlyOutflow : 6;
  const isRunwayCritical = runwayMonths < 3.0;

  // 2. Check over-budget or near-limit items
  const breachedCategory = budgetItems.find((b) => b.estimated > 0 && b.actual >= b.estimated);
  const nearLimitCategory = budgetItems.find(
    (b) => b.estimated > 0 && b.actual / b.estimated >= 0.85 && b.actual < b.estimated
  );

  if (!isRunwayCritical && !breachedCategory && !nearLimitCategory) {
    return null;
  }

  const alertType: 'danger' | 'warning' = isRunwayCritical || breachedCategory ? 'danger' : 'warning';
  const alertColor = alertType === 'danger' ? '#F43F5E' : '#F59E0B';

  let alertTitle = '';
  let alertMessage = '';

  if (breachedCategory) {
    alertTitle = `Budget Limit Exceeded: ${breachedCategory.category}`;
    alertMessage = `Spent ${currency}${breachedCategory.actual.toLocaleString()} of ${currency}${breachedCategory.estimated.toLocaleString()} limit.`;
  } else if (isRunwayCritical) {
    alertTitle = `Critical Emergency Buffer (${runwayMonths.toFixed(1)} mo)`;
    alertMessage = `Liquid reserves are below the 3-month survival runway threshold.`;
  } else if (nearLimitCategory) {
    const pct = Math.round((nearLimitCategory.actual / nearLimitCategory.estimated) * 100);
    alertTitle = `85% Budget Warning: ${nearLimitCategory.category}`;
    alertMessage = `Currently at ${pct}% capacity. Rebalance before end of cycle.`;
  }

  return (
    <View style={[styles.container, { borderColor: `${alertColor}60` }]}>
      <View style={styles.topRow}>
        <View style={[styles.iconBox, { backgroundColor: `${alertColor}20` }]}>
          {alertType === 'danger' ? (
            <AlertOctagon size={16} color={alertColor} />
          ) : (
            <AlertTriangle size={16} color={alertColor} />
          )}
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.badgeRow}>
            <View style={[styles.alertBadge, { backgroundColor: alertColor }]}>
              <Text style={styles.alertBadgeText}>
                {alertType === 'danger' ? 'CRITICAL ALERT' : 'CAPACITY WARNING'}
              </Text>
            </View>
          </View>
          <Text style={styles.alertTitle} numberOfLines={1}>{alertTitle}</Text>
          <Text style={styles.alertMessage} numberOfLines={2}>{alertMessage}</Text>
        </View>

        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setIsDismissed(true);
          }}
        >
          <X size={16} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {/* Action CTA */}
      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.rebalanceActionBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onOpenRebalancer();
          }}
        >
          <Text style={styles.rebalanceActionText}>AI Rebalance Now</Text>
          <ArrowRight size={13} color="#10B981" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.viewBudgetsBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onNavigateToBudgets();
          }}
        >
          <Text style={styles.viewBudgetsText}>Inspect Category</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 8,
    backgroundColor: '#0F172A',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  alertBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  alertBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#020617',
    letterSpacing: 0.5,
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  alertMessage: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 2,
    lineHeight: 15,
  },
  closeBtn: {
    padding: 4,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  viewBudgetsBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  viewBudgetsText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
  },
  rebalanceActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  rebalanceActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
});
