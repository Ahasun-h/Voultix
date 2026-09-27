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
  Menu,
  X,
  Coins,
  WifiOff,
  Database,
  Repeat,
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
  availableBalance: number;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onResetData?: () => void;
  isMobileMenuOpen?: boolean;
  onToggleMobileMenu?: () => void;
  isOnline?: boolean;
  isSimulatedOffline?: boolean;
  isReadOnlyMode?: boolean;
  onOpenOfflineModal?: () => void;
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
  availableBalance,
  activeTab,
  setActiveTab,
  onResetData,
  isMobileMenuOpen,
  onToggleMobileMenu,
  isOnline = true,
  isSimulatedOffline = false,
  isReadOnlyMode = false,
  onOpenOfflineModal,
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState<boolean>(false);
  const [showMoreMenu, setShowMoreMenu] = useState<boolean>(false);
  const [localMobileMenuOpen, setLocalMobileMenuOpen] = useState<boolean>(false);

  const isMobileMenuOpenState = isMobileMenuOpen !== undefined ? isMobileMenuOpen : localMobileMenuOpen;
  const handleToggleMobileMenu = () => {
    if (onToggleMobileMenu) {
      onToggleMobileMenu();
    } else {
      setLocalMobileMenuOpen(!localMobileMenuOpen);
    }
  };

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
    { id: "recurring", label: "Recurring Rules", icon: Repeat, desc: "Automated monthly & weekly rules" },
    { id: "income", label: "Income Hub", icon: TrendingUp, desc: "Salary & recurring inflows" },
    { id: "loans", label: "Loans & Money Lent", icon: HandCoins, desc: "Borrowing, EMI & money lent" },
    { id: "analytics", label: "Analytics & Trends", icon: PieChart, desc: "Visual breakdowns & cash flow" },
    { id: "ai_guide", label: "AI Spending Guide", icon: Compass, desc: "Smart saving & advice" },
    { id: "investment", label: "Investment Advisor", icon: Sparkles, desc: "Portfolio & growth" },
  ];

  const isSecondaryActive = secondaryTabs.some((t) => t.id === activeTab);
  const activeSecondaryTab = secondaryTabs.find((t) => t.id === activeTab);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Main Header Bar */}
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-3 lg:gap-4">
          {/* Left: Brand Logo & Title */}
          <div
            onClick={onNavigateToLanding}
            className={`flex items-center gap-2 sm:gap-2.5 shrink-0 ${
              onNavigateToLanding ? "cursor-pointer group" : ""
            }`}
            title={onNavigateToLanding ? "Back to Voultix Home" : undefined}
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="font-extrabold text-base sm:text-lg lg:text-xl text-slate-900 tracking-tight font-display whitespace-nowrap">
                  Voultix <span className="text-emerald-600 font-black">AI</span>
                </span>
                <span className="px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-emerald-100/80 text-emerald-800 rounded-full border border-emerald-200/60 hidden lg:inline-block whitespace-nowrap">
                  Smart Daily Finance
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden 2xl:block truncate max-w-xs">
                Daily Expenses • Incomes • Budgets & AI Receipts
              </p>
            </div>
          </div>

          {/* Center: Quick Net Worth & Asset Summary Executive Card Badge (Tablet, Laptop & Desktop) */}
          <div className="hidden md:flex items-center gap-1.5 lg:gap-2.5 bg-slate-900 text-white border border-slate-800/90 px-2.5 py-1 lg:px-3.5 lg:py-1.5 rounded-xl sm:rounded-2xl shadow-xs text-xs shrink-0">
            <div className="flex items-center gap-1.5 lg:gap-2 pr-1.5 lg:pr-2.5 border-r border-slate-800">
              <span className="text-[9px] lg:text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                Available
              </span>
              <span
                className={`font-extrabold text-xs lg:text-sm font-display tracking-tight whitespace-nowrap ${
                  availableBalance < 0 ? "text-rose-400" : "text-emerald-400"
                }`}
              >
                {isVaultUnlocked ? formatCurrency(availableBalance, currency) : "••••••••"}
              </span>
            </div>

            <div className="hidden xl:flex items-center gap-1.5 whitespace-nowrap">
              <button
                type="button"
                id="navbar-accounts-pill-btn"
                onClick={() => setActiveTab("accounts")}
                className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-800/90 hover:bg-slate-700/90 text-slate-300 hover:text-white border border-slate-700/60 transition-all text-[11px] font-semibold cursor-pointer active:scale-95"
                title="View Cards & Accounts"
              >
                <CreditCard className="w-3 h-3 text-indigo-400 shrink-0" />
                <span>
                  <strong className="text-white font-bold">{cardCount}</strong> cards
                </span>
                <span className="text-slate-600">•</span>
                <Building2 className="w-3 h-3 text-teal-400 shrink-0" />
                <span>
                  <strong className="text-white font-bold">{accountCount}</strong> accounts
                </span>
              </button>
            </div>
          </div>

          {/* Right Action Tools Cluster */}
          <div className="flex items-center gap-1 sm:gap-1.5 lg:gap-2 shrink-0">
            {/* Currency Selector Pill */}
            {onOpenCurrencyModal && (
              <button
                type="button"
                id="currency-pill-btn"
                onClick={onOpenCurrencyModal}
                className="flex items-center gap-1 text-xs font-bold bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200 text-slate-800 rounded-xl px-2 py-1.5 sm:px-2.5 transition-all active:scale-95 cursor-pointer shrink-0 min-h-[36px]"
                title="Change Active Currency"
              >
                <span className="text-emerald-700 font-extrabold font-display">{currency}</span>
                <span className="hidden xl:inline font-semibold">Currency</span>
              </button>
            )}

            {/* AI Financial Guide Trigger (Desktop xl only to avoid header crowding on Tab/Laptop) */}
            {onOpenAiAdvisor && (
              <button
                type="button"
                id="ai-guide-navbar-btn"
                onClick={onOpenAiAdvisor}
                className="hidden xl:flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border border-indigo-200/80 transition-all active:scale-95 shadow-2xs cursor-pointer shrink-0 min-h-[36px]"
                title="Open AI Expense & Investment Advisor"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>AI Guide</span>
              </button>
            )}

            {/* Vault Biometric Privacy Toggle Button */}
            <button
              type="button"
              id="vault-lock-toggle-btn"
              onClick={onToggleVaultLock}
              className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 border cursor-pointer min-h-[36px] shrink-0 ${
                isVaultUnlocked
                  ? "bg-emerald-50/90 hover:bg-emerald-100 text-emerald-800 border-emerald-200"
                  : "bg-slate-900 hover:bg-slate-800 text-white border-slate-800"
              }`}
              title={
                isVaultUnlocked
                  ? "Balances visible. Click to hide sensitive amounts."
                  : "Balances hidden. Verify to show them again."
              }
            >
              {isVaultUnlocked ? (
                <>
                  <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden xl:inline">Unlocked</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden xl:inline">Locked</span>
                </>
              )}
            </button>

            {/* Offline & IndexedDB Storage Status Pill */}
            {onOpenOfflineModal && (
              <button
                type="button"
                id="navbar-offline-status-btn"
                onClick={onOpenOfflineModal}
                className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 border cursor-pointer min-h-[36px] shrink-0 ${
                  isReadOnlyMode
                    ? "bg-amber-100/90 hover:bg-amber-200/90 text-amber-800 border-amber-300"
                    : "bg-slate-100/90 hover:bg-slate-200/80 text-slate-700 border-slate-200"
                }`}
                title={
                  isReadOnlyMode
                    ? "Read-Only Offline Mode active. Local data powered by IndexedDB. Click for details."
                    : "IndexedDB Local Cache Active & Synced. Click for details."
                }
              >
                {isReadOnlyMode ? (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-amber-600 animate-pulse shrink-0" />
                    <span className="hidden sm:inline font-bold">Offline</span>
                    <span className="text-[10px] hidden md:inline px-1 py-0.2 rounded bg-amber-200/70 text-amber-900">
                      Read-Only
                    </span>
                  </>
                ) : (
                  <>
                    <Database className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="hidden xl:inline">IndexedDB</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 hidden sm:inline-block"></span>
                  </>
                )}
              </button>
            )}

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
              className="relative p-1.5 sm:p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center shrink-0"
              title={`${unreadAlertsCount > 0 ? `${unreadAlertsCount} Unread Alerts • ` : ""}Push Notification Center (PC & Mobile)`}
            >
              <BellRing className="w-4 h-4 text-slate-700" />
              {unreadAlertsCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
              )}
            </button>

            {/* User Profile & Consolidated Settings Dropdown */}
            <div className="relative shrink-0">
              {isLoggedIn ? (
                <div>
                  <button
                    type="button"
                    id="user-profile-menu-btn"
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    className="flex items-center gap-1.5 sm:gap-2 p-1 pl-1.5 pr-2 sm:pr-2.5 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/80 rounded-2xl transition-all min-h-[36px]"
                  >
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
                      {userProfile.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-left hidden lg:block">
                      <div className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[85px] lg:max-w-[100px]">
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
                          <span>Notification Settings</span>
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
                          <span>Home Page</span>
                        </button>
                      )}

                      {/* Account Management & Sign Out */}
                      <div className="border-t border-slate-100 mt-1 pt-1">
                        {onOpenOfflineModal && (
                          <button
                            type="button"
                            id="navbar-dropdown-offline-btn"
                            onClick={() => {
                              setShowUserDropdown(false);
                              onOpenOfflineModal();
                            }}
                            className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                          >
                            <Database className="w-4 h-4 text-emerald-600 shrink-0" />
                            <div className="flex items-center justify-between w-full">
                              <span>IndexedDB Storage</span>
                              {isReadOnlyMode ? (
                                <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                  Offline
                                </span>
                              ) : (
                                <span className="text-[10px] text-emerald-600 font-medium">Ready</span>
                              )}
                            </div>
                          </button>
                        )}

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
                            <span>Switch Account</span>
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
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  {onNavigateToAdmin && (
                    <button
                      type="button"
                      id="navbar-admin-guest-btn"
                      onClick={onNavigateToAdmin}
                      className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-indigo-600 bg-slate-100/80 hover:bg-indigo-50 border border-slate-200/80 transition-all shrink-0"
                      title="Open Admin Dashboard (/admin)"
                    >
                      <Shield className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Admin</span>
                    </button>
                  )}
                  <button
                    type="button"
                    id="open-auth-modal-btn"
                    onClick={onOpenAuthModal}
                    className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 whitespace-nowrap cursor-pointer shrink-0 min-h-[36px]"
                  >
                    <LogIn className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">Login / Register</span>
                    <span className="sm:hidden">Login</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Hamburger Navigation Menu Toggle */}
            <button
              type="button"
              id="navbar-mobile-menu-toggle"
              onClick={handleToggleMobileMenu}
              className="md:hidden p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 active:scale-95 rounded-xl transition-all min-h-[36px] min-w-[36px] flex items-center justify-center shrink-0 border border-slate-200/70 cursor-pointer"
              aria-label={isMobileMenuOpenState ? "Close navigation menu" : "Open navigation menu"}
              title="Navigation Menu"
            >
              {isMobileMenuOpenState ? (
                <X className="w-4 h-4 text-slate-800" />
              ) : (
                <Menu className="w-4 h-4 text-slate-800" />
              )}
            </button>
          </div>
        </div>

        {/* Streamlined Segmented Navigation Tabs (Tablet, Laptop & Desktop) */}
        <nav className="hidden md:flex items-center justify-between border-t border-slate-100/90 py-1.5 lg:py-2 w-full gap-2">
          {/* Primary 5 Everyday Tabs */}
          <div className="flex items-center gap-1 lg:gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0">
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
                  className={`flex items-center gap-1.5 lg:gap-2 px-2.5 lg:px-3.5 py-1.5 lg:py-2 text-[11px] lg:text-xs font-semibold rounded-xl whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 ${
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
          <div className="relative shrink-0 ml-1.5 lg:ml-2">
            <button
              type="button"
              id="nav-tab-more-tools-btn"
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className={`flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 lg:py-2 text-[11px] lg:text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer border shrink-0 ${
                isSecondaryActive
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300 font-bold"
                  : "bg-slate-50/80 hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden lg:inline">
                {isSecondaryActive && activeSecondaryTab ? activeSecondaryTab.label : "More Tools"}
              </span>
              <span className="lg:hidden">
                {isSecondaryActive && activeSecondaryTab
                  ? activeSecondaryTab.id === "loans"
                    ? "Loans"
                    : activeSecondaryTab.id === "ai_guide"
                    ? "AI Guide"
                    : activeSecondaryTab.id === "income"
                    ? "Income"
                    : activeSecondaryTab.id === "analytics"
                    ? "Analytics"
                    : "Invest"
                  : "More"}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  showMoreMenu ? "rotate-180 text-emerald-600" : "text-slate-400"
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {showMoreMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in zoom-in-95 max-h-[75vh] overflow-y-auto">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  More tools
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
                      className={`w-full text-left px-3.5 py-2.5 flex items-start gap-3 transition-colors cursor-pointer ${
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
