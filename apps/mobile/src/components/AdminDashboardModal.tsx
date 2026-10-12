import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  Shield,
  ShieldCheck,
  Key,
  Users,
  Activity,
  X,
  Sparkles,
  Zap,
  Server,
  Lock,
  Unlock,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react-native';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  currency,
}) => {
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [activeTab, setActiveTab] = useState<'ai' | 'users' | 'logs'>('ai');

  // Multi-Model state
  const [activeModel, setActiveModel] = useState<'gemini' | 'openai' | 'zai'>('gemini');

  // Managed Users mock state
  const [managedUsers, setManagedUsers] = useState([
    { id: '1', name: 'Ahasun Habib', email: 'ahasun@voultix.ai', role: 'Admin', status: 'Active' },
    { id: '2', name: 'Habiba Hasun', email: 'habibahasun019@gmail.com', role: 'VIP Pro', status: 'Active' },
    { id: '3', name: 'Demo Client', email: 'demo@voultix.ai', role: 'User', status: 'Active' },
  ]);

  // Telemetry logs
  const [telemetryLogs] = useState([
    { id: '1', action: 'Gemini 2.5 OCR Processed', user: 'Habiba Hasun', time: '14:02:11', status: '200 OK' },
    { id: '2', action: 'Biometric Face ID Verified', user: 'Ahasun Habib', time: '13:58:40', status: 'Success' },
    { id: '3', action: '50/30/20 Rebalancer Evaluated', user: 'Habiba Hasun', time: '13:45:02', status: 'Optimal' },
    { id: '4', action: 'Firestore Sync Stream Opened', user: 'System Telemetry', time: '13:30:19', status: 'Connected' },
  ]);

  const handleAdminLogin = () => {
    if (adminPin === '1234' || adminPin === 'admin' || adminPin === '0000') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsAdminAuth(true);
    } else {
      Alert.alert('Access Denied', 'Invalid master administrator PIN.');
    }
  };

  const toggleUserStatus = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setManagedUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' } : u
      )
    );
  };

  return (
    <Modal visible={isOpen} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.shieldCircle}>
                <Shield size={20} color="#F43F5E" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Enterprise Admin Console</Text>
                <Text style={styles.headerSub}>Role-Based Access & AI Orchestrator</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {!isAdminAuth ? (
            /* Admin PIN gate */
            <View style={styles.gateBody}>
              <View style={styles.lockBox}>
                <Lock size={32} color="#F43F5E" />
              </View>
              <Text style={styles.gateTitle}>Master Administrator Gate</Text>
              <Text style={styles.gateDesc}>
                Enter your 4-digit security PIN to access the multi-model AI routing engine and user directory. (Default: 1234)
              </Text>

              <TextInput
                style={styles.pinInput}
                placeholder="Enter PIN (1234)"
                placeholderTextColor="#64748B"
                keyboardType="numeric"
                secureTextEntry
                value={adminPin}
                onChangeText={setAdminPin}
              />

              <TouchableOpacity
                style={styles.unlockBtn}
                onPress={handleAdminLogin}
                activeOpacity={0.85}
              >
                <Unlock size={16} color="#FFFFFF" />
                <Text style={styles.unlockBtnText}>Unlock Admin Console</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Authenticated Admin Dashboard */
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
              {/* Admin Tabs */}
              <View style={styles.adminTabs}>
                {[
                  { id: 'ai', label: 'AI Models', icon: Sparkles },
                  { id: 'users', label: 'Users', icon: Users },
                  { id: 'logs', label: 'Telemetry', icon: Activity },
                ].map((t) => {
                  const Icon = t.icon;
                  const isActive = activeTab === t.id;
                  return (
                    <TouchableOpacity
                      key={t.id}
                      style={[styles.adminTab, isActive && styles.adminTabActive]}
                      onPress={() => setActiveTab(t.id as any)}
                    >
                      <Icon size={14} color={isActive ? '#10B981' : '#94A3B8'} />
                      <Text style={[styles.adminTabText, isActive && styles.adminTabTextActive]}>
                        {t.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* TAB 1: AI MULTI-MODEL ORCHESTRATOR */}
              {activeTab === 'ai' && (
                <View style={styles.tabContent}>
                  <Text style={styles.sectionLabel}>Active AI Fiduciary Model</Text>
                  {[
                    {
                      id: 'gemini',
                      name: 'Google Gemini 2.5 Flash Vision',
                      speed: '180ms',
                      accuracy: '99.4%',
                      badge: 'Active Default',
                    },
                    {
                      id: 'openai',
                      name: 'OpenAI GPT-4o Omni',
                      speed: '340ms',
                      accuracy: '98.8%',
                      badge: 'Standby Fallback',
                    },
                    {
                      id: 'zai',
                      name: 'Z AI (GLM Enterprise)',
                      speed: '210ms',
                      accuracy: '97.9%',
                      badge: 'Benchmarking',
                    },
                  ].map((m) => {
                    const isCur = activeModel === m.id;
                    return (
                      <TouchableOpacity
                        key={m.id}
                        style={[styles.modelCard, isCur && styles.modelCardActive]}
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          setActiveModel(m.id as any);
                        }}
                      >
                        <View style={styles.modelHeader}>
                          <Text style={[styles.modelName, isCur && { color: '#10B981' }]}>
                            {m.name}
                          </Text>
                          <View style={[styles.modelBadge, isCur && { backgroundColor: 'rgba(16, 185, 129, 0.2)' }]}>
                            <Text style={[styles.modelBadgeText, isCur && { color: '#10B981' }]}>
                              {isCur ? 'Primary' : m.badge}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.modelStatsRow}>
                          <Text style={styles.statItem}>⚡ Latency: {m.speed}</Text>
                          <Text style={styles.statItem}>🎯 Accuracy: {m.accuracy}</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {/* TAB 2: USER DIRECTORY */}
              {activeTab === 'users' && (
                <View style={styles.tabContent}>
                  <Text style={styles.sectionLabel}>Registered Vault Accounts</Text>
                  {managedUsers.map((u) => (
                    <View key={u.id} style={styles.userCard}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.userName}>{u.name}</Text>
                        <Text style={styles.userEmail}>{u.email}</Text>
                        <View style={styles.userRoleBadge}>
                          <Text style={styles.userRoleText}>{u.role}</Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        style={[
                          styles.statusToggleBtn,
                          u.status === 'Active' ? styles.statusActive : styles.statusSuspended,
                        ]}
                        onPress={() => toggleUserStatus(u.id)}
                      >
                        <Text style={styles.statusToggleText}>{u.status}</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}

              {/* TAB 3: TELEMETRY LOGS */}
              {activeTab === 'logs' && (
                <View style={styles.tabContent}>
                  <Text style={styles.sectionLabel}>Real-Time Security & Telemetry Stream</Text>
                  {telemetryLogs.map((l) => (
                    <View key={l.id} style={styles.logCard}>
                      <View style={styles.logCardTop}>
                        <Text style={styles.logCardAction}>{l.action}</Text>
                        <Text style={styles.logCardTime}>{l.time}</Text>
                      </View>
                      <View style={styles.logCardBottom}>
                        <Text style={styles.logCardUser}>Actor: {l.user}</Text>
                        <Text style={styles.logCardStatus}>{l.status}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          )}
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
  shieldCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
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
  gateBody: {
    padding: 24,
    alignItems: 'center',
  },
  lockBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(244, 63, 94, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  gateTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 6,
  },
  gateDesc: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  pinInput: {
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#F8FAFC',
    width: '100%',
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 16,
  },
  unlockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F43F5E',
    paddingVertical: 14,
    borderRadius: 14,
    width: '100%',
    gap: 8,
  },
  unlockBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  adminTabs: {
    flexDirection: 'row',
    backgroundColor: '#020617',
    borderRadius: 12,
    padding: 4,
    gap: 4,
    marginBottom: 16,
  },
  adminTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  adminTabActive: {
    backgroundColor: '#1E293B',
  },
  adminTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  adminTabTextActive: {
    color: '#10B981',
    fontWeight: '700',
  },
  tabContent: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  modelCard: {
    backgroundColor: '#020617',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 14,
  },
  modelCardActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  modelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modelName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  modelBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  modelBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#94A3B8',
  },
  modelStatsRow: {
    flexDirection: 'row',
    gap: 14,
  },
  statItem: {
    fontSize: 11,
    color: '#64748B',
  },
  userCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 12,
  },
  userName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  userEmail: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  userRoleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  userRoleText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#38BDF8',
  },
  statusToggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  statusSuspended: {
    backgroundColor: 'rgba(244, 63, 94, 0.15)',
  },
  statusToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  logCard: {
    backgroundColor: '#020617',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 12,
  },
  logCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  logCardAction: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  logCardTime: {
    fontSize: 10,
    color: '#64748B',
  },
  logCardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  logCardUser: {
    fontSize: 11,
    color: '#94A3B8',
  },
  logCardStatus: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
});
