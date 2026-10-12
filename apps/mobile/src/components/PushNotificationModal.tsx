import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  Bell,
  BellRing,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  Clock,
  ShieldCheck,
  Send,
  X,
  CreditCard,
  Wallet,
  Receipt,
  RotateCcw,
} from 'lucide-react-native';

interface PushNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
}

interface NotificationLog {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: 'danger' | 'warning' | 'info' | 'success';
}

export const PushNotificationModal: React.FC<PushNotificationModalProps> = ({
  isOpen,
  onClose,
  currency,
}) => {
  const [logs, setLogs] = useState<NotificationLog[]>([
    {
      id: '1',
      title: 'Vault Security Unlocked',
      body: 'Biometric Face ID authentication verified successfully.',
      timestamp: '10 mins ago',
      type: 'success',
    },
    {
      id: '2',
      title: '85% Budget Warning: Food & Dining',
      body: `You have consumed 87% of your allocated budget for Food & Dining.`,
      timestamp: '2 hours ago',
      type: 'warning',
    },
  ]);

  const triggerPreset = (type: 'budget' | 'payday' | 'bill' | 'security') => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const now = 'Just now';

    let newLog: NotificationLog;
    if (type === 'budget') {
      newLog = {
        id: `notif-${Date.now()}`,
        title: '⚠️ 85% Budget Threshold Breached',
        body: `Groceries spending has reached 88% of your monthly capacity. Rebalance advised.`,
        timestamp: now,
        type: 'danger',
      };
    } else if (type === 'payday') {
      newLog = {
        id: `notif-${Date.now()}`,
        title: '💰 Payday Inflow Detected!',
        body: `Monthly salary recognized. Prompting automated 20% sweep into Emergency Reserve.`,
        timestamp: now,
        type: 'success',
      };
    } else if (type === 'bill') {
      newLog = {
        id: `notif-${Date.now()}`,
        title: '📅 Recurring Bill Due in 48 Hours',
        body: `Electricity & Utilities bill payment of ${currency}2,800 is scheduled in 2 days.`,
        timestamp: now,
        type: 'info',
      };
    } else {
      newLog = {
        id: `notif-${Date.now()}`,
        title: '🛡️ Vault Zero-Trust Biometrics Verified',
        body: `Access granted via local hardware biometric authentication.`,
        timestamp: now,
        type: 'info',
      };
    }

    setLogs((prev) => [newLog, ...prev]);
    Alert.alert(newLog.title, newLog.body, [{ text: 'Acknowledge' }]);
  };

  return (
    <Modal visible={isOpen} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.iconCircle}>
                <BellRing size={20} color="#10B981" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Push Notification Center</Text>
                <Text style={styles.headerSub}>Real-time system-level alerts & triggers</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {/* System Status Card */}
            <View style={styles.statusCard}>
              <View style={styles.statusLeft}>
                <View style={styles.statusDot} />
                <View>
                  <Text style={styles.statusTitle}>Mobile Push Service Active</Text>
                  <Text style={styles.statusSub}>Expo Hardware & WebPush Protocol Enabled</Text>
                </View>
              </View>
              <View style={styles.statusPill}>
                <Text style={styles.statusPillText}>Online</Text>
              </View>
            </View>

            {/* Test Trigger Console */}
            <Text style={styles.sectionLabel}>Dispatch Test Push Triggers</Text>
            <View style={styles.presetsGrid}>
              <TouchableOpacity
                style={styles.presetBtn}
                onPress={() => triggerPreset('budget')}
                activeOpacity={0.8}
              >
                <View style={[styles.presetIconBox, { backgroundColor: 'rgba(244, 63, 94, 0.15)' }]}>
                  <AlertOctagon size={16} color="#F43F5E" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.presetTitle}>85% Budget Warning</Text>
                  <Text style={styles.presetSub}>Simulate approaching category limit</Text>
                </View>
                <Send size={14} color="#64748B" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.presetBtn}
                onPress={() => triggerPreset('payday')}
                activeOpacity={0.8}
              >
                <View style={[styles.presetIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <Wallet size={16} color="#10B981" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.presetTitle}>Payday 20% Deposit</Text>
                  <Text style={styles.presetSub}>Prompt automated savings sweep</Text>
                </View>
                <Send size={14} color="#64748B" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.presetBtn}
                onPress={() => triggerPreset('bill')}
                activeOpacity={0.8}
              >
                <View style={[styles.presetIconBox, { backgroundColor: 'rgba(56, 189, 248, 0.15)' }]}>
                  <Clock size={16} color="#38BDF8" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.presetTitle}>48h Recurring Bill Due</Text>
                  <Text style={styles.presetSub}>Utility payment reminder</Text>
                </View>
                <Send size={14} color="#64748B" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.presetBtn}
                onPress={() => triggerPreset('security')}
                activeOpacity={0.8}
              >
                <View style={[styles.presetIconBox, { backgroundColor: 'rgba(168, 85, 247, 0.15)' }]}>
                  <ShieldCheck size={16} color="#A855F7" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.presetTitle}>Vault Security Event</Text>
                  <Text style={styles.presetSub}>Biometric unlock verification</Text>
                </View>
                <Send size={14} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Notification History Log */}
            <View style={styles.logHeaderRow}>
              <Text style={styles.sectionLabel}>Recent Dispatched Notifications</Text>
              <TouchableOpacity onPress={() => setLogs([])}>
                <Text style={styles.clearLogsText}>Clear</Text>
              </TouchableOpacity>
            </View>

            {logs.length === 0 ? (
              <View style={styles.emptyLogsBox}>
                <Text style={styles.emptyLogsText}>No recent notification events.</Text>
              </View>
            ) : (
              logs.map((log) => (
                <View key={log.id} style={styles.logItem}>
                  <View style={styles.logTopRow}>
                    <Text style={styles.logTitle}>{log.title}</Text>
                    <Text style={styles.logTime}>{log.timestamp}</Text>
                  </View>
                  <Text style={styles.logBody}>{log.body}</Text>
                </View>
              ))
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
  statusCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 14,
    marginBottom: 16,
  },
  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  statusSub: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  statusPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10B981',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  presetsGrid: {
    gap: 8,
    marginBottom: 18,
  },
  presetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  presetIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  presetTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  presetSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  logHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  clearLogsText: {
    fontSize: 11,
    color: '#64748B',
  },
  emptyLogsBox: {
    padding: 20,
    alignItems: 'center',
  },
  emptyLogsText: {
    fontSize: 12,
    color: '#64748B',
  },
  logItem: {
    backgroundColor: '#020617',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 12,
    marginBottom: 8,
  },
  logTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  logTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  logTime: {
    fontSize: 10,
    color: '#64748B',
  },
  logBody: {
    fontSize: 11,
    color: '#94A3B8',
    lineHeight: 16,
  },
});
