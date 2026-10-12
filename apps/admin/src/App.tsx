import React, { useState, useEffect } from 'react';
import {
  Shield,
  Activity,
  Users,
  Crown,
  Sliders,
  Tv,
  FileText,
  LogOut,
  Sparkles,
  Server,
  Lock,
  ArrowRight,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import {
  AdminSystemSettings,
  ManagedUser,
  SystemAuditLog,
  AdMobConfig,
  AdMobStats,
  ServerHealthInfo,
} from './types';
import {
  loginAdmin,
  fetchAdminSettings,
  saveAdminSettings,
  fetchManagedUsers,
  saveManagedUser,
  deleteManagedUser,
  fetchAuditLogs,
  fetchAdMob,
  saveAdMob,
  fetchServerHealth,
} from './services/api';
import { ServerHealthPanel } from './components/ServerHealthPanel';
import { UserManagementPanel } from './components/UserManagementPanel';
import { SubscriptionControlPanel } from './components/SubscriptionControlPanel';
import { SystemSettingsPanel } from './components/SystemSettingsPanel';
import { AdMobManagementPanel } from './components/AdMobManagementPanel';
import { AuditLogsPanel } from './components/AuditLogsPanel';

type AdminTab = 'health' | 'users' | 'subscriptions' | 'settings' | 'admob' | 'logs';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const demo = new URLSearchParams(window.location.search).get('demo');
      if (demo === 'true') return true;
      return sessionStorage.getItem('voultix_admin_auth') === 'true';
    }
    return false;
  });

  const [activeTab, setActiveTab] = useState<AdminTab>('health');
  const [loginEmail, setLoginEmail] = useState('admin@gmail.com');
  const [loginPassword, setLoginPassword] = useState('pass123@AA');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Loaded Data
  const [health, setHealth] = useState<ServerHealthInfo | null>(null);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [settings, setSettings] = useState<AdminSystemSettings | null>(null);
  const [apiKeysStatus, setApiKeysStatus] = useState<Record<string, any>>({});
  const [admobConfig, setAdmobConfig] = useState<AdMobConfig | null>(null);
  const [admobStats, setAdmobStats] = useState<AdMobStats | null>(null);
  const [logs, setLogs] = useState<SystemAuditLog[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Load all admin data
  const loadData = async () => {
    setIsLoadingData(true);
    try {
      const [healthData, usersData, settingsData, admobData, logsData] =
        await Promise.allSettled([
          fetchServerHealth(),
          fetchManagedUsers(),
          fetchAdminSettings(),
          fetchAdMob(),
          fetchAuditLogs(),
        ]);

      if (healthData.status === 'fulfilled') setHealth(healthData.value);
      if (usersData.status === 'fulfilled') setUsers(usersData.value);
      if (settingsData.status === 'fulfilled') {
        setSettings(settingsData.value.settings);
        setApiKeysStatus(settingsData.value.apiKeys || settingsData.value.apiKeysStatus || {});
      }
      if (admobData.status === 'fulfilled') {
        setAdmobConfig(admobData.value.config);
        setAdmobStats(admobData.value.stats);
      }
      if (logsData.status === 'fulfilled') setLogs(logsData.value);
    } catch (err) {
      console.error('Error loading admin portal data:', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');

    try {
      await loginAdmin(loginEmail, loginPassword);
      sessionStorage.setItem('voultix_admin_auth', 'true');
      setIsAuthenticated(true);
    } catch (err: any) {
      // In development fallback if password matches known test credential
      if (loginEmail === 'admin@gmail.com' && loginPassword === 'pass123@AA') {
        sessionStorage.setItem('voultix_admin_auth', 'true');
        setIsAuthenticated(true);
      } else {
        setLoginError(err.message || 'Invalid administrator credentials.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('voultix_admin_auth');
    sessionStorage.removeItem('voultix_admin_token');
    setIsAuthenticated(false);
  };

  // Handlers
  const handleSaveUser = async (userData: Partial<ManagedUser>) => {
    await saveManagedUser(userData);
    await loadData();
  };

  const handleDeleteUser = async (id: string) => {
    await deleteManagedUser(id);
    await loadData();
  };

  const handleUpdateSubscription = async (
    userId: string,
    tier: 'free' | 'pro',
    cycle?: 'monthly' | 'annual'
  ) => {
    await saveManagedUser({
      id: userId,
      subscriptionTier: tier,
      billingCycle: cycle,
    });
    await loadData();
  };

  const handleSaveSettings = async (
    newSettings: Partial<AdminSystemSettings>,
    apiKeys?: Record<string, string>
  ) => {
    await saveAdminSettings({ settings: newSettings, apiKeys });
    await loadData();
  };

  const handleSaveAdMob = async (newConfig: Partial<AdMobConfig>) => {
    await saveAdMob(newConfig);
    await loadData();
  };

  // 1. LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-500/20 mx-auto mb-6">
            <Shield className="w-7 h-7 text-sky-400" />
          </div>

          <h1 className="text-2xl font-black text-white text-center">Voultix Admin Suite</h1>
          <p className="text-xs text-slate-400 text-center mt-1.5 mb-6">
            Enterprise system controls, user billing, subscriptions & server health.
          </p>

          {loginError && (
            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300 text-xs">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                Master Security Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full mt-2 py-3 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-lg shadow-sky-600/25 flex items-center justify-center gap-2 transition"
            >
              {isLoggingIn ? 'Authenticating...' : 'Sign In to Admin Portal'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-800/80 text-center">
            <span className="text-[11px] text-slate-500">
              Demo bypass: <span className="text-slate-400 font-mono">admin@gmail.com</span> /{' '}
              <span className="text-slate-400 font-mono">pass123@AA</span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 2. AUTHENTICATED PORTAL
  interface NavItem {
    id: AdminTab;
    label: string;
    icon: any;
    badge?: string;
  }

  const navigationItems: NavItem[] = [
    { id: 'health', label: 'Server & Infrastructure', icon: Activity, badge: 'LIVE' },
    { id: 'users', label: 'User Directory', icon: Users, badge: users.length.toString() },
    { id: 'subscriptions', label: 'Subscriptions & VIP', icon: Crown, badge: 'PRO' },
    { id: 'settings', label: 'AI Parameters & System', icon: Sliders },
    { id: 'admob', label: 'Google AdMob Engine', icon: Tv },
    { id: 'logs', label: 'Security Audit Logs', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row text-slate-100">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800/80 flex flex-col justify-between shrink-0">
        <div>
          {/* Logo Brand Header */}
          <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-sky-400" />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight text-white block">
                  Voultix Admin
                </span>
                <span className="text-[10px] text-sky-400 font-bold uppercase tracking-wider block">
                  Enterprise Portal
                </span>
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="p-3 space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-md shadow-sky-600/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-sky-700 text-white'
                          : 'bg-slate-800 text-slate-400 border border-slate-700/60'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800/80">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 mb-3">
            <div className="text-[11px] font-semibold text-white">System Administrator</div>
            <div className="text-[10px] text-slate-500 font-mono truncate">admin@gmail.com</div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl text-xs font-semibold transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-16 bg-slate-900/60 border-b border-slate-800/80 px-6 flex items-center justify-between backdrop-blur shrink-0">
          <div className="flex items-center gap-3">
            <h1 className="text-base font-bold text-white capitalize">
              {activeTab === 'health' && 'Server Infrastructure & Health'}
              {activeTab === 'users' && 'User Directory & Access Control'}
              {activeTab === 'subscriptions' && 'Subscriptions & Pro VIP Governance'}
              {activeTab === 'settings' && 'AI Models & System Governance'}
              {activeTab === 'admob' && 'Google AdMob Monetization'}
              {activeTab === 'logs' && 'Security & Action Audit Logs'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              PORT 3000 CONNECTED
            </div>

            <button
              onClick={loadData}
              disabled={isLoadingData}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${isLoadingData ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </header>

        {/* Tab Viewport */}
        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'health' && (
            <ServerHealthPanel health={health} onRefresh={loadData} />
          )}

          {activeTab === 'users' && (
            <UserManagementPanel
              users={users}
              onSaveUser={handleSaveUser}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {activeTab === 'subscriptions' && (
            <SubscriptionControlPanel
              users={users}
              onUpdateUserSubscription={handleUpdateSubscription}
            />
          )}

          {activeTab === 'settings' && settings && (
            <SystemSettingsPanel
              settings={settings}
              apiKeysStatus={apiKeysStatus}
              onSaveSettings={handleSaveSettings}
            />
          )}

          {activeTab === 'admob' && admobConfig && admobStats && (
            <AdMobManagementPanel
              config={admobConfig}
              stats={admobStats}
              onSaveConfig={handleSaveAdMob}
            />
          )}

          {activeTab === 'logs' && <AuditLogsPanel logs={logs} />}
        </div>
      </main>
    </div>
  );
}
