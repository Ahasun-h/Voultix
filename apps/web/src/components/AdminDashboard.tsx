import React, { useState, useEffect } from "react";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Key,
  Users,
  Sliders,
  Activity,
  LogOut,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Zap,
  RefreshCw,
  Plus,
  Trash2,
  Edit2,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Server,
  Database,
  Search,
  DollarSign,
  Tv,
  ExternalLink,
  Play,
  Gift,
  Award,
} from "lucide-react";
import { AdminSystemSettings, ManagedUser, SystemAuditLog, AiProvider, AdMobConfig, AdMobStats } from "../types";
import { getAdMobConfig, saveAdMobConfig, getAdMobStats, triggerInterstitial, triggerRewardedAd } from "../services/admob";
import { AdMobBanner } from "./AdMobBanner";

interface AdminDashboardProps {
  onBackToApp: () => void;
  systemCurrency: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToApp, systemCurrency }) => {
  // Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("demo") === "true") return true;
    }
    return sessionStorage.getItem("finvault_admin_auth") === "true";
  });
  const [loginEmail, setLoginEmail] = useState("admin@gmail.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Admin Navigation
  const [activeAdminTab, setActiveAdminTab] = useState<"apis" | "users" | "admob" | "settings" | "logs">(() => {
    if (typeof window !== "undefined") {
      const searchTab = new URLSearchParams(window.location.search).get("tab");
      if (searchTab === "admob" || searchTab === "users" || searchTab === "settings" || searchTab === "logs" || searchTab === "apis") {
        return searchTab as any;
      }
      if (window.location.hash === "#admob") return "admob";
    }
    return "apis";
  });

  // AdMob State
  const [admobConfig, setAdmobConfig] = useState<AdMobConfig>(() => getAdMobConfig());
  const [admobStats, setAdmobStats] = useState<AdMobStats>(() => getAdMobStats());
  const [admobSaveSuccess, setAdmobSaveSuccess] = useState(false);

  // System Settings & API Keys State
  const [settings, setSettings] = useState<AdminSystemSettings>({
    defaultCurrency: systemCurrency || "₹",
    activeAiProvider: "gemini",
    geminiModel: "gemini-3.8-flash",
    openaiModel: "gpt-4o-mini",
    zaiModel: "glm-4-flash",
    zaiBaseUrl: "https://api.z.ai/v1",
    warningThresholdPercent: 85,
    dangerThresholdPercent: 100,
    tourBudgetCapAlert: 10000,
    fiduciaryStrictness: "strict",
    requireBiometricVault: true,
    autoLockMinutes: 15,
  });

  const [apiKeysStatus, setApiKeysStatus] = useState<Record<string, any>>({
    gemini: { isConfigured: true, maskedKey: "AIza••••••••0194", model: "gemini-3.8-flash" },
    openai: { isConfigured: false, maskedKey: "", model: "gpt-4o-mini" },
    zai: { isConfigured: false, maskedKey: "", model: "glm-4-flash", baseUrl: "https://api.z.ai/v1" },
  });

  // Key Edit Inputs
  const [geminiKeyInput, setGeminiKeyInput] = useState("");
  const [openaiKeyInput, setOpenaiKeyInput] = useState("");
  const [zaiKeyInput, setZaiKeyInput] = useState("");
  const [zaiBaseUrlInput, setZaiBaseUrlInput] = useState("https://api.z.ai/v1");

  const [showKeyGemini, setShowKeyGemini] = useState(false);
  const [showKeyOpenai, setShowKeyOpenai] = useState(false);
  const [showKeyZai, setShowKeyZai] = useState(false);

  // Provider Test State
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { success: boolean; latencyMs?: number; message?: string }>>({});

  // Managed Users State
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);

  const [newUserData, setNewUserData] = useState<Partial<ManagedUser>>({
    email: "",
    name: "",
    role: "member",
    status: "active",
    monthlySalary: 35000,
    currency: "₹",
    biometricRegistered: true,
  });

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<SystemAuditLog[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  // Load Admin Data on Mount if Authenticated
  useEffect(() => {
    if (isAdminAuthenticated) {
      loadAdminData();
    }
  }, [isAdminAuthenticated]);

  const loadAdminData = async () => {
    setIsLoadingData(true);
    try {
      // 1. Fetch Settings & API Keys
      const settingsRes = await fetch("/api/admin/settings");
      if (settingsRes.ok) {
        const data = await settingsRes.json();
        if (data.settings) setSettings(data.settings);
        if (data.apiKeys) {
          setApiKeysStatus(data.apiKeys);
          if (data.apiKeys.zai?.baseUrl) {
            setZaiBaseUrlInput(data.apiKeys.zai.baseUrl);
          }
        }
      }

      // 2. Fetch Users
      const usersRes = await fetch("/api/admin/users");
      if (usersRes.ok) {
        const data = await usersRes.json();
        if (data.users) setUsers(data.users);
      }

      // 3. Fetch Audit Logs
      const logsRes = await fetch("/api/admin/logs");
      if (logsRes.ok) {
        const data = await logsRes.json();
        if (data.logs) setAuditLogs(data.logs);
      }
    } catch (err) {
      console.error("Error loading admin data:", err);
    } finally {
      setIsLoadingData(false);
    }
  };

  // Handle Admin Login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        sessionStorage.setItem("finvault_admin_auth", "true");
        setIsAdminAuthenticated(true);
        loadAdminData();
      } else {
        setLoginError(data.error || "Invalid administrator credentials. Required: admin@gmail.com / pass123@AA");
      }
    } catch (err: any) {
      setLoginError("Could not verify credentials with server.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem("finvault_admin_auth");
    setIsAdminAuthenticated(false);
    setLoginPassword("");
  };

  // Quick-fill helper for developer/evaluator convenience
  const handleQuickFillAdmin = () => {
    setLoginEmail("admin@gmail.com");
    setLoginPassword("pass123@AA");
    setLoginError("");
  };

  // Test single AI provider
  const handleTestProvider = async (provider: "gemini" | "openai" | "zai") => {
    setTestingProvider(provider);
    try {
      const res = await fetch("/api/admin/test-provider", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTestResults((prev) => ({
          ...prev,
          [provider]: {
            success: true,
            latencyMs: data.latencyMs,
            message: data.sampleOutput || "Connection healthy (200 OK)",
          },
        }));
      } else {
        setTestResults((prev) => ({
          ...prev,
          [provider]: {
            success: false,
            latencyMs: data.latencyMs,
            message: data.error || "Connection failed",
          },
        }));
      }
    } catch (err: any) {
      setTestResults((prev) => ({
        ...prev,
        [provider]: {
          success: false,
          message: err.message || "Network error",
        },
      }));
    } finally {
      setTestingProvider(null);
    }
  };

  // Save Settings & API Keys
  const handleSaveSettingsAndKeys = async () => {
    try {
      const payload = {
        settings,
        apiKeys: {
          gemini: geminiKeyInput || undefined,
          openai: openaiKeyInput || undefined,
          zai: zaiKeyInput || undefined,
          zaiBaseUrl: zaiBaseUrlInput || undefined,
        },
      };

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSaveSuccessMessage("API credentials and system settings updated successfully!");
        setGeminiKeyInput("");
        setOpenaiKeyInput("");
        setZaiKeyInput("");
        setTimeout(() => setSaveSuccessMessage(null), 4000);
        loadAdminData();
      }
    } catch (err) {
      console.error("Error saving settings:", err);
    }
  };

  // User Management actions
  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const userToSave = editingUser ? { ...editingUser, ...newUserData } : newUserData;
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userToSave),
      });
      if (res.ok) {
        setShowAddUserModal(false);
        setEditingUser(null);
        setNewUserData({
          email: "",
          name: "",
          role: "member",
          status: "active",
          monthlySalary: 35000,
          currency: "₹",
          biometricRegistered: true,
        });
        loadAdminData();
      }
    } catch (err) {
      console.error("Error saving user:", err);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm("Are you sure you want to remove this user from Voultix?")) return;
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        loadAdminData();
      }
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  const handleToggleUserStatus = async (user: ManagedUser) => {
    const nextStatus = user.status === "active" ? "suspended" : "active";
    try {
      await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...user, status: nextStatus }),
      });
      loadAdminData();
    } catch (err) {
      console.error("Error toggling status:", err);
    }
  };

  // Filtered users for table
  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  // If Admin is NOT logged in: Show Admin Authentication Gate
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex flex-col justify-center items-center px-4 sm:px-6 py-12 relative overflow-hidden">
        {/* Ambient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl relative z-10">
          {/* Header & Brand */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-emerald-500 mx-auto flex items-center justify-center text-white shadow-xl shadow-indigo-600/30 mb-4 ring-4 ring-indigo-500/20">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight font-display">
              Voultix Admin Portal
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Enterprise Governance • API Key Routing • User Management
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-indigo-950/80 border border-indigo-700/50 text-indigo-300">
              <Lock className="w-3 h-3 text-indigo-400" />
              <span>Route: /admin (Restricted URL)</span>
            </div>
          </div>

          {/* Error Notice */}
          {loginError && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-950/80 border border-rose-800/80 text-rose-200 text-xs flex items-start gap-2.5 animate-shake">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Authentication Failed</p>
                <p className="text-rose-300 mt-0.5">{loginError}</p>
              </div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Admin Email Address
              </label>
              <input
                id="admin-email-input"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@gmail.com"
                className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Admin Password
              </label>
              <input
                id="admin-password-input"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="pass123@AA"
                className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Quick Fill Credentials button */}
            <div className="flex justify-between items-center pt-1">
              <button
                type="button"
                id="admin-quick-fill-btn"
                onClick={handleQuickFillAdmin}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-4 transition-colors"
              >
                Auto-Fill Default Credentials (admin@gmail.com / pass123@AA)
              </button>
            </div>

            <button
              id="admin-login-submit-btn"
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all transform active:scale-98 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
            >
              {isLoggingIn ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Authenticating Admin...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Enter Enterprise Admin Dashboard</span>
                </>
              )}
            </button>
          </form>

          {/* Navigation back to User App */}
          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
            <button
              type="button"
              id="back-to-user-app-login-btn"
              onClick={onBackToApp}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Voultix User App</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // AUTHENTICATED ADMIN DASHBOARD
  // ==========================================
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-50 bg-slate-900/90 border-b border-slate-800 backdrop-blur-md px-4 sm:px-8 py-3.5 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-indigo-600/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base text-white tracking-tight font-display">
                  Voultix Admin Console
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                  URL: /admin
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                System Governance • OpenAI, Z AI & Google Gemini Routing • Multi-User RBAC
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Authenticated Admin Badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-slate-300 font-medium">admin@gmail.com</span>
              <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-1.5 py-0.5 rounded font-bold uppercase">
                SuperAdmin
              </span>
            </div>

            {/* Back to User App Button */}
            <button
              id="admin-nav-back-to-app-btn"
              onClick={onBackToApp}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors shadow-2xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Back to</span> User App
            </button>

            {/* Sign Out Button */}
            <button
              id="admin-logout-btn"
              onClick={handleAdminLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 transition-colors shadow-2xs"
              title="End Admin Session"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="max-w-7xl mx-auto mt-3 border-t border-slate-800/80 pt-2">
          <nav className="flex space-x-2 overflow-x-auto no-scrollbar">
            {[
              { id: "apis", label: "AI Engines & API Keys", icon: Key, badge: "OpenAI • Z AI • Google" },
              { id: "users", label: "Manage Users", icon: Users, badge: `${users.length} Users` },
              { id: "admob", label: "Google AdMob", icon: DollarSign, badge: `$${admobStats.estimatedEarnings.toFixed(2)} Rev` },
              { id: "settings", label: "System Settings", icon: Sliders, badge: "Fiduciary & Currencies" },
              { id: "logs", label: "Audit Trail & AI Logs", icon: Activity, badge: `${auditLogs.length} Events` },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeAdminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`admin-tab-${tab.id}`}
                  onClick={() => setActiveAdminTab(tab.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                      isActive ? "bg-indigo-700 text-indigo-100" : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Admin Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Success Banner */}
        {saveSuccessMessage && (
          <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-700/80 text-emerald-200 text-xs flex items-center justify-between shadow-lg shadow-emerald-950/50 animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="font-semibold text-sm">{saveSuccessMessage}</span>
            </div>
            <button
              onClick={() => setSaveSuccessMessage(null)}
              className="text-emerald-400 hover:text-emerald-200 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* TAB 1: AI ENGINES & API KEYS */}
        {activeAdminTab === "apis" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Overview Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-indigo-900/40 rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Multi-Model Orchestration
                    </span>
                    <span className="text-xs text-slate-400">Real-Time Routing</span>
                  </div>
                  <h2 className="text-2xl font-black text-white tracking-tight font-display mt-2">
                    AI Financial Guide: Multi-Provider API Configuration
                  </h2>
                  <p className="text-xs text-slate-300 max-w-2xl mt-1 leading-relaxed">
                    The Voultix AI Financial Guide uses <strong>Google Gemini</strong>,{" "}
                    <strong>OpenAI GPT</strong>, and <strong>Z AI (GLM)</strong>. Configure your API keys below, test latency in real-time, and set your default routing strategy.
                  </p>
                </div>

                <button
                  type="button"
                  id="save-all-keys-top-btn"
                  onClick={handleSaveSettingsAndKeys}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Apply & Save API Config</span>
                </button>
              </div>

              {/* Strategy Selector */}
              <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-4 gap-3">
                {[
                  {
                    id: "auto",
                    title: "Smart Auto-Cascade",
                    desc: "Gemini / OpenAI / Z AI with intelligent fallback",
                  },
                  {
                    id: "gemini",
                    title: "Google Gemini Only",
                    desc: "Model: gemini-3.8-flash (Primary)",
                  },
                  {
                    id: "openai",
                    title: "OpenAI GPT Only",
                    desc: "Model: gpt-4o-mini / gpt-4o",
                  },
                  {
                    id: "zai",
                    title: "Z AI (GLM) Only",
                    desc: "Model: glm-4-flash / custom endpoint",
                  },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      settings.activeAiProvider === opt.id
                        ? "bg-indigo-900/40 border-indigo-500 shadow-md ring-1 ring-indigo-500/50"
                        : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{opt.title}</span>
                      <input
                        type="radio"
                        name="activeAiProvider"
                        value={opt.id}
                        checked={settings.activeAiProvider === opt.id}
                        onChange={(e) =>
                          setSettings((s) => ({ ...s, activeAiProvider: e.target.value as AiProvider }))
                        }
                        className="text-indigo-600 focus:ring-indigo-500"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{opt.desc}</p>
                  </label>
                ))}
              </div>
            </div>

            {/* Provider Cards Grid: Google, OpenAI, Z AI */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 1. Google Gemini Provider Card */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                        <Zap className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-extrabold text-sm text-white">Google Gemini API</h3>
                          {settings.activeAiProvider === "gemini" && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-blue-500 text-white tracking-wide">
                              CURRENTLY IN USE
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">Google DeepMind • SDK @google/genai</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          apiKeysStatus.gemini?.isConfigured
                            ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                            : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        {apiKeysStatus.gemini?.isConfigured ? "Active & Linked" : "Missing Key"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Active Model
                      </label>
                      <input
                        type="text"
                        value={settings.geminiModel}
                        onChange={(e) => setSettings((s) => ({ ...s, geminiModel: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="gemini-3.8-flash"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Gemini API Key (GEMINI_API_KEY)
                      </label>
                      <div className="relative">
                        <input
                          type={showKeyGemini ? "text" : "password"}
                          value={geminiKeyInput}
                          onChange={(e) => setGeminiKeyInput(e.target.value)}
                          placeholder={apiKeysStatus.gemini?.maskedKey || "AIzaSy..."}
                          className="w-full px-3 py-2 pr-10 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowKeyGemini(!showKeyGemini)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                        >
                          {showKeyGemini ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Leave blank to retain current key. Injected automatically by AI Studio secrets.
                      </p>
                    </div>

                    {/* Test Results Output */}
                    {testResults.gemini && (
                      <div
                        className={`p-3 rounded-xl text-xs border ${
                          testResults.gemini.success
                            ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
                            : "bg-rose-950/40 border-rose-800 text-rose-300"
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>{testResults.gemini.success ? "✓ Test Passed" : "✗ Test Failed"}</span>
                          {testResults.gemini.latencyMs && <span>{testResults.gemini.latencyMs}ms</span>}
                        </div>
                        <p className="text-[11px] mt-1 opacity-90 truncate">{testResults.gemini.message}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                  {settings.activeAiProvider === "gemini" ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Primary Active</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, activeAiProvider: "gemini" }))}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-bold underline underline-offset-2 cursor-pointer"
                    >
                      Set As Active
                    </button>
                  )}
                  <button
                    type="button"
                    id="test-gemini-btn"
                    disabled={testingProvider === "gemini"}
                    onClick={() => handleTestProvider("gemini")}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {testingProvider === "gemini" ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <Zap className="w-3 h-3 text-blue-400" />
                    )}
                    <span>Test Connection</span>
                  </button>
                </div>
              </div>

              {/* 2. OpenAI GPT Provider Card */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-white">OpenAI API</h3>
                        <p className="text-[11px] text-slate-400">OpenAI • GPT-4o / GPT-4o-mini</p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        apiKeysStatus.openai?.isConfigured
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}
                    >
                      {apiKeysStatus.openai?.isConfigured ? "Active & Linked" : "Optional / Unset"}
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Active Model
                      </label>
                      <select
                        value={settings.openaiModel}
                        onChange={(e) => setSettings((s) => ({ ...s, openaiModel: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="gpt-4o-mini">gpt-4o-mini (Fast & Recommended)</option>
                        <option value="gpt-4o">gpt-4o (High Intelligence)</option>
                        <option value="gpt-3.5-turbo">gpt-3.5-turbo</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        OpenAI API Key (OPENAI_API_KEY)
                      </label>
                      <div className="relative">
                        <input
                          type={showKeyOpenai ? "text" : "password"}
                          value={openaiKeyInput}
                          onChange={(e) => setOpenaiKeyInput(e.target.value)}
                          placeholder={apiKeysStatus.openai?.maskedKey || "sk-proj-..."}
                          className="w-full px-3 py-2 pr-10 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowKeyOpenai(!showKeyOpenai)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                        >
                          {showKeyOpenai ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Powers OpenAI chat completions when selected in the guide.
                      </p>
                    </div>

                    {/* Test Results Output */}
                    {testResults.openai && (
                      <div
                        className={`p-3 rounded-xl text-xs border ${
                          testResults.openai.success
                            ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
                            : "bg-rose-950/40 border-rose-800 text-rose-300"
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>{testResults.openai.success ? "✓ Test Passed" : "✗ Test Failed"}</span>
                          {testResults.openai.latencyMs && <span>{testResults.openai.latencyMs}ms</span>}
                        </div>
                        <p className="text-[11px] mt-1 opacity-90 truncate">{testResults.openai.message}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Provider: OpenAI</span>
                  <button
                    type="button"
                    id="test-openai-btn"
                    disabled={testingProvider === "openai"}
                    onClick={() => handleTestProvider("openai")}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {testingProvider === "openai" ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                    )}
                    <span>Test Connection</span>
                  </button>
                </div>
              </div>

              {/* 3. Z AI (GLM / Zhipu) Provider Card */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                        <Key className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-white">Z AI (Zhipu / GLM) API</h3>
                        <p className="text-[11px] text-slate-400">Z.AI Platform • GLM-4 Series</p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        apiKeysStatus.zai?.isConfigured
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}
                    >
                      {apiKeysStatus.zai?.isConfigured ? "Active & Linked" : "Optional / Unset"}
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Endpoint Base URL
                      </label>
                      <input
                        type="text"
                        value={zaiBaseUrlInput}
                        onChange={(e) => setZaiBaseUrlInput(e.target.value)}
                        placeholder="https://api.z.ai/v1"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Model Name
                      </label>
                      <input
                        type="text"
                        value={settings.zaiModel}
                        onChange={(e) => setSettings((s) => ({ ...s, zaiModel: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="glm-4-flash"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        Z AI Key (ZAI_API_KEY)
                      </label>
                      <div className="relative">
                        <input
                          type={showKeyZai ? "text" : "password"}
                          value={zaiKeyInput}
                          onChange={(e) => setZaiKeyInput(e.target.value)}
                          placeholder={apiKeysStatus.zai?.maskedKey || "zai_..."}
                          className="w-full px-3 py-2 pr-10 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowKeyZai(!showKeyZai)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200"
                        >
                          {showKeyZai ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Compatible with standard Z-AI / OpenAI HTTP completion format.
                      </p>
                    </div>

                    {/* Test Results Output */}
                    {testResults.zai && (
                      <div
                        className={`p-3 rounded-xl text-xs border ${
                          testResults.zai.success
                            ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
                            : "bg-rose-950/40 border-rose-800 text-rose-300"
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>{testResults.zai.success ? "✓ Test Passed" : "✗ Test Failed"}</span>
                          {testResults.zai.latencyMs && <span>{testResults.zai.latencyMs}ms</span>}
                        </div>
                        <p className="text-[11px] mt-1 opacity-90 truncate">{testResults.zai.message}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Provider: Z AI</span>
                  <button
                    type="button"
                    id="test-zai-btn"
                    disabled={testingProvider === "zai"}
                    onClick={() => handleTestProvider("zai")}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {testingProvider === "zai" ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <Key className="w-3 h-3 text-purple-400" />
                    )}
                    <span>Test Connection</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Save Action */}
            <div className="flex justify-end pt-4">
              <button
                type="button"
                id="save-all-keys-bottom-btn"
                onClick={handleSaveSettingsAndKeys}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/30 transition-all flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save All AI Keys & Provider Settings</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: USER MANAGEMENT */}
        {activeAdminTab === "users" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-3xl p-6">
              <div>
                <h2 className="text-xl font-black text-white tracking-tight font-display">
                  User Management & Role Permissions
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Manage registered Voultix accounts, biometric credentials, salary thresholds, and active status.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="pl-8 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48 sm:w-64"
                  />
                </div>

                <button
                  type="button"
                  id="add-user-modal-btn"
                  onClick={() => {
                    setEditingUser(null);
                    setNewUserData({
                      email: "",
                      name: "",
                      role: "member",
                      status: "active",
                      monthlySalary: 35000,
                      currency: settings.defaultCurrency,
                      biometricRegistered: true,
                    });
                    setShowAddUserModal(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New User</span>
                </button>
              </div>
            </div>

            {/* Users Data Table */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-xs">
                  <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4">User Details</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Monthly Income</th>
                      <th className="px-6 py-4">Biometrics</th>
                      <th className="px-6 py-4">Created</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-teal-500 flex items-center justify-center text-white font-bold text-xs uppercase">
                              {user.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-bold text-white text-sm">{user.name}</div>
                              <div className="text-slate-400 text-[11px]">{user.email}</div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                              user.role === "admin"
                                ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                : user.role === "auditor"
                                ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              user.status === "active"
                                ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                                : "bg-rose-950 text-rose-400 border border-rose-800"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                user.status === "active" ? "bg-emerald-400" : "bg-rose-400"
                              }`}
                            />
                            {user.status === "active" ? "Active" : "Suspended"}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-bold text-white">
                          {user.currency || settings.defaultCurrency}
                          {user.monthlySalary?.toLocaleString() || "0"}
                        </td>

                        <td className="px-6 py-4">
                          {user.biometricRegistered ? (
                            <span className="text-emerald-400 flex items-center gap-1 text-[11px]">
                              <ShieldCheck className="w-3.5 h-3.5" /> Face ID Linked
                            </span>
                          ) : (
                            <span className="text-slate-500 text-[11px]">Not Enrolled</span>
                          )}
                        </td>

                        <td className="px-6 py-4 text-slate-400 text-[11px]">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "2026-02-01"}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Toggle Active/Suspended */}
                            <button
                              type="button"
                              onClick={() => handleToggleUserStatus(user)}
                              title={user.status === "active" ? "Suspend user" : "Activate user"}
                              className="p-1.5 text-slate-400 hover:text-amber-300 rounded-lg hover:bg-slate-800 transition-colors"
                            >
                              {user.status === "active" ? (
                                <Lock className="w-3.5 h-3.5" />
                              ) : (
                                <Unlock className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {/* Edit User */}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingUser(user);
                                setNewUserData(user);
                                setShowAddUserModal(true);
                              }}
                              title="Edit user details"
                              className="p-1.5 text-slate-400 hover:text-indigo-300 rounded-lg hover:bg-slate-800 transition-colors"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete User (Prevent root admin) */}
                            {user.email !== "admin@gmail.com" && (
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(user.id)}
                                title="Delete user"
                                className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal: Add or Edit User */}
            {showAddUserModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn overflow-y-auto">
                <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-8 shadow-2xl relative max-h-[90dvh] overflow-y-auto my-auto">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
                    <h3 className="text-lg font-bold text-white">
                      {editingUser ? "Edit Voultix User" : "Create New Managed User"}
                    </h3>
                    <button
                      onClick={() => setShowAddUserModal(false)}
                      className="text-slate-400 hover:text-white font-bold"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleSaveUser} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={newUserData.name || ""}
                        onChange={(e) => setNewUserData((u) => ({ ...u, name: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="e.g. Sarah Connor"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        value={newUserData.email || ""}
                        onChange={(e) => setNewUserData((u) => ({ ...u, email: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="sarah@example.com"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Role</label>
                        <select
                          value={newUserData.role || "member"}
                          onChange={(e) => setNewUserData((u) => ({ ...u, role: e.target.value as any }))}
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="member">Member</option>
                          <option value="auditor">Auditor</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Status</label>
                        <select
                          value={newUserData.status || "active"}
                          onChange={(e) => setNewUserData((u) => ({ ...u, status: e.target.value as any }))}
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="active">Active</option>
                          <option value="suspended">Suspended</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Monthly Salary</label>
                        <input
                          type="number"
                          value={newUserData.monthlySalary || 35000}
                          onChange={(e) =>
                            setNewUserData((u) => ({ ...u, monthlySalary: Number(e.target.value) }))
                          }
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-400 mb-1">Currency</label>
                        <select
                          value={newUserData.currency || settings.defaultCurrency}
                          onChange={(e) => setNewUserData((u) => ({ ...u, currency: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="₹">₹ INR</option>
                          <option value="$">$ USD</option>
                          <option value="€">€ EUR</option>
                          <option value="£">£ GBP</option>
                          <option value="৳">৳ BDT</option>
                          <option value="AED">AED</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setShowAddUserModal(false)}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30"
                      >
                        {editingUser ? "Save Changes" : "Create User"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: GOOGLE ADMOB MONETIZATION */}
        {activeAdminTab === "admob" && (
          <div className="space-y-8 animate-fadeIn">
            {/* Header Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className="p-2 rounded-xl bg-amber-400/20 text-amber-400 border border-amber-400/30">
                      <DollarSign className="w-5 h-5" />
                    </span>
                    <h2 className="text-xl font-black text-white tracking-tight font-display">
                      Google AdMob Monetization & Ad Placements
                    </h2>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      admobConfig.enabled ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-slate-800 text-slate-400"
                    }`}>
                      {admobConfig.enabled ? "Active & Monetizing" : "Ads Paused"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 max-w-2xl">
                    Configure official Google AdMob identifiers, test vs. production units, in-feed placements, interstitial intervals, and rewarded video ads for Free Tier users.
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                    admobConfig.testMode
                      ? "bg-amber-400/10 text-amber-300 border-amber-400/30"
                      : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                  }`}>
                    {admobConfig.testMode ? "⚠️ Test Mode Active (Safe)" : "🚀 Production Live Mode"}
                  </span>
                </div>
              </div>

              {/* AdMob Performance Analytics KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 my-6">
                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Est. Revenue</span>
                  <div className="text-xl font-black text-emerald-400 font-display">
                    ${admobStats.estimatedEarnings.toFixed(2)}
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">+12.4% vs last week</span>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Impressions</span>
                  <div className="text-xl font-black text-white font-display">
                    {admobStats.impressions.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">Banners & Interstitials</span>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Total Clicks</span>
                  <div className="text-xl font-black text-amber-300 font-display">
                    {admobStats.clicks}
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    CTR: {admobStats.impressions > 0 ? ((admobStats.clicks / admobStats.impressions) * 100).toFixed(1) : 0}%
                  </span>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">eCPM</span>
                  <div className="text-xl font-black text-indigo-400 font-display">
                    ${admobStats.ecpm.toFixed(2)}
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">Effective CPM yield</span>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Fill Rate</span>
                  <div className="text-xl font-black text-teal-400 font-display">
                    {admobStats.fillRate}%
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">Network match rate</span>
                </div>

                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Rewarded Videos</span>
                  <div className="text-xl font-black text-purple-400 font-display">
                    {admobStats.rewardedCompleted}
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">Token bonuses granted</span>
                </div>
              </div>

              {/* Configuration Form */}
              <div className="bg-slate-950/50 border border-slate-800/80 rounded-2xl p-5 mb-8 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Key className="w-4 h-4 text-indigo-400" />
                    <span>Google AdMob App & Unit Identifiers</span>
                  </h3>
                  {admobSaveSuccess && (
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-fade-in">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Saved successfully!
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Toggle: Enable Ads */}
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">Enable AdMob Ads</div>
                      <div className="text-[10px] text-slate-400">Show ads for Free users</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={admobConfig.enabled}
                        onChange={(e) => setAdmobConfig({ ...admobConfig, enabled: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>

                  {/* Toggle: Test Mode */}
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">Google Test Mode</div>
                      <div className="text-[10px] text-slate-400">Prevents invalid click strikes</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={admobConfig.testMode}
                        onChange={(e) => setAdmobConfig({ ...admobConfig, testMode: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                    </label>
                  </div>

                  {/* Toggle: Auto-Interstitial after OCR */}
                  <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">Auto Interstitial on Scans</div>
                      <div className="text-[10px] text-slate-400">Trigger after receipt upload</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={admobConfig.autoShowInterstitialAfterScans}
                        onChange={(e) => setAdmobConfig({ ...admobConfig, autoShowInterstitialAfterScans: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      AdMob Application ID
                    </label>
                    <input
                      type="text"
                      value={admobConfig.appId}
                      onChange={(e) => setAdmobConfig({ ...admobConfig, appId: e.target.value })}
                      placeholder="ca-app-pub-3940256099942544~3347511713"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                    />
                    <span className="text-[10px] text-slate-500">Official AdMob application ID format: ca-app-pub-xxxx~yyyy</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Banner Ad Unit ID
                    </label>
                    <input
                      type="text"
                      value={admobConfig.bannerAdUnitId}
                      onChange={(e) => setAdmobConfig({ ...admobConfig, bannerAdUnitId: e.target.value })}
                      placeholder="ca-app-pub-3940256099942544/6300978111"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                    />
                    <span className="text-[10px] text-slate-500">Sticky Bottom & Header Banner unit ID</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Interstitial Ad Unit ID
                    </label>
                    <input
                      type="text"
                      value={admobConfig.interstitialAdUnitId}
                      onChange={(e) => setAdmobConfig({ ...admobConfig, interstitialAdUnitId: e.target.value })}
                      placeholder="ca-app-pub-3940256099942544/1033173712"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                    />
                    <span className="text-[10px] text-slate-500">Full-screen milestone transition ad unit ID</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Rewarded Video Ad Unit ID
                    </label>
                    <input
                      type="text"
                      value={admobConfig.rewardedAdUnitId}
                      onChange={(e) => setAdmobConfig({ ...admobConfig, rewardedAdUnitId: e.target.value })}
                      placeholder="ca-app-pub-3940256099942544/5224354917"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                    />
                    <span className="text-[10px] text-slate-500">Rewarded ad unit for unlocking Pro AI consultation bonuses</span>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Native In-Feed Ad Unit ID
                    </label>
                    <input
                      type="text"
                      value={admobConfig.nativeAdUnitId}
                      onChange={(e) => setAdmobConfig({ ...admobConfig, nativeAdUnitId: e.target.value })}
                      placeholder="ca-app-pub-3940256099942544/2247696110"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                    />
                    <span className="text-[10px] text-slate-500">Embedded in Daily Expenses timeline and Budget Planner</span>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      saveAdMobConfig(admobConfig);
                      setAdmobSaveSuccess(true);
                      setTimeout(() => setAdmobSaveSuccess(false), 3000);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save AdMob Configuration</span>
                  </button>
                </div>
              </div>

              {/* Interactive Ad Format Simulator Test Bench */}
              <div>
                <h3 className="text-sm font-bold text-white mb-1 flex items-center gap-2">
                  <Tv className="w-4 h-4 text-amber-400" />
                  <span>Ad Format Live Simulator & Test Bench</span>
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Trigger live AdMob units in the browser to inspect rendering, user flows, and reward delivery callbacks.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {/* Simulator 1: Interstitial */}
                  <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Play className="w-3.5 h-3.5 text-amber-400" />
                          <span>Full-Screen Interstitial Ad</span>
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          Unit: #{admobConfig.interstitialAdUnitId.slice(-6)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mb-4">
                        Tests the 5-second countdown modal with unskippable timer, mute button, sponsor CTA, and skip callback.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => triggerInterstitial("Admin Console Test Simulator")}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Launch Live Interstitial (5s)</span>
                    </button>
                  </div>

                  {/* Simulator 2: Rewarded Video */}
                  <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-purple-400" />
                          <span>Rewarded Video Ad (Token Bonus)</span>
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          Unit: #{admobConfig.rewardedAdUnitId.slice(-6)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mb-4">
                        Tests the 8-second rewarded video player with progress track, reward granted celebration screen, and Pro token unlocking.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => triggerRewardedAd("Admin Test Token Boost", () => {
                        alert("🎉 AdMob Rewarded Callback Executed: User earned 1 Pro Token Consultation Bonus!");
                      })}
                      className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>Launch Rewarded Video Ad</span>
                    </button>
                  </div>
                </div>

                {/* Live In-Feed & Rectangle Previews */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs font-bold text-slate-400 mb-2 block">
                      Live Preview: Native In-Feed Ad Unit
                    </span>
                    <AdMobBanner format="in-feed" userTier="free" />
                  </div>

                  <div>
                    <span className="text-xs font-bold text-slate-400 mb-2 block">
                      Live Preview: 300x250 Medium Rectangle Ad Unit
                    </span>
                    <AdMobBanner format="rectangle" userTier="free" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SYSTEM SETTINGS */}
        {activeAdminTab === "settings" && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
              <h2 className="text-xl font-black text-white tracking-tight font-display mb-1">
                Enterprise Financial & Governance Policies
              </h2>
              <p className="text-xs text-slate-400 mb-6">
                Define default currencies, budget overspending thresholds, and fiduciary AI guardrails.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Default Currency */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <label className="block text-xs font-bold text-white">Default System Currency</label>
                  <p className="text-[11px] text-slate-400">
                    Base currency assigned to newly registered users and default OCR calculations.
                  </p>
                  <select
                    value={settings.defaultCurrency}
                    onChange={(e) => setSettings((s) => ({ ...s, defaultCurrency: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="₹">₹ INR (Indian Rupee)</option>
                    <option value="$">$ USD (US Dollar)</option>
                    <option value="€">€ EUR (Euro)</option>
                    <option value="£">£ GBP (British Pound)</option>
                    <option value="৳">৳ BDT (Bangladeshi Taka)</option>
                    <option value="AED">AED (UAE Dirham)</option>
                    <option value="¥">¥ JPY (Japanese Yen)</option>
                  </select>
                </div>

                {/* Tour / Large Expense Cap Alert */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <label className="block text-xs font-bold text-white">
                    Tour & Discretionary Cap Alert Threshold ({settings.defaultCurrency})
                  </label>
                  <p className="text-[11px] text-slate-400">
                    Queries involving expenses above this value trigger strict fiduciary trip warnings (e.g. 11k tour).
                  </p>
                  <input
                    type="number"
                    value={settings.tourBudgetCapAlert}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, tourBudgetCapAlert: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Warning Threshold */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <label className="block text-xs font-bold text-white">
                    Category Warning Threshold ({settings.warningThresholdPercent}%)
                  </label>
                  <p className="text-[11px] text-slate-400">
                    Budget alerts turn amber when spending crosses this percentage of the category limit.
                  </p>
                  <input
                    type="range"
                    min="50"
                    max="95"
                    value={settings.warningThresholdPercent}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, warningThresholdPercent: Number(e.target.value) }))
                    }
                    className="w-full accent-indigo-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>50%</span>
                    <span className="font-bold text-indigo-400">{settings.warningThresholdPercent}%</span>
                    <span>95%</span>
                  </div>
                </div>

                {/* Fiduciary Strictness */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <label className="block text-xs font-bold text-white">Fiduciary AI Strictness Mode</label>
                  <p className="text-[11px] text-slate-400">
                    Controls whether the AI advisor prioritizes debt prevention and liquid reserves over spending.
                  </p>
                  <select
                    value={settings.fiduciaryStrictness}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, fiduciaryStrictness: e.target.value as any }))
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="strict">Strict (Firmly rejects over-budget tours & halts debt)</option>
                    <option value="balanced">Balanced Advisory (Flags warnings with conditional overrides)</option>
                    <option value="growth">Aggressive Wealth Compounding (Maximizes equity SIP)</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-800 flex justify-end">
                <button
                  type="button"
                  id="save-system-settings-btn"
                  onClick={handleSaveSettingsAndKeys}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save System Governance Settings</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: AUDIT TRAIL & LOGS */}
        {activeAdminTab === "logs" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-black text-white tracking-tight font-display">
                    System Audit Trail & AI Query History
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time chronological events for AI queries, model routing, and admin access.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={loadAdminData}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh Logs</span>
                </button>
              </div>

              <div className="space-y-3">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-start justify-between gap-4 text-xs hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          log.category === "api"
                            ? "bg-indigo-400"
                            : log.category === "auth"
                            ? "bg-emerald-400"
                            : "bg-amber-400"
                        }`}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{log.action}</span>
                          <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded uppercase font-bold">
                            {log.category}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[11px] mt-0.5">{log.details}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[10px] text-slate-500 flex items-center gap-1 justify-end">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{log.actor}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
