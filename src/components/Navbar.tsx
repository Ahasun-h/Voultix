import React, { useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Shield,
  Fingerprint,
  Bell,
  BellRing,
  CreditCard,
  Building2,
  Lock,
  Unlock,
  Sparkles,
  Crown,
  LogIn,
  LogOut,
  User as UserIcon,
  ChevronDown,
  Home,
} from "lucide-react";
import { UserProfile, BudgetAlert } from "../types";
import { formatCurrency } from "../utils/finance";

interface NavbarProps {
  userProfile: UserProfile;
  isVaultUnlocked: boolean;
  onToggleVaultLock: () => void;
  currency: string;
  onChangeCurrency: (c: string) => void;
  onOpenCurrencyModal?: () => void;
  onOpenAiAdvisor?: () => void;
  onNavigateToAdmin?: () => void;
  onNavigateToLanding?: () => void;
  onOpenSubscriptionModal?: () => void;
  onOpenPushNotifications?: () => void;
  onOpenAuthModal?: () => void;
  onSignOut?: () => void;
  currentUser?: any;
  firebaseConnected?: boolean;
  alerts: BudgetAlert[];
  onOpenAlerts: () => void;
  cardCount: number;
  accountCount: number;
  totalLiquidNetWorth: number;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  userProfile,
  isVaultUnlocked,
  onToggleVaultLock,
  currency,
  onChangeCurrency,
  onOpenCurrencyModal,
  onOpenAiAdvisor,
  onNavigateToAdmin,
  onNavigateToLanding,
  onOpenSubscriptionModal,
  onOpenPushNotifications,
  onOpenAuthModal,
  onSignOut,
  currentUser,
  firebaseConnected = true,
  alerts,
  onOpenAlerts,
  cardCount,
  accountCount,
  totalLiquidNetWorth,
  activeTab,
  setActiveTab,
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState<boolean>(false);
  const unreadAlertsCount = alerts.filter((a) => !a.read).length;
  const isPro = userProfile.subscriptionTier === "pro";
  const isLoggedIn = !!currentUser && !currentUser.isAnonymous;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Brand */}
          <div
            onClick={onNavigateToLanding}
            className={`flex items-center gap-3 ${
              onNavigateToLanding ? "cursor-pointer hover:opacity-90 transition-opacity" : ""
            }`}
            title={onNavigateToLanding ? "Back to FinVault Landing Page" : undefined}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight font-display">
                  FinVault <span className="text-emerald-600">AI</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 rounded-full">
                  OCR Assistant
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Smart Budgeting • Receipt OCR • Financial Health Ratios
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar: Cards & Accounts count + Vault Balance */}
          <div className="hidden lg:flex items-center gap-4 bg-slate-50 border border-slate-200/80 px-4 py-1.5 rounded-xl text-xs">
            <div className="flex items-center gap-2 pr-3 border-r border-slate-200">
              <span className="text-slate-500 font-medium">Net Liquidity:</span>
              <span className="font-bold text-slate-900 text-sm">
                {isVaultUnlocked ? formatCurrency(totalLiquidNetWorth, currency) : "••••••••"}
              </span>
            </div>

            <button
              onClick={() => setActiveTab("accounts")}
              className="flex items-center gap-1.5 text-slate-600 hover:text-emerald-700 font-medium transition-colors"
            >
              <CreditCard className="w-3.5 h-3.5 text-indigo-500" />
              <span>
                <strong className="text-slate-900">{cardCount}</strong> Cards
              </span>
            </button>

            <span className="text-slate-300">•</span>

            <button
              onClick={() => setActiveTab("accounts")}
              className="flex items-center gap-1.5 text-slate-600 hover:text-emerald-700 font-medium transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 text-teal-600" />
              <span>
                <strong className="text-slate-900">{accountCount}</strong> Accounts
              </span>
            </button>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Firebase Cloud Sync Status */}
            <div
              className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
              title="Cloud Database Synced via Firebase Firestore"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Firebase Synced</span>
            </div>

            {/* Currency Selector Pill */}
            {onOpenCurrencyModal ? (
              <button
                type="button"
                id="currency-pill-btn"
                onClick={onOpenCurrencyModal}
                className="flex items-center gap-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 rounded-xl px-2.5 py-1.5 transition-colors shadow-2xs"
                title="Change Currency"
              >
                <span className="text-emerald-700 font-extrabold font-display">{currency}</span>
                <span className="hidden sm:inline">Currency</span>
              </button>
            ) : (
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => onChangeCurrency(e.target.value)}
                className="text-xs font-semibold bg-slate-100 border border-slate-200 text-slate-700 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="₹">₹ INR (Rupee)</option>
                <option value="$">$ USD (Dollar)</option>
                <option value="€">€ EUR (Euro)</option>
                <option value="£">£ GBP (Pound)</option>
                <option value="৳">৳ BDT (Taka)</option>
                <option value="AED">AED (Dirham)</option>
              </select>
            )}

            {/* AI Financial Guide Trigger */}
            {onOpenAiAdvisor && (
              <button
                type="button"
                id="ai-guide-navbar-btn"
                onClick={onOpenAiAdvisor}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors shadow-2xs"
                title="Open AI Expense & Investment Advisor"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                <span className="hidden md:inline">AI Guide</span>
              </button>
            )}

            {/* Pro / Subscription Tier Trigger */}
            {onOpenSubscriptionModal && (
              <button
                type="button"
                id="subscription-tier-navbar-btn"
                onClick={onOpenSubscriptionModal}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs ${
                  isPro
                    ? "bg-amber-400 text-slate-950 font-black hover:bg-amber-300"
                    : "bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300"
                }`}
                title={isPro ? "Pro Member (Ad-Free & High Token AI)" : "Upgrade to Pro for Ad-Free & High Token AI"}
              >
                <Crown className={`w-3.5 h-3.5 ${isPro ? "text-slate-950" : "text-amber-600"}`} />
                <span className="hidden sm:inline">{isPro ? "Pro VIP" : "Go Ad-Free"}</span>
              </button>
            )}

            {/* Enterprise Admin Dashboard Link (Route: /admin) */}
            {onNavigateToAdmin && (
              <button
                type="button"
                id="admin-portal-navbar-btn"
                onClick={onNavigateToAdmin}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 transition-colors shadow-2xs"
                title="Open Enterprise Admin Dashboard (URL: /admin)"
              >
                <Shield className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden sm:inline">Admin</span>
                <span className="text-[10px] text-slate-400 font-normal">/admin</span>
              </button>
            )}

            {/* Web App Push Notifications Trigger (PC & Mobile) */}
            {onOpenPushNotifications && (
              <button
                type="button"
                id="push-notifications-navbar-btn"
                onClick={onOpenPushNotifications}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 transition-all shadow-2xs"
                title="Manage Web Push Notifications for PC and Mobile"
              >
                <BellRing className="w-3.5 h-3.5 text-emerald-600 animate-bounce" />
                <span className="hidden md:inline">Push Alerts</span>
              </button>
            )}

            {/* Real-time Budget Alerts Bell */}
            <button
              id="budget-alerts-bell-btn"
              onClick={onOpenAlerts}
              className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
              title="Budget & Overspending Alerts"
            >
              <Bell className="w-5 h-5" />
              {unreadAlertsCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadAlertsCount}
                </span>
              )}
            </button>

            {/* Biometric Vault Lock Toggle Button */}
            <button
              id="toggle-vault-lock-btn"
              onClick={onToggleVaultLock}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                isVaultUnlocked
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                  : "bg-slate-900 text-white border-slate-800 hover:bg-slate-800"
              }`}
            >
              {isVaultUnlocked ? (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="hidden sm:inline">Vault Unlocked</span>
                  <span title="Click to Lock" className="inline-flex items-center">
                    <Lock className="w-3 h-3 text-slate-400 ml-1 hover:text-rose-600" />
                  </span>
                </>
              ) : (
                <>
                  <Fingerprint className="w-4 h-4 text-emerald-400" />
                  <span>Biometric Unlock</span>
                </>
              )}
            </button>

            {/* User Login / Account Dropdown */}
            <div className="relative pl-2 border-l border-slate-200">
              {isLoggedIn ? (
                <div className="relative">
                  <button
                    type="button"
                    id="user-account-menu-btn"
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    className="flex items-center gap-2 p-1 pr-2 rounded-full border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 transition-all shadow-2xs"
                  >
                    <img
                      src={userProfile.avatarUrl}
                      alt={userProfile.name}
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div className="text-left hidden lg:block max-w-[100px] truncate">
                      <div className="text-[11px] font-bold text-slate-900 truncate">
                        {userProfile.name}
                      </div>
                      <div className="text-[9px] text-emerald-600 font-semibold uppercase tracking-wider">
                        {userProfile.authProvider || "Online"}
                      </div>
                    </div>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </button>

                  {/* Dropdown Menu */}
                  {showUserDropdown && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {userProfile.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {userProfile.email}
                        </div>
                        <span className="inline-block mt-1 px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-[9px] font-bold rounded-md border border-emerald-200 uppercase">
                          {userProfile.authProvider ? `${userProfile.authProvider} Authenticated` : "Logged In"}
                        </span>
                      </div>

                      {onNavigateToLanding && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowUserDropdown(false);
                            onNavigateToLanding();
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <Home className="w-3.5 h-3.5 text-slate-600" />
                          <span>Home & Marketing Site</span>
                        </button>
                      )}

                      {onOpenPushNotifications && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowUserDropdown(false);
                            onOpenPushNotifications();
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <BellRing className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Push Notification Settings</span>
                        </button>
                      )}

                      {onOpenAuthModal && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowUserDropdown(false);
                            onOpenAuthModal();
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <UserIcon className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Switch / Link Account</span>
                        </button>
                      )}

                      {onSignOut && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowUserDropdown(false);
                            onSignOut();
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t border-slate-100"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  id="open-auth-modal-btn"
                  onClick={onOpenAuthModal}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login / Register</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 border-t border-slate-100 py-1 overflow-x-auto no-scrollbar">
          {[
            { id: "overview", label: "Dashboard & Health" },
            { id: "ocr_scanner", label: "📸 Receipt OCR Scanner" },
            { id: "budget_planner", label: "Monthly Budget & Alerts" },
            { id: "daily_expenses", label: "Daily Expenses Log" },
            { id: "analytics", label: "Visual Analytics" },
            { id: "accounts", label: "Cards & Accounts" },
            { id: "investment", label: "AI Investment Advisor" },
          ].map((tab) => (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};
