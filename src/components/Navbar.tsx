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
  RotateCcw,
  User as UserIcon,
  ChevronDown,
  Home,
  LayoutDashboard,
  Camera,
  Wallet,
  Receipt,
  PieChart,
  Landmark,
  TrendingUp,
  CloudCheck,
  Globe,
  Settings,
  HandCoins,
  Compass,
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
  onResetData?: () => void;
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
  onResetData,
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState<boolean>(false);
  const [showMoreMenu, setShowMoreMenu] = useState<boolean>(false);
  const unreadAlertsCount = alerts.filter((a) => !a.read).length;
  const isPro = userProfile.subscriptionTier === "pro";
  const isLoggedIn = !!currentUser && !currentUser.isAnonymous;

  const primaryTabs = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "daily_expenses", label: "Daily Activity", icon: Receipt },
    { id: "budget_planner", label: "Budget Planner", icon: Wallet },
    { id: "accounts", label: "Accounts & Cards", icon: Landmark },
    { id: "ocr_scanner", label: "Scan Receipt", icon: Camera },
  ];

  const secondaryTabs = [
    { id: "income", label: "Income Hub", icon: TrendingUp, desc: "Salary & recurring inflows" },
    { id: "loans", label: "Loans & Debts", icon: HandCoins, desc: "Borrowing, EMI & money lent" },
    { id: "analytics", label: "Analytics & Trends", icon: PieChart, desc: "Visual breakdowns & cash flow" },
    { id: "ai_guide", label: "AI Spending Guide", icon: Compass, desc: "Smart saving & advice" },
    { id: "investment", label: "Investment Advisor", icon: Sparkles, desc: "Portfolio & growth" },
  ];

  const isSecondaryActive = secondaryTabs.some((t) => t.id === activeTab);
  const activeSecondaryTab = secondaryTabs.find((t) => t.id === activeTab);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Header Bar */}
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-6">
          {/* Left: Brand Logo & Title */}
          <div
            onClick={onNavigateToLanding}
            className={`flex items-center gap-3 shrink-0 ${
              onNavigateToLanding ? "cursor-pointer group" : ""
            }`}
            title={onNavigateToLanding ? "Back to Voultix Home" : undefined}
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl text-slate-900 tracking-tight font-display">
                  Voultix <span className="text-emerald-600 font-black">AI</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100/80 text-emerald-800 rounded-full border border-emerald-200/60 hidden sm:inline-block">
                  Smart Daily Finance
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden md:block">
                Daily Expenses • Incomes • Budgets & AI Receipts
              </p>
            </div>
          </div>

          {/* Center: Quick Net Worth & Asset Summary Executive Card Badge */}
          <div className="hidden lg:flex items-center gap-2.5 bg-slate-900 text-white border border-slate-800/90 px-3.5 py-1.5 rounded-2xl shadow-xs text-xs">
            <div className="flex items-center gap-2 pr-2.5 border-r border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                Available Balance
              </span>
              <span className="font-extrabold text-emerald-400 text-sm font-display tracking-tight whitespace-nowrap">
                {isVaultUnlocked ? formatCurrency(totalLiquidNetWorth, currency) : "••••••••"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <button
                type="button"
                id="navbar-cards-pill-btn"
                onClick={() => setActiveTab("accounts")}
                className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 text-slate-300 hover:text-white border border-slate-700/60 transition-all text-[11px] font-semibold cursor-pointer active:scale-95"
                title="View Linked Payment Cards"
              >
                <CreditCard className="w-3 h-3 text-indigo-400 shrink-0" />
                <span>
                  <strong className="text-white font-bold">{cardCount}</strong> Cards
                </span>
              </button>

              <button
                type="button"
                id="navbar-accounts-pill-btn"
                onClick={() => setActiveTab("accounts")}
                className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 text-slate-300 hover:text-white border border-slate-700/60 transition-all text-[11px] font-semibold cursor-pointer active:scale-95"
                title="View Linked Bank Accounts"
              >
                <Building2 className="w-3 h-3 text-teal-400 shrink-0" />
                <span>
                  <strong className="text-white font-bold">{accountCount}</strong> Accounts
                </span>
              </button>
            </div>
          </div>

          {/* Right Action Tools Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Currency Selector Pill */}
            {onOpenCurrencyModal && (
              <button
                type="button"
                id="currency-pill-btn"
                onClick={onOpenCurrencyModal}
                className="flex items-center gap-1 text-xs font-bold bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200 text-slate-800 rounded-xl px-2 py-1.5 sm:px-2.5 transition-all active:scale-95 cursor-pointer shrink-0"
                title="Change Active Currency"
              >
                <span className="text-emerald-700 font-extrabold font-display">{currency}</span>
                <span className="hidden sm:inline font-semibold">Currency</span>
              </button>
            )}

            {/* AI Financial Guide Trigger (Desktop & Tablet) */}
            {onOpenAiAdvisor && (
              <button
                type="button"
                id="ai-guide-navbar-btn"
                onClick={onOpenAiAdvisor}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border border-indigo-200/80 transition-all active:scale-95 shadow-2xs cursor-pointer shrink-0"
                title="Open AI Expense & Investment Advisor"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                <span>AI Guide</span>
              </button>
            )}

            {/* Vault Biometric Privacy Toggle Button */}
            <button
              type="button"
              id="vault-lock-toggle-btn"
              onClick={onToggleVaultLock}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 border cursor-pointer ${
                isVaultUnlocked
                  ? "bg-emerald-50/90 hover:bg-emerald-100 text-emerald-800 border-emerald-200"
                  : "bg-slate-900 hover:bg-slate-800 text-white border-slate-800"
              }`}
              title={
                isVaultUnlocked
                  ? "Vault is Unlocked. Click to activate Biometric Privacy Shield."
                  : "Vault is Locked. Click to verify biometric credentials and reveal sensitive financial data."
              }
            >
              {isVaultUnlocked ? (
                <>
                  <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden md:inline">Unlocked</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">Locked</span>
                </>
              )}
            </button>

            {/* Real-time Push Notification Alerts Bell */}
            <button
              type="button"
              id="realtime-alerts-bell-btn"
              onClick={() => {
                if (onOpenPushNotifications) {
                  onOpenPushNotifications();
                } else {
                  onOpenAlerts();
                }
              }}
              className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              title={`${unreadAlertsCount > 0 ? `${unreadAlertsCount} Unread Alerts • ` : ""}Push Notification Center (PC & Mobile)`}
            >
              <BellRing className="w-4 h-4 text-slate-700" />
              {unreadAlertsCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
              )}
            </button>

            {/* User Profile & Consolidated Settings Dropdown */}
            <div className="relative">
              {isLoggedIn ? (
                <div>
                  <button
                    type="button"
                    id="user-profile-menu-btn"
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    className="flex items-center gap-2 p-1 pl-1.5 pr-2.5 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/80 rounded-2xl transition-all"
                  >
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                      {userProfile.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-left hidden md:block">
                      <div className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[90px]">
                        {userProfile.name.split(" ")[0]}
                      </div>
                      <div className="text-[10px] text-emerald-600 font-semibold leading-tight">
                        {isPro ? "Pro VIP" : "Free Tier"}
                      </div>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {/* Enriched User Dropdown Menu */}
                  {showUserDropdown && (
                    <div className="absolute right-0 mt-2 w-64 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in zoom-in-95">
                      {/* User Info Header */}
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {userProfile.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {userProfile.email}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <span
                            className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded-md tracking-wider ${
                              isPro
                                ? "bg-amber-100 text-amber-900 border border-amber-300"
                                : "bg-slate-100 text-slate-700 border border-slate-200"
                            }`}
                          >
                            {isPro ? "Pro Member" : "Free Tier"}
                          </span>
                          <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            {firebaseConnected ? "Cloud Synced" : "Local Mode"}
                          </span>
                        </div>
                      </div>

                      {/* Pro Upgrade Option */}
                      {onOpenSubscriptionModal && !isPro && (
                        <div className="p-2 border-b border-slate-100">
                          <button
                            type="button"
                            onClick={() => {
                              setShowUserDropdown(false);
                              onOpenSubscriptionModal();
                            }}
                            className="w-full text-left p-2.5 bg-gradient-to-r from-amber-500/10 to-amber-600/15 hover:from-amber-500/20 hover:to-amber-600/25 border border-amber-400/40 rounded-xl flex items-center justify-between transition-all"
                          >
                            <div className="flex items-center gap-2">
                              <Crown className="w-4 h-4 text-amber-600 shrink-0" />
                              <div>
                                <div className="text-xs font-bold text-amber-950">Upgrade to Pro</div>
                                <div className="text-[10px] text-amber-700">Ad-Free + 2k AI Tokens</div>
                              </div>
                            </div>
                            <span className="text-[11px] font-bold text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-lg">
                              Pro
                            </span>
                          </button>
                        </div>
                      )}

                      {/* Admin Portal Link */}
                      {onNavigateToAdmin && (
                        <button
                          type="button"
                          id="admin-portal-dropdown-btn"
                          onClick={() => {
                            setShowUserDropdown(false);
                            onNavigateToAdmin();
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center justify-between transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <Shield className="w-4 h-4 text-indigo-600" />
                            <span className="font-semibold">Admin Portal</span>
                          </div>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
                            /admin
                          </span>
                        </button>
                      )}

                      {/* Push Notification Manager */}
                      {onOpenPushNotifications && (
                        <button
                          type="button"
                          id="push-alerts-dropdown-btn"
                          onClick={() => {
                            setShowUserDropdown(false);
                            onOpenPushNotifications();
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                        >
                          <BellRing className="w-4 h-4 text-emerald-600" />
                          <span>Push Notification Alerts</span>
                        </button>
                      )}

                      {/* Home / Marketing Site */}
                      {onNavigateToLanding && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowUserDropdown(false);
                            onNavigateToLanding();
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                        >
                          <Home className="w-4 h-4 text-slate-500" />
                          <span>Home & Landing Site</span>
                        </button>
                      )}

                      {/* Account Management & Sign Out */}
                      <div className="border-t border-slate-100 mt-1 pt-1">
                        {onOpenAuthModal && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowUserDropdown(false);
                              onOpenAuthModal();
                            }}
                            className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors"
                          >
                            <UserIcon className="w-4 h-4 text-slate-500" />
                            <span>Switch / Link Account</span>
                          </button>
                        )}

                        {onResetData && (
                          <button
                            type="button"
                            id="navbar-reset-data-btn"
                            onClick={() => {
                              setShowUserDropdown(false);
                              onResetData();
                            }}
                            className="w-full text-left px-4 py-2 text-xs text-amber-600 hover:bg-amber-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span className="font-semibold">Reset / Clear All Data</span>
                          </button>
                        )}

                        {onSignOut && (
                          <button
                            type="button"
                            onClick={() => {
                              setShowUserDropdown(false);
                              onSignOut();
                            }}
                            className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            <span className="font-semibold">Sign Out</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  {onNavigateToAdmin && (
                    <button
                      type="button"
                      id="navbar-admin-guest-btn"
                      onClick={onNavigateToAdmin}
                      className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-indigo-600 bg-slate-100/80 hover:bg-indigo-50 border border-slate-200/80 transition-all"
                      title="Open Enterprise Administration Dashboard (/admin)"
                    >
                      <Shield className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Admin</span>
                    </button>
                  )}
                  <button
                    type="button"
                    id="open-auth-modal-btn"
                    onClick={onOpenAuthModal}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 whitespace-nowrap cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">Login / Register</span>
                    <span className="sm:hidden">Login</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Streamlined Segmented Navigation Tabs (Tablet & Desktop) */}
        <nav className="hidden md:flex items-center justify-between border-t border-slate-100/90 py-2">
          {/* Primary 5 Everyday Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
            {primaryTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setShowMoreMenu(false);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-xs font-bold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/90 font-medium"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-slate-500"}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* More Tools Overflow Dropdown */}
          <div className="relative shrink-0 ml-2">
            <button
              type="button"
              id="nav-tab-more-tools-btn"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer border ${
                isSecondaryActive
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300 font-bold"
                  : "bg-slate-50/80 hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isSecondaryActive && activeSecondaryTab ? activeSecondaryTab.label : "More Tools"}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  showMoreMenu ? "rotate-180 text-emerald-600" : "text-slate-400"
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {showMoreMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  Additional Financial Tools
                </div>
                {secondaryTabs.map((tool) => {
                  const Icon = tool.icon;
                  const isCurrent = activeTab === tool.id;
                  return (
                    <button
                      key={tool.id}
                      id={`more-tool-${tool.id}`}
                      onClick={() => {
                        setActiveTab(tool.id);
                        setShowMoreMenu(false);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 flex items-start gap-3 transition-colors ${
                        isCurrent ? "bg-emerald-50 text-emerald-900" : "hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          isCurrent
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-bold leading-tight">{tool.label}</div>
                        <div className="text-[10px] text-slate-400 truncate">{tool.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};
