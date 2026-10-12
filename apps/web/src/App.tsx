import React, { useState, useMemo, useEffect } from "react";
import {
  EMPTY_USER_PROFILE,
  DEFAULT_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
  INITIAL_RECURRING_RULES,
} from "./data/initialData";
import {
  UserProfile,
  BudgetItem,
  ExpenseRecord,
  PaymentCard,
  BankAccount,
  BudgetAlert,
  BudgetCategory,
  FinancialHealthMetrics,
  MonthEndSweepRecord,
  TransactionType,
  IncomeRecord,
  BankLoan,
  MoneyLentRecord,
  RecurringTransactionRule,
  RecurringExecutionRecord,
  IncomeCategory,
} from "./types";
import {
  calculateFinancialHealth,
  formatCurrency,
  generateDynamicBudgetFromSalary,
  convertCurrency,
} from "./utils/finance";
import {
  processDueRecurringRules,
  formatDate,
} from "./utils/recurring";
import { Navbar } from "./components/Navbar";
import { BiometricAuthModal } from "./components/BiometricAuthModal";
import { RealTimeAlertsBanner } from "./components/RealTimeAlertsBanner";
import { FinancialHealthScore } from "./components/FinancialHealthScore";
import { SalaryAllocationRule } from "./components/SalaryAllocationRule";
import { ExecutiveOverviewHub } from "./components/ExecutiveOverviewHub";
import { ReceiptScannerOCR } from "./components/ReceiptScannerOCR";
import { BudgetPlanner } from "./components/BudgetPlanner";
import { MonthEndSweepModal } from "./components/MonthEndSweepModal";
import { DailyExpensesLog } from "./components/DailyExpensesLog";
import { VisualAnalytics } from "./components/VisualAnalytics";
import { CardsAndAccounts } from "./components/CardsAndAccounts";
import { InvestmentAdvisor } from "./components/InvestmentAdvisor";
import { IncomeTracker } from "./components/IncomeTracker";
import { LoansAndDebtHub } from "./components/LoansAndDebtHub";
import { AiIncomeExpenseGuide } from "./components/AiIncomeExpenseGuide";
import { RecurringTransactions } from "./components/RecurringTransactions";
import { CurrencySetupModal, BasicSetupData } from "./components/CurrencySetupModal";
import { AiExpenseAdvisorDrawer } from "./components/AiExpenseAdvisorDrawer";
import { AdminDashboard } from "./components/AdminDashboard";
import { AdMobInterstitialModal } from "./components/AdMobInterstitialModal";
import { AdMobRewardedAdModal } from "./components/AdMobRewardedAdModal";
import { triggerInterstitial } from "./services/admob";
import { SubscriptionModal } from "./components/SubscriptionModal";
import { AuthModal } from "./components/AuthModal";
import { PushNotificationManager } from "./components/PushNotificationManager";
import { LandingPage } from "./components/LandingPage";
import { OfflineStatusBanner } from "./components/OfflineStatusBanner";
import { OfflineStatusModal } from "./components/OfflineStatusModal";
import { ReadOnlyWarningModal } from "./components/ReadOnlyWarningModal";
import { FloatingCalculator } from "./components/FloatingCalculator";
import { LanguageModal } from "./components/LanguageModal";
import {
  cacheAllFinancialData,
  loadAllCachedFinancialData,
  getOfflineCacheStats,
  clearOfflineCache,
} from "./services/offlineStorage";
import { clearOfflineMutationQueue } from "./services/syncEngine";
import {
  registerPushServiceWorker,
  triggerPushNotification,
  getNotificationPermission,
  requestPushPermission,
} from "./services/notifications";
import {
  ensureAuthenticated,
  testFirestoreConnection,
  subscribeUserProfile,
  saveUserProfileToFirestore,
  saveUserCurrencyPreference,
  subscribeBudgets,
  saveBudgetItemToFirestore,
  deleteBudgetItemFromFirestore,
  subscribeExpenses,
  saveExpenseToFirestore,
  deleteExpenseFromFirestore,
  subscribeCards,
  saveCardToFirestore,
  deleteCardFromFirestore,
  subscribeAccounts,
  saveAccountToFirestore,
  deleteAccountFromFirestore,
  subscribeIncomes,
  saveIncomeToFirestore,
  deleteIncomeFromFirestore,
  subscribeLoans,
  saveLoanToFirestore,
  deleteLoanFromFirestore,
  subscribeMoneyLent,
  saveMoneyLentToFirestore,
  deleteMoneyLentFromFirestore,
  subscribeRecurringRules,
  saveRecurringRuleToFirestore,
  deleteRecurringRuleFromFirestore,
  clearAllUserFirestoreData,
  subscribeAuthUser,
  logoutUser,
} from "./services/firebase";
import {
  ShieldCheck,
  Shield,
  Fingerprint,
  Sparkles,
  Camera,
  AlertTriangle,
  CreditCard,
  Building2,
  Lock,
  Unlock,
  Coins,
  MessageSquare,
  LayoutDashboard,
  Wallet,
  Receipt,
  PieChart,
  Landmark,
  TrendingUp,
  MoreHorizontal,
  X,
  BellRing,
  HandCoins,
  Compass,
  RotateCcw,
  WifiOff,
  Database,
  Repeat,
  Home,
  ArrowUp,
} from "lucide-react";

const TAB_IDS = [
  "overview",
  "recurring",
  "income",
  "loans",
  "ai_guide",
  "ocr_scanner",
  "budget_planner",
  "daily_expenses",
  "analytics",
  "accounts",
  "investment",
] as const;
type TabId = (typeof TAB_IDS)[number];

const extractTabFromHash = (hashString: string): TabId | null => {
  try {
    if (!hashString) return null;
    const cleanHash = hashString.startsWith("#") ? hashString.slice(1) : hashString;
    const params = new URLSearchParams(cleanHash.includes("?") ? cleanHash.split("?")[1] : cleanHash);
    const tabParam = params.get("tab");
    if (tabParam && (TAB_IDS as readonly string[]).includes(tabParam)) {
      return tabParam as TabId;
    }
    if ((TAB_IDS as readonly string[]).includes(cleanHash)) {
      return cleanHash as TabId;
    }
  } catch {
    /* noop */
  }
  return null;
};

export default function App() {
  // Routing State: "landing" (Root /), "app" (/app, /dashboard or #app), "admin" (/admin or #admin)
  const [currentRoute, setCurrentRoute] = useState<"landing" | "app" | "admin">(() => {
    if (typeof window !== "undefined") {
      const path = window.location.pathname;
      const hash = window.location.hash;
      if (path.startsWith("/admin") || hash.includes("admin")) {
        return "admin";
      }
      if (
        path.startsWith("/app") ||
        path.startsWith("/dashboard") ||
        hash.includes("app") ||
        hash.includes("dashboard") ||
        hash.includes("tab=")
      ) {
        return "app";
      }
      return "landing";
    }
    return "landing";
  });

  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const [activeTab, setActiveTab] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const parsed = extractTabFromHash(window.location.hash);
      if (parsed) return parsed;
    }
    return "overview";
  });

  // App Core State
  const [currentUser, setCurrentUser] = useState<any>(null); // Firebase auth user
  const [showLoginRegisterModal, setShowLoginRegisterModal] = useState<boolean>(false); // User Auth Modal (Email/Google/Apple)

  const isUserAuthenticated = Boolean(currentUser && !currentUser.isAnonymous);

  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      const isAppPath =
        path.startsWith("/app") ||
        path.startsWith("/dashboard") ||
        hash.includes("app") ||
        hash.includes("dashboard") ||
        hash.includes("tab=");

      if (path.startsWith("/admin") || hash.includes("admin")) {
        setCurrentRoute("admin");
      } else if (isAppPath) {
        if (!authLoading && !isUserAuthenticated) {
          // Guard: Unauthenticated user cannot access /app
          window.history.replaceState(null, "", "/");
          setCurrentRoute("landing");
          setShowLoginRegisterModal(true);
        } else {
          setCurrentRoute("app");
        }
      } else {
        setCurrentRoute("landing");
      }

      const parsedTab = extractTabFromHash(hash);
      if (parsedTab) {
        setActiveTab(parsedTab);
      }
    };

    handleLocationChange();

    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
    };
  }, [authLoading, isUserAuthenticated]);

  const navigateToLanding = () => {
    window.history.pushState(null, "", "/");
    setCurrentRoute("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToAdmin = () => {
    window.history.pushState(null, "", "/admin");
    setCurrentRoute("admin");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToApp = () => {
    if (!isUserAuthenticated) {
      setShowLoginRegisterModal(true);
      return;
    }
    window.history.pushState(null, "", "/app");
    setCurrentRoute("app");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // App Core State
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const cached = localStorage.getItem("voultix_user_profile");
      if (cached) return JSON.parse(cached);
    } catch {}
    return EMPTY_USER_PROFILE;
  });
  const [isVaultUnlocked, setIsVaultUnlocked] = useState<boolean>(() => {
    try {
      const stored = sessionStorage.getItem("voultix_vault_unlocked");
      if (stored !== null) return stored === "true";
    } catch {}
    return true;
  }); // Unlocked by default, with 1-click lock
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false); // Biometric modal
  const [showPushNotificationModal, setShowPushNotificationModal] = useState<boolean>(false); // PC & Mobile Push Center
  const [currency, setCurrency] = useState<string>(() => {
    try {
      return localStorage.getItem("voultix_currency") || "₹";
    } catch {
      return "₹";
    }
  });
  const [showCurrencyModal, setShowCurrencyModal] = useState<boolean>(false); // Currency setup modal
  const [showLanguageModal, setShowLanguageModal] = useState<boolean>(false); // Language selector modal
  const [showAiAdvisorDrawer, setShowAiAdvisorDrawer] = useState<boolean>(false);
  const [aiAdvisorInitialPrompt, setAiAdvisorInitialPrompt] = useState<string | undefined>(undefined);
  const [showResetDataModal, setShowResetDataModal] = useState<boolean>(false); // Clear All User Data confirmation modal
  const [firebaseUserId, setFirebaseUserId] = useState<string>("user-1");
  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(false);

  // Sync the active dashboard tab to the URL so refresh/deep-links restore the view.
  const changeTab = (tab: string) => {
    setActiveTab(tab);
    try {
      const isAppPath = window.location.pathname.startsWith("/app");
      const targetUrl = isAppPath ? `/app#tab=${tab}` : `#tab=${tab}`;
      window.history.replaceState(null, "", targetUrl);
    } catch {
      /* noop */
    }
  };

  // Open the AI advisor drawer, optionally auto-sending a first prompt.
  const openAiAdvisorDrawer = (initialPrompt?: string) => {
    setAiAdvisorInitialPrompt(initialPrompt);
    setShowAiAdvisorDrawer(true);
  };

  // Financial Data State (with localStorage persistence) — starts completely empty
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_budget_items");
      if (cached !== null) return JSON.parse(cached);
      return [];
    } catch {
      return [];
    }
  });

  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_expenses");
      if (cached !== null) return JSON.parse(cached);
      return [];
    } catch {
      return [];
    }
  });

  const [cards, setCards] = useState<PaymentCard[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_cards");
      if (cached !== null) return JSON.parse(cached);
      return [];
    } catch {
      return [];
    }
  });

  const [accounts, setAccounts] = useState<BankAccount[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_accounts");
      if (cached !== null) return JSON.parse(cached);
      return [];
    } catch {
      return [];
    }
  });

  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);

  // Multi-source Life Incomes State
  const [incomes, setIncomes] = useState<IncomeRecord[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_incomes");
      if (cached !== null) return JSON.parse(cached);
      return [];
    } catch {
      return [];
    }
  });

  // Bank Loans & Liabilities State
  const [bankLoans, setBankLoans] = useState<BankLoan[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_bank_loans");
      if (cached !== null) return JSON.parse(cached);
      return [];
    } catch {
      return [];
    }
  });

  // Money Lent to Others ("I Give Others" / Receivables) State
  const [moneyLent, setMoneyLent] = useState<MoneyLentRecord[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_money_lent");
      if (cached !== null) return JSON.parse(cached);
      return [];
    } catch {
      return [];
    }
  });

  // Recurring Transactions State
  const [recurringRules, setRecurringRules] = useState<RecurringTransactionRule[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_recurring_rules");
      if (cached !== null) return JSON.parse(cached);
      return [];
    } catch {
      return [];
    }
  });

  const [recurringLogs, setRecurringLogs] = useState<RecurringExecutionRecord[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_recurring_logs");
      if (cached !== null) return JSON.parse(cached);
      return [];
    } catch {
      return [];
    }
  });

  const [isProcessingDueRecurring, setIsProcessingDueRecurring] = useState<boolean>(false);

  const [showAlertsDrawer, setShowAlertsDrawer] = useState<boolean>(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState<boolean>(false);
  const [showMobileMoreSheet, setShowMobileMoreSheet] = useState<boolean>(false);
  const [showMonthEndSweepModal, setShowMonthEndSweepModal] = useState<boolean>(false);
  const [pushPermission, setPushPermission] = useState<NotificationPermission | "unsupported">("default");
  const [showPushPromptBanner, setShowPushPromptBanner] = useState<boolean>(() => {
    try {
      return localStorage.getItem("voultix_push_prompt_dismissed") !== "1";
    } catch {
      return true;
    }
  });

  // IndexedDB & Offline Read-Only Mode State
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== "undefined" ? navigator.onLine : true;
  });
  const [isSimulatedOffline, setIsSimulatedOffline] = useState<boolean>(false);
  const [showOfflineModal, setShowOfflineModal] = useState<boolean>(false);
  const [showReadOnlyWarning, setShowReadOnlyWarning] = useState<boolean>(false);
  const [readOnlyActionName, setReadOnlyActionName] = useState<string>("This action");
  const [cachedStatsCount, setCachedStatsCount] = useState<number>(0);

  const isReadOnlyMode = !isOnline || isSimulatedOffline;

  // Intercept write/edit actions in Read-Only mode
  const checkReadOnlyGuard = (actionName: string): boolean => {
    if (isReadOnlyMode) {
      setReadOnlyActionName(actionName);
      setShowReadOnlyWarning(true);
      return true; // blocked
    }
    return false; // allowed
  };

  // Toggle simulated offline mode for demonstration and testing
  const handleToggleSimulateOffline = () => {
    setIsSimulatedOffline((prev) => !prev);
  };

  // Network Online / Offline Detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerPushNotification({
        title: "Internet Restored 🌐",
        body: "Voultix is back online. Cloud sync and ledger modifications are active.",
        category: "budget",
      });
    };
    const handleOffline = () => {
      setIsOnline(false);
      triggerPushNotification({
        title: "Offline Mode Active 🔌",
        body: "Switched to IndexedDB Read-Only mode. All records remain fully viewable.",
        category: "budget",
      });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Hydrate all financial data from IndexedDB localForage on boot
  useEffect(() => {
    async function hydrateFromIndexedDB() {
      try {
        if (localStorage.getItem("voultix_data_cleared") === "true") {
          return;
        }
        const cached = await loadAllCachedFinancialData();
        if (cached) {
          if (cached.userProfile) {
            setUserProfile((prev) => ({ ...prev, ...cached.userProfile }));
          }
          if (cached.currency) {
            setCurrency(cached.currency);
          }
          if (cached.budgetItems && cached.budgetItems.length > 0) {
            setBudgetItems(cached.budgetItems);
          }
          if (cached.expenses && cached.expenses.length > 0) {
            setExpenses(cached.expenses);
          }
          if (cached.cards && cached.cards.length > 0) {
            setCards(cached.cards);
          }
          if (cached.accounts && cached.accounts.length > 0) {
            setAccounts(cached.accounts);
          }
          if (cached.incomes && cached.incomes.length > 0) {
            setIncomes(cached.incomes);
          }
          if (cached.bankLoans && cached.bankLoans.length > 0) {
            setBankLoans(cached.bankLoans);
          }
          if (cached.moneyLent && cached.moneyLent.length > 0) {
            setMoneyLent(cached.moneyLent);
          }
          if (cached.alerts && cached.alerts.length > 0) {
            setAlerts(cached.alerts);
          }
        }
        const stats = await getOfflineCacheStats();
        setCachedStatsCount(
          stats.counts.expenses +
          stats.counts.budgetItems +
          stats.counts.accounts +
          stats.counts.cards +
          stats.counts.incomes +
          stats.counts.bankLoans +
          stats.counts.moneyLent
        );
      } catch (e) {
        console.warn("Could not hydrate from IndexedDB:", e);
      }
    }
    hydrateFromIndexedDB();
  }, []);

  // Continuous background cache sync into IndexedDB
  useEffect(() => {
    cacheAllFinancialData({
      userProfile,
      currency,
      budgetItems,
      expenses,
      cards,
      accounts,
      incomes,
      bankLoans,
      moneyLent,
      recurringRules,
      recurringLogs,
      alerts,
    }).then(() => {
      setCachedStatsCount(
        expenses.length +
        budgetItems.length +
        accounts.length +
        cards.length +
        incomes.length +
        bankLoans.length +
        moneyLent.length +
        recurringRules.length
      );
    }).catch(console.warn);
  }, [userProfile, currency, budgetItems, expenses, cards, accounts, incomes, bankLoans, moneyLent, recurringRules, recurringLogs, alerts]);

  const handleForceSyncCache = async () => {
    await cacheAllFinancialData({
      userProfile,
      currency,
      budgetItems,
      expenses,
      cards,
      accounts,
      incomes,
      bankLoans,
      moneyLent,
      recurringRules,
      recurringLogs,
      alerts,
    });
    const stats = await getOfflineCacheStats();
    setCachedStatsCount(
      stats.counts.expenses +
      stats.counts.budgetItems +
      stats.counts.accounts +
      stats.counts.cards +
      stats.counts.incomes +
      stats.counts.bankLoans +
      stats.counts.moneyLent +
      (recurringRules?.length || 0)
    );
  };

  // Initialize push notification permission status
  useEffect(() => {
    setPushPermission(getNotificationPermission());
  }, []);

  const handleEnablePushFromPrompt = async () => {
    try {
      const perm = await requestPushPermission();
      setPushPermission(perm);
      if (perm === "granted") {
        setShowPushPromptBanner(false);
        await triggerPushNotification({
          title: "Voultix Push Notifications Active! 🔔",
          body: "Real-time alerts for budget limits, salary credits, and loan reminders are now enabled on your device.",
          category: "budget",
        });
      }
    } catch (e) {
      console.warn("Could not request push permission:", e);
    }
  };

  const handleDismissPushPrompt = () => {
    setShowPushPromptBanner(false);
    try {
      localStorage.setItem("voultix_push_prompt_dismissed", "1");
    } catch {
      /* noop */
    }
  };

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("voultix_currency", currency);
    } catch {}
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem("voultix_accounts", JSON.stringify(accounts));
    } catch {}
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem("voultix_cards", JSON.stringify(cards));
    } catch {}
  }, [cards]);

  useEffect(() => {
    try {
      localStorage.setItem("voultix_expenses", JSON.stringify(expenses));
    } catch {}
  }, [expenses]);

  useEffect(() => {
    try {
      localStorage.setItem("voultix_budget_items", JSON.stringify(budgetItems));
    } catch {}
  }, [budgetItems]);

  useEffect(() => {
    try {
      localStorage.setItem("voultix_incomes", JSON.stringify(incomes));
    } catch {}
  }, [incomes]);

  useEffect(() => {
    try {
      localStorage.setItem("voultix_bank_loans", JSON.stringify(bankLoans));
    } catch {}
  }, [bankLoans]);

  useEffect(() => {
    try {
      localStorage.setItem("voultix_money_lent", JSON.stringify(moneyLent));
    } catch {}
  }, [moneyLent]);

  useEffect(() => {
    try {
      localStorage.setItem("voultix_recurring_rules", JSON.stringify(recurringRules));
    } catch {}
  }, [recurringRules]);

  useEffect(() => {
    try {
      localStorage.setItem("voultix_recurring_logs", JSON.stringify(recurringLogs));
    } catch {}
  }, [recurringLogs]);

  useEffect(() => {
    try {
      localStorage.setItem("voultix_user_profile", JSON.stringify(userProfile));
    } catch {}
  }, [userProfile]);

  // Handler: Update Subscription Tier (Free vs Pro)
  const handleUpdateSubscription = async (tier: "free" | "pro") => {
    setUserProfile((prev) => ({
      ...prev,
      subscriptionTier: tier,
    }));
    try {
      await saveUserProfileToFirestore(firebaseUserId, {
        ...userProfile,
        subscriptionTier: tier,
      });
    } catch (e) {
      console.warn("Could not save subscription tier to Firestore:", e);
    }
  };

  // Handler: Sign Out
  const handleSignOut = async () => {
    try {
      await logoutUser();
      setCurrentUser(null);
      setFirebaseUserId("user-1");
      setUserProfile(EMPTY_USER_PROFILE);
      setExpenses([]);
      setIncomes([]);
      setCards([]);
      setAccounts([]);
      setBankLoans([]);
      setMoneyLent([]);
      setRecurringRules([]);
      setRecurringLogs([]);
      setAlerts([]);
      setBudgetItems([]);

      try {
        const allKeys = Object.keys(localStorage);
        for (const key of allKeys) {
          if (key.startsWith("voultix_")) {
            localStorage.removeItem(key);
          }
        }
      } catch {}

      navigateToLanding();
    } catch (e) {
      console.warn("Sign out warning:", e);
    }
  };

  // Handler: Auth Success (Login, Register, Google, Apple)
  const handleAuthSuccess = (authUser: any, profileUpdates?: Partial<UserProfile>) => {
    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}

    setCurrentUser(authUser);
    if (authUser?.uid) {
      setFirebaseUserId(authUser.uid);
    }
    if (profileUpdates) {
      setUserProfile((prev) => ({
        ...prev,
        ...profileUpdates,
      }));
    }
    setShowLoginRegisterModal(false);
    window.history.pushState(null, "", "/app");
    setCurrentRoute("app");

    // Check if new user needs basic setup
    if (
      profileUpdates?.currencyConfigured === false ||
      (!userProfile.currencyConfigured && !profileUpdates?.currencyConfigured)
    ) {
      setShowCurrencyModal(true);
    }

    // Instant Push Alert Notification on PC and Mobile
    triggerPushNotification({
      title: "Voultix Sign-In Verified 🔐",
      body: `Welcome back, ${profileUpdates?.name || authUser?.displayName || "User"}! Financial vault sync is active.`,
      category: "ai",
    });
  };

  // Handler: Apply AI Rebalanced Budget Distribution
  const handleApplyRebalancedDistribution = async (newItems: BudgetItem[]) => {
    if (checkReadOnlyGuard("Applying AI rebalanced budget distribution")) return;

    setBudgetItems(newItems);
    try {
      for (const item of newItems) {
        await saveBudgetItemToFirestore(firebaseUserId, item);
      }
    } catch (e) {
      console.warn("Could not save rebalanced budget items to Firestore:", e);
    }
  };

  // Handler: Apply AI Guide blueprint allocation rule to budget estimates
  const handleApplyBlueprintToBudget = async (newItems: BudgetItem[]) => {
    if (checkReadOnlyGuard("Applying AI guide blueprint to budget")) return;

    setBudgetItems(newItems);
    try {
      for (const item of newItems) {
        await saveBudgetItemToFirestore(firebaseUserId, item);
      }
    } catch (e) {
      console.warn("Could not save blueprint budget items to Firestore:", e);
    }
  };

  // 1. One-time Setup: Service Worker, Connection Test & Auth State Observer
  useEffect(() => {
    registerPushServiceWorker().catch((err) =>
      console.warn("Push Service Worker initial registration notice:", err)
    );

    testFirestoreConnection()
      .then((connected) => setFirebaseConnected(connected))
      .catch(() => setFirebaseConnected(false));

    const unsubAuth = subscribeAuthUser((authUser) => {
      if (authUser && !authUser.isAnonymous) {
        setCurrentUser(authUser);
        setFirebaseUserId(authUser.uid);
      } else {
        setCurrentUser(null);
        setFirebaseUserId("user-1");
      }
      setAuthLoading(false);
    });

    ensureAuthenticated()
      .then((authUser) => {
        if (authUser && !authUser.isAnonymous) {
          setCurrentUser(authUser);
          setFirebaseUserId(authUser.uid);
        } else {
          setCurrentUser(null);
          setFirebaseUserId("user-1");
        }
      })
      .catch(console.warn)
      .finally(() => {
        setAuthLoading(false);
      });

    return () => {
      unsubAuth();
    };
  }, []);

  // 2. Reactive Data Subscriptions for the Active Authenticated User ID
  useEffect(() => {
    const uid = firebaseUserId || currentUser?.uid || "user-1";
    let unsubs: (() => void)[] = [];

    try {
      // 1. Subscribe to User Profile
      const unsubUser = subscribeUserProfile(uid, (remoteProfile) => {
        if (localStorage.getItem("voultix_data_cleared") === "true") {
          return;
        }
        if (remoteProfile) {
          setUserProfile((prev) => ({
            ...prev,
            ...remoteProfile,
          }));
          if (remoteProfile.currency) {
            setCurrency(remoteProfile.currency);
          }
          if (remoteProfile.currencyConfigured) {
            setShowCurrencyModal(false);
          } else {
            setShowCurrencyModal(true);
          }
        } else {
          // First time: initialize user profile in Firestore (clean defaults)
          saveUserProfileToFirestore(uid, {
            ...EMPTY_USER_PROFILE,
            id: uid,
          });
          setShowCurrencyModal(true);
        }
      });
      unsubs.push(unsubUser);

      // 2. Subscribe to Budgets
      const unsubBudgets = subscribeBudgets(uid, (remoteBudgets) => {
        if (localStorage.getItem("voultix_data_cleared") === "true") {
          setBudgetItems([]);
          return;
        }
        if (remoteBudgets && remoteBudgets.length > 0) {
          setBudgetItems(remoteBudgets);
        } else {
          setBudgetItems([]);
        }
      });
      unsubs.push(unsubBudgets);

      // 3. Subscribe to Expenses
      const unsubExpenses = subscribeExpenses(uid, (remoteExpenses) => {
        if (localStorage.getItem("voultix_data_cleared") === "true") {
          setExpenses([]);
          return;
        }
        if (remoteExpenses && remoteExpenses.length > 0) {
          setExpenses(remoteExpenses);
        } else {
          setExpenses([]);
        }
      });
      unsubs.push(unsubExpenses);

      // 4. Subscribe to Cards
      const unsubCards = subscribeCards(uid, (remoteCards) => {
        if (localStorage.getItem("voultix_data_cleared") === "true") {
          setCards([]);
          return;
        }
        if (remoteCards && remoteCards.length > 0) {
          setCards(remoteCards);
        } else {
          setCards([]);
        }
      });
      unsubs.push(unsubCards);

      // 5. Subscribe to Accounts
      const unsubAccounts = subscribeAccounts(uid, (remoteAccounts) => {
        if (localStorage.getItem("voultix_data_cleared") === "true") {
          setAccounts([]);
          return;
        }
        if (remoteAccounts && remoteAccounts.length > 0) {
          setAccounts(remoteAccounts);
        } else {
          setAccounts([]);
        }
      });
      unsubs.push(unsubAccounts);

      // 6. Subscribe to Incomes
      const unsubIncomes = subscribeIncomes(uid, (remoteIncomes) => {
        if (localStorage.getItem("voultix_data_cleared") === "true") {
          setIncomes([]);
          return;
        }
        if (remoteIncomes && remoteIncomes.length > 0) {
          setIncomes(remoteIncomes);
        } else {
          setIncomes([]);
        }
      });
      unsubs.push(unsubIncomes);

      // 7. Subscribe to Bank Loans
      const unsubLoans = subscribeLoans(uid, (remoteLoans) => {
        if (localStorage.getItem("voultix_data_cleared") === "true") {
          setBankLoans([]);
          return;
        }
        if (remoteLoans && remoteLoans.length > 0) {
          setBankLoans(remoteLoans);
        } else {
          setBankLoans([]);
        }
      });
      unsubs.push(unsubLoans);

      // 8. Subscribe to Money Lent
      const unsubMoneyLent = subscribeMoneyLent(uid, (remoteLent) => {
        if (localStorage.getItem("voultix_data_cleared") === "true") {
          setMoneyLent([]);
          return;
        }
        if (remoteLent && remoteLent.length > 0) {
          setMoneyLent(remoteLent);
        } else {
          setMoneyLent([]);
        }
      });
      unsubs.push(unsubMoneyLent);

      // 9. Subscribe to Recurring Transaction Rules
      const unsubRecurring = subscribeRecurringRules(uid, (remoteRules) => {
        if (localStorage.getItem("voultix_data_cleared") === "true") {
          setRecurringRules([]);
          return;
        }
        if (remoteRules && remoteRules.length > 0) {
          setRecurringRules(remoteRules);
        } else {
          setRecurringRules([]);
        }
      });
      unsubs.push(unsubRecurring);
    } catch (err) {
      console.warn("Firebase initialization warning (using local fallback state):", err);
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [firebaseUserId]);

  // Consolidated Net Liquidity & Comprehensive Net Worth
  const totalExpensesAmount = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );
  const totalAccountBalances = useMemo(
    () => Math.max(0, accounts.reduce((sum, a) => sum + a.balance, 0) - totalExpensesAmount),
    [accounts, totalExpensesAmount]
  );
  // Expense categories currently defined by the user in the Budget Planner (deduped, order preserved)
  const budgetCategories = useMemo(
    () => Array.from(new Set(budgetItems.map((b) => b.category))),
    [budgetItems]
  );
  const totalDebtBalance = useMemo(
    () => cards.filter((c) => c.cardType === "Credit" || c.type === "credit").reduce((sum, c) => sum + c.currentBalance, 0),
    [cards]
  );
  const totalMoneyLentReceivable = useMemo(
    () => moneyLent.filter(m => m.status !== "Settled").reduce((sum, m) => sum + m.remainingBalance, 0),
    [moneyLent]
  );
  const totalBankLoansDebt = useMemo(
    () => bankLoans.filter(l => l.status === "Active").reduce((sum, l) => sum + l.outstandingBalance, 0),
    [bankLoans]
  );
  // Dynamically derived monthly income (reflects active income streams or profile salary)
  const effectiveMonthlyIncome = useMemo(() => {
    if (incomes.length > 0) {
      return incomes.reduce((sum, inc) => {
        let mult = 1;
        if (inc.frequency === "Bi-Weekly") mult = 2.16;
        else if (inc.frequency === "Weekly") mult = 4.33;
        else if (inc.frequency === "Quarterly") mult = 0.33;
        else if (inc.frequency === "Annual") mult = 1 / 12;
        else if (inc.frequency === "One-Time") mult = 1;
        return sum + inc.amount * mult;
      }, 0);
    }
    return userProfile.monthlySalary || 0;
  }, [incomes, userProfile.monthlySalary]);

  // Real-time calculation of Financial Health & Ratios
  const calculatedMetrics: FinancialHealthMetrics = useMemo(() => {
    return calculateFinancialHealth(
      effectiveMonthlyIncome,
      budgetItems,
      cards,
      accounts,
      bankLoans,
      moneyLent
    );
  }, [effectiveMonthlyIncome, budgetItems, cards, accounts, bankLoans, moneyLent]);

  // Handler: Full User Data Reset (Clean Slate for fresh testing)
  const handleResetAllUserData = async () => {
    // 1. Reset React State
    setExpenses([]);
    setIncomes([]);
    setCards([]);
    setAccounts([]);
    setBankLoans([]);
    setMoneyLent([]);
    setRecurringRules([]);
    setRecurringLogs([]);
    setAlerts([]);
    setBudgetItems([]);
    setUserProfile(EMPTY_USER_PROFILE);

    // 2. Wipe all local storage keys
    try {
      const allKeys = Object.keys(localStorage);
      for (const key of allKeys) {
        if (key.startsWith("voultix_") || key.startsWith("finvault_")) {
          localStorage.removeItem(key);
        }
      }
    } catch {}

    // 3. Set explicit empty markers in localStorage
    localStorage.setItem("voultix_data_cleared", "true");
    localStorage.setItem("voultix_expenses", JSON.stringify([]));
    localStorage.setItem("voultix_incomes", JSON.stringify([]));
    localStorage.setItem("voultix_cards", JSON.stringify([]));
    localStorage.setItem("voultix_accounts", JSON.stringify([]));
    localStorage.setItem("voultix_bank_loans", JSON.stringify([]));
    localStorage.setItem("voultix_money_lent", JSON.stringify([]));
    localStorage.setItem("voultix_recurring_rules", JSON.stringify([]));
    localStorage.setItem("voultix_recurring_logs", JSON.stringify([]));
    localStorage.setItem("voultix_ocr_drafts", JSON.stringify([]));
    localStorage.setItem("voultix_budget_items", JSON.stringify([]));
    localStorage.setItem("voultix_user_profile", JSON.stringify(EMPTY_USER_PROFILE));

    // 4. Wipe IndexedDB offline cache and mutation queue
    await clearOfflineMutationQueue().catch(console.warn);
    await clearOfflineCache().catch(console.warn);

    // 5. Wipe all Firestore cloud documents and subcollections for the authenticated user
    const targetUid = currentUser?.uid || firebaseUserId || "user-1";
    await clearAllUserFirestoreData(targetUid).catch(console.warn);

    setShowResetDataModal(false);
    setShowCurrencyModal(true);

    triggerPushNotification({
      title: "Account Reset Complete 🔄",
      body: "All personal finance records have been cleared. Please complete your basic vault setup.",
      category: "budget",
    });
  };

  // Handler: Confirm Currency Preference
  const handleConfirmCurrency = async (newCurrency: string) => {
    if (checkReadOnlyGuard("Changing system currency")) return;

    const oldCurrency = currency;
    setCurrency(newCurrency);

    if (oldCurrency && oldCurrency !== newCurrency) {
      const convert = (val: number) => Math.round(convertCurrency(val, oldCurrency, newCurrency));
      setUserProfile((prev) => ({
        ...prev,
        currency: newCurrency,
        monthlySalary: convert(prev.monthlySalary),
        currencyConfigured: true,
      }));
      setBudgetItems((prev) =>
        prev.map((b) => ({
          ...b,
          estimated: convert(b.estimated),
          actual: convert(b.actual),
        }))
      );
      setAccounts((prev) =>
        prev.map((a) => ({
          ...a,
          balance: convert(a.balance),
        }))
      );
      setCards((prev) =>
        prev.map((c) => ({
          ...c,
          creditLimit: c.creditLimit ? convert(c.creditLimit) : undefined,
          currentBalance: convert(c.currentBalance),
        }))
      );
      setExpenses((prev) =>
        prev.map((e) => ({
          ...e,
          amount: convert(e.amount),
        }))
      );
    } else {
      setUserProfile((prev) => ({
        ...prev,
        currency: newCurrency,
        currencyConfigured: true,
      }));
    }

    setShowCurrencyModal(false);

    try {
      await saveUserCurrencyPreference(firebaseUserId, newCurrency);
    } catch (e) {
      console.warn("Could not save currency to Firestore:", e);
    }
  };

  // Handler: Confirm Comprehensive Initial Account Setup Wizard
  const handleConfirmSetup = async (setupData: BasicSetupData) => {
    if (checkReadOnlyGuard("Completing initial account setup")) return;

    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}

    const updatedProfile: UserProfile = {
      ...userProfile,
      name: setupData.name || userProfile.name,
      currency: setupData.currency,
      monthlySalary: setupData.monthlySalary,
      currencyConfigured: true,
    };

    setCurrency(setupData.currency);
    setUserProfile(updatedProfile);
    localStorage.setItem("voultix_user_profile", JSON.stringify(updatedProfile));

    // Save profile to Firestore
    saveUserProfileToFirestore(firebaseUserId, updatedProfile).catch(console.warn);

    // 1. Initial Income stream if provided
    if (setupData.incomeStream && setupData.incomeStream.amount > 0) {
      const newIncomeId = `inc-${Date.now()}`;
      const newIncome: IncomeRecord = {
        id: newIncomeId,
        sourceName: setupData.incomeStream.sourceName,
        amount: setupData.incomeStream.amount,
        date: new Date().toISOString().split("T")[0],
        frequency: setupData.incomeStream.frequency,
        category: setupData.incomeStream.category,
        isRecurring: true,
      };
      setIncomes([newIncome]);
      localStorage.setItem("voultix_incomes", JSON.stringify([newIncome]));
      saveIncomeToFirestore(firebaseUserId, newIncome).catch(console.warn);
    }

    // 2. Initial Budget Allocations if provided
    if (setupData.budgetAllocations && setupData.budgetAllocations.length > 0) {
      const CATEGORY_ICONS: Record<string, { color: string; iconName: string }> = {
        "House Rent": { color: "#6366f1", iconName: "Home" },
        "Electricity & Bills": { color: "#f59e0b", iconName: "Zap" },
        "Groceries": { color: "#10b981", iconName: "ShoppingCart" },
        "Food & Dining": { color: "#f43f5e", iconName: "Utensils" },
        "Travel": { color: "#0ea5e9", iconName: "Car" },
        "Savings": { color: "#10b981", iconName: "PiggyBank" },
        "Investments": { color: "#8b5cf6", iconName: "TrendingUp" },
        "Shopping": { color: "#ec4899", iconName: "ShoppingBag" },
        "Entertainment": { color: "#d946ef", iconName: "Film" },
        "Emergency Fund": { color: "#14b8a6", iconName: "Shield" },
        "Healthcare": { color: "#ef4444", iconName: "HeartPulse" },
        "Other": { color: "#64748b", iconName: "MoreHorizontal" },
      };

      const newBudgets: BudgetItem[] = setupData.budgetAllocations.map((alloc, idx) => ({
        id: `b-init-${Date.now()}-${idx}`,
        category: alloc.category,
        estimated: alloc.estimated,
        actual: 0,
        iconName: CATEGORY_ICONS[alloc.category]?.iconName || "DollarSign",
        color: CATEGORY_ICONS[alloc.category]?.color || "#10b981",
        notes: `Initial monthly cap for ${alloc.category}`,
      }));

      setBudgetItems(newBudgets);
      localStorage.setItem("voultix_budget_items", JSON.stringify(newBudgets));
      for (const item of newBudgets) {
        saveBudgetItemToFirestore(firebaseUserId, item).catch(console.warn);
      }
    }

    // 3. Initial Primary Bank/Payment Account if provided
    if (setupData.primaryAccount) {
      const newAccId = `acc-${Date.now()}`;
      const newAccount: BankAccount = {
        id: newAccId,
        name: setupData.primaryAccount.name,
        institution: setupData.primaryAccount.institution,
        bankName: setupData.primaryAccount.institution,
        type: setupData.primaryAccount.type,
        balance: setupData.primaryAccount.balance,
        accountNumberMask: "•••• 1001",
        color: setupData.primaryAccount.color,
      };

      setAccounts([newAccount]);
      localStorage.setItem("voultix_accounts", JSON.stringify([newAccount]));
      saveAccountToFirestore(firebaseUserId, newAccount).catch(console.warn);
    }

    setShowCurrencyModal(false);

    triggerPushNotification({
      title: "🎉 Voultix Setup Complete!",
      body: `Configured in ${setupData.currency} for ${setupData.name || "User"}. Your personal financial dashboard is ready.`,
      category: "ai",
    });
  };

  // Handler: Add Expense (from OCR scan or manual) & Trigger Real-Time Alerts
  const handleAddExpense = (newExpenseData: Omit<ExpenseRecord, "id">) => {
    if (checkReadOnlyGuard("Logging an expense or receipt")) return;
    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}

    const newId = `exp-${Date.now()}`;
    const newExpense: ExpenseRecord = {
      ...newExpenseData,
      id: newId,
    };

    setExpenses((prev) => [newExpense, ...prev]);

    // Save to Firebase
    saveExpenseToFirestore(firebaseUserId, newExpense).catch((e) =>
      console.warn("Firebase expense save error:", e)
    );

    // Dynamic Account & Card Balances Adjustments based on Transaction Type
    const txType = newExpense.transactionType || "expense";

    if (txType === "cash_withdrawal") {
      // Deduct cash amount from chosen bank account
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id === newExpense.accountId || (!newExpense.accountId && prev.length > 0 && acc.id === prev[0].id)) {
            const updated = { ...acc, balance: Math.max(0, acc.balance - newExpense.amount) };
            saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
            return updated;
          }
          return acc;
        })
      );
      triggerPushNotification({
        title: "ATM Cash Withdrawal Logged 🏧",
        body: `${formatCurrency(newExpense.amount, currency)} withdrawn. Bank account balance updated.`,
        category: "budget",
      });
    } else if (txType === "credit_card_payment") {
      // 1. Deduct from source bank account
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id === newExpense.accountId || (!newExpense.accountId && prev.length > 0 && acc.id === prev[0].id)) {
            const updated = { ...acc, balance: Math.max(0, acc.balance - newExpense.amount) };
            saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
            return updated;
          }
          return acc;
        })
      );
      // 2. Reduce target credit card dues
      setCards((prev) =>
        prev.map((card) => {
          if (card.id === newExpense.targetCardId || (!newExpense.targetCardId && card.type === "credit")) {
            const updated = { ...card, currentBalance: Math.max(0, card.currentBalance - newExpense.amount) };
            saveCardToFirestore(firebaseUserId, updated).catch(console.warn);
            return updated;
          }
          return card;
        })
      );
      triggerPushNotification({
        title: "Credit Card Bill Paid 💳",
        body: `${formatCurrency(newExpense.amount, currency)} settled toward credit card dues.`,
        category: "budget",
      });
    } else if (txType === "loan_payment") {
      // Deduct EMI from bank account
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id === newExpense.accountId || (!newExpense.accountId && prev.length > 0 && acc.id === prev[0].id)) {
            const updated = { ...acc, balance: Math.max(0, acc.balance - newExpense.amount) };
            saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
            return updated;
          }
          return acc;
        })
      );
      triggerPushNotification({
        title: "Loan / EMI Payment Processed 🏛️",
        body: `${formatCurrency(newExpense.amount, currency)} paid for ${newExpense.loanName || "loan obligation"}.`,
        category: "budget",
      });
    } else {
      // Standard Expense
      if (newExpense.paymentMethod === "Credit Card") {
        setCards((prev) =>
          prev.map((card) => {
            if (card.id === newExpense.cardId || (!newExpense.cardId && card.type === "credit")) {
              const updated = { ...card, currentBalance: card.currentBalance + newExpense.amount };
              saveCardToFirestore(firebaseUserId, updated).catch(console.warn);
              return updated;
            }
            return card;
          })
        );
      } else {
        // Any non-credit expense (Debit Card, Net Banking, UPI / Digital Wallet, or Cash)
        // Deducts from target account or primary account if available
        setAccounts((prev) => {
          if (prev.length === 0) return prev;
          const targetId = newExpense.accountId || prev[0].id;
          return prev.map((acc) => {
            if (acc.id === targetId) {
              const updated = { ...acc, balance: Math.max(0, acc.balance - newExpense.amount) };
              saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
              return updated;
            }
            return acc;
          });
        });
      }
    }

    // Update the corresponding category's actual spending in BudgetPlanner
    setBudgetItems((prev) =>
      prev.map((item) => {
        if (item.category === newExpense.category) {
          const updatedActual = item.actual + newExpense.amount;
          const updatedItem = { ...item, actual: updatedActual };

          // Save updated category to Firebase
          saveBudgetItemToFirestore(firebaseUserId, updatedItem).catch((e) =>
            console.warn("Firebase budget save error:", e)
          );

          // Check if this expense pushed category over budget or near limit
          if (updatedActual > item.estimated) {
            const overAmount = updatedActual - item.estimated;
            const newAlert: BudgetAlert = {
              id: `alert-${Date.now()}`,
              category: item.category,
              title: `Budget Exceeded: ${item.category}`,
              message: `You spent ${formatCurrency(newExpense.amount, currency)} at ${newExpense.merchantName}. ${item.category} is now over budget by ${formatCurrency(overAmount, currency)}!`,
              type: "danger",
              timestamp: "Just now",
              read: false,
            };
            setAlerts((alertsPrev) => [newAlert, ...alertsPrev]);
            // Real-time Push Notification to PC and Mobile
            triggerPushNotification({
              title: `🚨 Budget Alert: ${item.category} Exceeded`,
              body: `You've exceeded your ${item.category} limit by ${formatCurrency(overAmount, currency)}. Click to review.`,
              category: "budget",
            });
          } else if (updatedActual >= item.estimated * 0.85) {
            const newAlert: BudgetAlert = {
              id: `alert-${Date.now()}`,
              category: item.category,
              title: `Approaching Budget Limit: ${item.category}`,
              message: `${item.category} has reached ${Math.round((updatedActual / item.estimated) * 100)}% of its ${formatCurrency(item.estimated, currency)} limit.`,
              type: "warning",
              timestamp: "Just now",
              read: false,
            };
            setAlerts((alertsPrev) => [newAlert, ...alertsPrev]);
            // Real-time Push Notification warning
            triggerPushNotification({
              title: `⚠️ 85% Budget Warning: ${item.category}`,
              body: `${item.category} is at ${Math.round((updatedActual / item.estimated) * 100)}% of monthly limit.`,
              category: "budget",
            });
          }

          return updatedItem;
        }
        return item;
      })
    );

    // Trigger AdMob Interstitial for free users after logging an expense/receipt
    if (userProfile.subscriptionTier !== "pro") {
      setTimeout(() => {
        triggerInterstitial("Receipt / Expense Logged");
      }, 1200);
    }
  };

  // Handler: Dynamic Budget Category-to-Category Transfer
  const handleTransferCategoryFunds = (
    sourceCategory: BudgetCategory,
    destCategory: BudgetCategory,
    amount: number
  ) => {
    if (checkReadOnlyGuard("Transferring category funds")) return;

    setBudgetItems((prev) =>
      prev.map((item) => {
        if (item.category === sourceCategory) {
          const updated = { ...item, estimated: Math.max(0, item.estimated - amount) };
          saveBudgetItemToFirestore(firebaseUserId, updated).catch(console.warn);
          return updated;
        }
        if (item.category === destCategory) {
          const updated = { ...item, estimated: item.estimated + amount };
          saveBudgetItemToFirestore(firebaseUserId, updated).catch(console.warn);
          return updated;
        }
        return item;
      })
    );

    const transferAlert: BudgetAlert = {
      id: `alert-transfer-${Date.now()}`,
      category: destCategory,
      title: `Budget Transferred: ${sourceCategory} ➔ ${destCategory}`,
      message: `Successfully rebalanced ${formatCurrency(amount, currency)} from ${sourceCategory} to bolster ${destCategory}.`,
      type: "info",
      timestamp: "Just now",
      read: false,
    };
    setAlerts((prev) => [transferAlert, ...prev]);

    triggerPushNotification({
      title: "Budget Rebalanced 🔄",
      body: `Shifted ${formatCurrency(amount, currency)} from ${sourceCategory} to ${destCategory}.`,
      category: "budget",
    });
  };

  // Handler: Month-End Sweep of Unused Budget Surplus
  const handleMonthEndSweep = (sweep: Omit<MonthEndSweepRecord, "id" | "date">) => {
    if (checkReadOnlyGuard("Executing month-end surplus sweep")) return;

    if (sweep.destinationType === "savings") {
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id === sweep.destinationId || (!sweep.destinationId && prev.length > 0 && acc.id === prev[0].id)) {
            const updated = { ...acc, balance: acc.balance + sweep.sweepAmount };
            saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
            return updated;
          }
          return acc;
        })
      );
    } else if (sweep.destinationType === "debt_payoff") {
      setCards((prev) =>
        prev.map((card) => {
          if (card.id === sweep.destinationId || (!sweep.destinationId && card.type === "credit")) {
            const updated = {
              ...card,
              currentBalance: Math.max(0, card.currentBalance - sweep.sweepAmount),
            };
            saveCardToFirestore(firebaseUserId, updated).catch(console.warn);
            return updated;
          }
          return card;
        })
      );
    } else if (sweep.destinationType === "rollover") {
      setBudgetItems((prev) =>
        prev.map((item) => {
          if (item.category === sweep.destinationId) {
            const updated = { ...item, estimated: item.estimated + sweep.sweepAmount };
            saveBudgetItemToFirestore(firebaseUserId, updated).catch(console.warn);
            return updated;
          }
          return item;
        })
      );
    }

    const sweepAlert: BudgetAlert = {
      id: `alert-sweep-${Date.now()}`,
      category: "Savings",
      title: `Month-End Sweep Executed: ${formatCurrency(sweep.sweepAmount, currency)}`,
      message: `Unused surplus of ${formatCurrency(sweep.sweepAmount, currency)} was successfully swept to ${sweep.destinationName}.`,
      type: "info",
      timestamp: "Just now",
      read: false,
    };
    setAlerts((prev) => [sweepAlert, ...prev]);

    triggerPushNotification({
      title: "Month-End Sweep Complete 💰",
      body: `Swept ${formatCurrency(sweep.sweepAmount, currency)} into ${sweep.destinationName}.`,
      category: "budget",
    });
  };

  // Handler: Update Salary & Dynamically Rescale Live Budget
  const handleUpdateSalary = (newSalary: number) => {
    if (checkReadOnlyGuard("Updating monthly salary")) return;

    setUserProfile((prev) => {
      const updated = { ...prev, monthlySalary: newSalary };
      saveUserProfileToFirestore(firebaseUserId, updated).catch(console.warn);
      return updated;
    });

    const scaledItems = generateDynamicBudgetFromSalary(newSalary, budgetItems);
    setBudgetItems(scaledItems);
    for (const item of scaledItems) {
      saveBudgetItemToFirestore(firebaseUserId, item).catch(console.warn);
    }

    triggerPushNotification({
      title: "Income & Budget Updated 📈",
      body: `Monthly salary updated to ${formatCurrency(newSalary, currency)}. Category limits scaled proportionally.`,
      category: "budget",
    });
  };

  // Handler: Update Budget Item
  const handleUpdateBudgetItem = (updatedItem: BudgetItem) => {
    if (checkReadOnlyGuard("Updating budget category limit")) return;

    setBudgetItems((prev) => prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)));
    saveBudgetItemToFirestore(firebaseUserId, updatedItem).catch((e) =>
      console.warn("Firebase budget update error:", e)
    );
  };

  // Handler: Add Budget Category
  const handleAddBudgetItem = (newItem: Omit<BudgetItem, "id">) => {
    if (checkReadOnlyGuard("Adding a budget category")) return;
    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}

    const itemWithId: BudgetItem = { ...newItem, id: `budget-${Date.now()}` };
    setBudgetItems((prev) => [...prev, itemWithId]);
    saveBudgetItemToFirestore(firebaseUserId, itemWithId).catch((e) =>
      console.warn("Firebase budget add error:", e)
    );
  };

  // Handler: Delete Budget Item
  const handleDeleteBudgetItem = (id: string) => {
    if (checkReadOnlyGuard("Deleting a budget category")) return;

    setBudgetItems((prev) => prev.filter((item) => item.id !== id));
    deleteBudgetItemFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase budget delete error:", e)
    );
  };

  // Handler: Delete Expense (Reverts budget spent + restores account/card balances)
  const handleDeleteExpense = (id: string) => {
    if (checkReadOnlyGuard("Deleting an expense transaction")) return;

    const exp = expenses.find((e) => e.id === id);
    if (exp) {
      // 1. Deduct from budget
      setBudgetItems((prev) =>
        prev.map((item) => {
          if (item.category === exp.category) {
            const updated = { ...item, actual: Math.max(0, item.actual - exp.amount) };
            saveBudgetItemToFirestore(firebaseUserId, updated).catch((e) =>
              console.warn("Firebase budget item sync error:", e)
            );
            return updated;
          }
          return item;
        })
      );

      // 2. Revert account or card balances
      const txType = exp.transactionType || "expense";
      if (txType === "cash_withdrawal" || txType === "loan_payment") {
        setAccounts((prev) =>
          prev.map((acc) => {
            if (acc.id === exp.accountId || (!exp.accountId && prev.length > 0 && acc.id === prev[0].id)) {
              const updated = { ...acc, balance: acc.balance + exp.amount };
              saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
              return updated;
            }
            return acc;
          })
        );
      } else if (txType === "credit_card_payment") {
        setAccounts((prev) =>
          prev.map((acc) => {
            if (acc.id === exp.accountId || (!exp.accountId && prev.length > 0 && acc.id === prev[0].id)) {
              const updated = { ...acc, balance: acc.balance + exp.amount };
              saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
              return updated;
            }
            return acc;
          })
        );
        setCards((prev) =>
          prev.map((card) => {
            if (card.id === exp.targetCardId || (!exp.targetCardId && card.type === "credit")) {
              const updated = { ...card, currentBalance: card.currentBalance + exp.amount };
              saveCardToFirestore(firebaseUserId, updated).catch(console.warn);
              return updated;
            }
            return card;
          })
        );
      } else {
        if (exp.paymentMethod === "Credit Card") {
          setCards((prev) =>
            prev.map((card) => {
              if (card.id === exp.cardId || (!exp.cardId && card.type === "credit")) {
                const updated = { ...card, currentBalance: Math.max(0, card.currentBalance - exp.amount) };
                saveCardToFirestore(firebaseUserId, updated).catch(console.warn);
                return updated;
              }
              return card;
            })
          );
        } else {
          // Restore money to target account or primary account
          setAccounts((prev) => {
            if (prev.length === 0) return prev;
            const targetId = exp.accountId || prev[0].id;
            return prev.map((acc) => {
              if (acc.id === targetId) {
                const updated = { ...acc, balance: acc.balance + exp.amount };
                saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
                return updated;
              }
              return acc;
            });
          });
        }
      }
    }
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    deleteExpenseFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase expense delete error:", e)
    );
  };

  // Handler: Cards
  const handleAddCard = (newCard: Omit<PaymentCard, "id">) => {
    if (checkReadOnlyGuard("Linking a payment card")) return;
    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}

    const cardWithId: PaymentCard = { ...newCard, id: `card-${Date.now()}` };
    setCards((prev) => [...prev, cardWithId]);
    saveCardToFirestore(firebaseUserId, cardWithId).catch((e) =>
      console.warn("Firebase card add error:", e)
    );
  };
  const handleDeleteCard = (id: string) => {
    if (checkReadOnlyGuard("Deleting a payment card")) return;

    setCards((prev) => prev.filter((c) => c.id !== id));
    deleteCardFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase card delete error:", e)
    );
  };

  // Handler: Accounts
  const handleAddAccount = (newAcc: Omit<BankAccount, "id">) => {
    if (checkReadOnlyGuard("Adding a bank account")) return;
    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}

    const accWithId: BankAccount = { ...newAcc, id: `acc-${Date.now()}` };
    setAccounts((prev) => [...prev, accWithId]);
    saveAccountToFirestore(firebaseUserId, accWithId).catch((e) =>
      console.warn("Firebase account add error:", e)
    );
  };
  const handleDeleteAccount = (id: string) => {
    if (checkReadOnlyGuard("Deleting a bank account")) return;

    setAccounts((prev) => prev.filter((a) => a.id !== id));
    deleteAccountFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase account delete error:", e)
    );
  };
  const handleUpdateAccount = (updatedAcc: BankAccount) => {
    if (checkReadOnlyGuard("Updating a bank account")) return;

    setAccounts((prev) =>
      prev.map((a) => (a.id === updatedAcc.id ? updatedAcc : a))
    );
    saveAccountToFirestore(firebaseUserId, updatedAcc).catch((e) =>
      console.warn("Firebase account update error:", e)
    );
    triggerPushNotification({
      title: "Account Balance Updated 💳",
      body: `${updatedAcc.name} balance updated to ${formatCurrency(updatedAcc.balance, currency)}.`,
      category: "budget",
    });
  };

  // Handler: Incomes
  const handleAddIncome = (newIncome: Omit<IncomeRecord, "id">, creditAccountId?: string) => {
    if (checkReadOnlyGuard("Logging an income stream")) return;
    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}

    const incomeWithId: IncomeRecord = { ...newIncome, id: `inc-${Date.now()}` };
    setIncomes((prev) => [incomeWithId, ...prev]);
    saveIncomeToFirestore(firebaseUserId, incomeWithId).catch((e) =>
      console.warn("Firebase income add error:", e)
    );

    // If creditAccountId specified or destinationAccountId set, deposit money into account or card
    // Fall back to primary bank account if accounts exist
    const targetAccountId = creditAccountId || newIncome.destinationAccountId || (accounts.length > 0 ? accounts[0].id : undefined);
    if (targetAccountId) {
      const targetCard = cards.find((c) => c.id === targetAccountId);
      if (targetCard) {
        // Crediting a card: debit cards gain balance, credit cards reduce outstanding dues
        setCards((prev) =>
          prev.map((card) => {
            if (card.id === targetAccountId) {
              const updated = {
                ...card,
                currentBalance:
                  card.cardType === "Credit"
                    ? Math.max(0, card.currentBalance - newIncome.amount)
                    : card.currentBalance + newIncome.amount,
              };
              saveCardToFirestore(firebaseUserId, updated).catch(console.warn);
              return updated;
            }
            return card;
          })
        );
      } else {
        setAccounts((prev) =>
          prev.map((acc) => {
            if (acc.id === targetAccountId) {
              const updated = { ...acc, balance: acc.balance + newIncome.amount };
              saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
              return updated;
            }
            return acc;
          })
        );
      }
    }

    triggerPushNotification({
      title: "Income Stream Logged 💵",
      body: `${formatCurrency(newIncome.amount, currency)} added from ${newIncome.sourceName}.`,
      category: "salary",
    });
  };

  // Handler: Receive an existing income stream again (credits account, logs a dated income record)
  const handleReceiveIncomeAgain = (income: IncomeRecord, amount: number, targetAccountId: string) => {
    if (checkReadOnlyGuard("Recording income stream deposit")) return;
    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}

    const today = new Date().toISOString().split("T")[0];
    const receivedRecord: IncomeRecord = {
      ...income,
      id: `inc-${Date.now()}`,
      amount,
      date: today,
      receivedDate: today,
    };
    setIncomes((prev) => [receivedRecord, ...prev]);
    saveIncomeToFirestore(firebaseUserId, receivedRecord).catch((e) =>
      console.warn("Firebase income add error:", e)
    );

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === targetAccountId) {
          const updated = { ...acc, balance: acc.balance + amount };
          saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
          return updated;
        }
        return acc;
      })
    );

    triggerPushNotification({
      title: "Income Received 💰",
      body: `${formatCurrency(amount, currency)} from ${income.sourceName} credited to your account.`,
      category: "salary",
    });
  };

  const handleDeleteIncome = (id: string) => {
    if (checkReadOnlyGuard("Deleting an income stream")) return;

    const inc = incomes.find((i) => i.id === id);
    if (inc) {
      const targetAccountId = inc.destinationAccountId || (accounts.length > 0 ? accounts[0].id : undefined);
      if (targetAccountId) {
        const targetCard = cards.find((c) => c.id === targetAccountId);
        if (targetCard) {
          setCards((prev) =>
            prev.map((card) => {
              if (card.id === targetAccountId) {
                const updated = {
                  ...card,
                  currentBalance:
                    card.cardType === "Credit"
                      ? card.currentBalance + inc.amount
                      : Math.max(0, card.currentBalance - inc.amount),
                };
                saveCardToFirestore(firebaseUserId, updated).catch(console.warn);
                return updated;
              }
              return card;
            })
          );
        } else {
          setAccounts((prev) =>
            prev.map((acc) => {
              if (acc.id === targetAccountId) {
                const updated = { ...acc, balance: Math.max(0, acc.balance - inc.amount) };
                saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
                return updated;
              }
              return acc;
            })
          );
        }
      }
    }

    setIncomes((prev) => prev.filter((i) => i.id !== id));
    deleteIncomeFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase income delete error:", e)
    );
  };

  // Handler: Bank Loans
  const handleAddBankLoan = (newLoan: Omit<BankLoan, "id">) => {
    if (checkReadOnlyGuard("Adding a bank loan obligation")) return;
    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}

    const loanWithId: BankLoan = { ...newLoan, id: `loan-${Date.now()}` };
    setBankLoans((prev) => [...prev, loanWithId]);
    saveLoanToFirestore(firebaseUserId, loanWithId).catch((e) =>
      console.warn("Firebase loan add error:", e)
    );
  };

  const handleDeleteBankLoan = (id: string) => {
    if (checkReadOnlyGuard("Deleting a bank loan record")) return;

    setBankLoans((prev) => prev.filter((l) => l.id !== id));
    deleteLoanFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase loan delete error:", e)
    );
  };

  const handlePayLoanEmi = (loanId: string, amount: number, sourceAccountId: string) => {
    if (checkReadOnlyGuard("Paying loan EMI")) return;

    // 1. Deduct amount from bank account
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === sourceAccountId) {
          const updated = { ...acc, balance: Math.max(0, acc.balance - amount) };
          saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
          return updated;
        }
        return acc;
      })
    );

    // 2. Reduce loan outstanding balance
    let loanTitle = "Bank Loan";
    setBankLoans((prev) =>
      prev.map((loan) => {
        if (loan.id === loanId) {
          loanTitle = loan.loanName;
          const newBalance = Math.max(0, loan.outstandingBalance - amount);
          const updated: BankLoan = {
            ...loan,
            outstandingBalance: newBalance,
            status: newBalance <= 0 ? "Paid Off" : "Active",
            tenureMonthsRemaining: Math.max(0, loan.tenureMonthsRemaining - 1),
          };
          saveLoanToFirestore(firebaseUserId, updated).catch(console.warn);
          return updated;
        }
        return loan;
      })
    );

    // 3. Log a loan_payment expense
    const emiExpense: ExpenseRecord = {
      id: `exp-${Date.now()}`,
      merchantName: loanTitle,
      amount,
      date: new Date().toISOString().split("T")[0],
      category: "Other",
      paymentMethod: "Net Banking",
      transactionType: "loan_payment",
      accountId: sourceAccountId,
      loanName: loanTitle,
      notes: `Monthly EMI settlement for ${loanTitle}`,
    };
    setExpenses((prev) => [emiExpense, ...prev]);
    saveExpenseToFirestore(firebaseUserId, emiExpense).catch(console.warn);

    triggerPushNotification({
      title: "Loan EMI Settled 🏛️",
      body: `${formatCurrency(amount, currency)} paid toward ${loanTitle}.`,
      category: "budget",
    });
  };

  // Handler: Money Lent to Others ("I Give Others" / Receivables)
  const handleAddMoneyLent = (newRecord: Omit<MoneyLentRecord, "id">, sourceAccountId?: string) => {
    if (checkReadOnlyGuard("Recording personal money lent")) return;
    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}

    const recordWithId: MoneyLentRecord = { ...newRecord, id: `lent-${Date.now()}` };
    setMoneyLent((prev) => [recordWithId, ...prev]);
    saveMoneyLentToFirestore(firebaseUserId, recordWithId).catch((e) =>
      console.warn("Firebase money lent add error:", e)
    );

    // If sourceAccountId specified, deduct from bank balance
    if (sourceAccountId) {
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id === sourceAccountId) {
            const updated = { ...acc, balance: Math.max(0, acc.balance - newRecord.amountLent) };
            saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
            return updated;
          }
          return acc;
        })
      );
    }

    triggerPushNotification({
      title: "Personal Loan Lent 🤝",
      body: `${formatCurrency(newRecord.amountLent, currency)} lent to ${newRecord.borrowerName}.`,
      category: "budget",
    });
  };

  const handleDeleteMoneyLent = (id: string) => {
    if (checkReadOnlyGuard("Deleting money lent record")) return;

    setMoneyLent((prev) => prev.filter((m) => m.id !== id));
    deleteMoneyLentFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase money lent delete error:", e)
    );
  };

  const handleRecordLentRepayment = (
    recordId: string,
    repaymentAmount: number,
    destinationAccountId: string
  ) => {
    if (checkReadOnlyGuard("Recording loan repayment")) return;

    let borrowerName = "Borrower";
    setMoneyLent((prev) =>
      prev.map((record) => {
        if (record.id === recordId) {
          borrowerName = record.borrowerName;
          const newAmountRepaid = record.amountRepaid + repaymentAmount;
          const newRemaining = Math.max(0, record.remainingBalance - repaymentAmount);
          const newStatus = newRemaining === 0 ? "Settled" : "Partially Repaid";
          const repaymentObj = {
            id: `rep-${Date.now()}`,
            amount: repaymentAmount,
            date: new Date().toISOString().split("T")[0],
            destinationAccountId,
            notes: `Repayment received from ${record.borrowerName}`,
          };
          const updated: MoneyLentRecord = {
            ...record,
            amountRepaid: newAmountRepaid,
            remainingBalance: newRemaining,
            status: newStatus,
            repayments: [...(record.repayments || []), repaymentObj],
          };
          saveMoneyLentToFirestore(firebaseUserId, updated).catch(console.warn);
          return updated;
        }
        return record;
      })
    );

    // Deposit funds into user's bank account
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === destinationAccountId) {
          const updated = { ...acc, balance: acc.balance + repaymentAmount };
          saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
          return updated;
        }
        return acc;
      })
    );

    triggerPushNotification({
      title: "Loan Repayment Recovered! 💰",
      body: `Received ${formatCurrency(repaymentAmount, currency)} from ${borrowerName} deposited into bank account.`,
      category: "salary",
    });
  };

  const handlePayCreditCardBill = (cardId: string, amount: number, sourceAccountId: string) => {
    if (checkReadOnlyGuard("Paying credit card bill")) return;

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === sourceAccountId) {
          const updated = { ...acc, balance: Math.max(0, acc.balance - amount) };
          saveAccountToFirestore(firebaseUserId, updated).catch(console.warn);
          return updated;
        }
        return acc;
      })
    );

    let cardName = "Credit Card";
    setCards((prev) =>
      prev.map((card) => {
        if (card.id === cardId) {
          cardName = card.name;
          const updated = { ...card, currentBalance: Math.max(0, card.currentBalance - amount) };
          saveCardToFirestore(firebaseUserId, updated).catch(console.warn);
          return updated;
        }
        return card;
      })
    );

    const billExpense: ExpenseRecord = {
      id: `exp-${Date.now()}`,
      merchantName: `Credit Card Bill - ${cardName}`,
      amount,
      date: new Date().toISOString().split("T")[0],
      category: "Other",
      paymentMethod: "Net Banking",
      transactionType: "credit_card_payment",
      accountId: sourceAccountId,
      targetCardId: cardId,
      notes: `Payment towards ${cardName}`,
    };
    setExpenses((prev) => [billExpense, ...prev]);
    saveExpenseToFirestore(firebaseUserId, billExpense).catch(console.warn);

    triggerPushNotification({
      title: "Credit Card Bill Paid 💳",
      body: `${formatCurrency(amount, currency)} paid toward ${cardName}.`,
      category: "budget",
    });
  };

  // Automated Date-Based Recurring Rules Ledger Processing Engine
  const runAutoLogRecurringCheck = (
    currentRules: RecurringTransactionRule[],
    isManualTrigger: boolean = false
  ) => {
    const today = formatDate(new Date());
    const result = processDueRecurringRules(currentRules, today);

    if (result.createdExpenses.length === 0 && result.createdIncomes.length === 0) {
      if (isManualTrigger) {
        triggerPushNotification({
          title: "Recurring Rules Checked 📅",
          body: "All active recurring rules are up to date. None are due today.",
          category: "budget",
        });
      }
      return;
    }

    // Process all created expenses into live ledger & budgets
    for (const exp of result.createdExpenses) {
      handleAddExpense(exp);
    }

    // Process all created incomes into live ledger & accounts
    for (const inc of result.createdIncomes) {
      handleAddIncome(inc);
    }

    // Update rules in state and Firestore
    setRecurringRules(result.updatedRules);
    for (const rule of result.updatedRules) {
      saveRecurringRuleToFirestore(firebaseUserId, rule).catch(console.warn);
    }

    // Add to execution records
    setRecurringLogs((prev) => [...result.executionRecords, ...prev]);

    const totalLogged = result.createdExpenses.length + result.createdIncomes.length;
    triggerPushNotification({
      title: "🤖 Automated Recurring Rules Executed!",
      body: `${totalLogged} scheduled transaction${totalLogged > 1 ? "s" : ""} automatically recorded in your ledger.`,
      category: "budget",
    });
  };

  // Run auto-check on startup once after rules are loaded
  const autoCheckedDateRef = React.useRef<string>("");
  useEffect(() => {
    const today = formatDate(new Date());
    if (recurringRules.length > 0 && autoCheckedDateRef.current !== today) {
      autoCheckedDateRef.current = today;
      runAutoLogRecurringCheck(recurringRules, false);
    }
  }, [recurringRules]);

  // Handler: Add Recurring Rule
  const handleAddRecurringRule = (
    newRuleData: Omit<RecurringTransactionRule, "id" | "createdAt" | "totalLoggedCount">
  ) => {
    if (checkReadOnlyGuard("Creating a recurring schedule rule")) return;
    try {
      localStorage.removeItem("voultix_data_cleared");
    } catch {}
    const newRule: RecurringTransactionRule = {
      ...newRuleData,
      id: `rec-${Date.now()}`,
      createdAt: new Date().toISOString(),
      totalLoggedCount: 0,
    };
    setRecurringRules((prev) => [newRule, ...prev]);
    saveRecurringRuleToFirestore(firebaseUserId, newRule).catch(console.warn);

    triggerPushNotification({
      title: "Recurring Schedule Created 🔁",
      body: `"${newRule.name}" scheduled. Auto-logging next due on ${newRule.nextDueDate}.`,
      category: "budget",
    });
  };

  // Handler: Update Recurring Rule
  const handleUpdateRecurringRule = (updatedRule: RecurringTransactionRule) => {
    if (checkReadOnlyGuard("Updating a recurring schedule rule")) return;
    setRecurringRules((prev) => prev.map((r) => (r.id === updatedRule.id ? updatedRule : r)));
    saveRecurringRuleToFirestore(firebaseUserId, updatedRule).catch(console.warn);
  };

  // Handler: Delete Recurring Rule
  const handleDeleteRecurringRule = (ruleId: string) => {
    if (checkReadOnlyGuard("Deleting a recurring schedule rule")) return;
    setRecurringRules((prev) => prev.filter((r) => r.id !== ruleId));
    deleteRecurringRuleFromFirestore(firebaseUserId, ruleId).catch(console.warn);
  };

  // Handler: Toggle Active / Pause Recurring Rule
  const handleToggleRecurringRuleActive = (ruleId: string) => {
    if (checkReadOnlyGuard("Toggling recurring schedule state")) return;
    setRecurringRules((prev) =>
      prev.map((r) => {
        if (r.id === ruleId) {
          const updated = { ...r, isActive: !r.isActive };
          saveRecurringRuleToFirestore(firebaseUserId, updated).catch(console.warn);
          return updated;
        }
        return r;
      })
    );
  };

  // Handler: Manual Immediate Run of a Recurring Rule
  const handleManualExecuteRecurringRule = (rule: RecurringTransactionRule) => {
    if (checkReadOnlyGuard("Executing recurring transaction now")) return;
    const today = formatDate(new Date());

    if (rule.type === "expense") {
      handleAddExpense({
        date: today,
        merchantName: rule.name,
        amount: rule.amount,
        category: (rule.category as BudgetCategory) || "Other",
        paymentMethod: rule.paymentMethod || "UPI / Digital Wallet",
        transactionType: "expense",
        accountId: rule.accountId,
        cardId: rule.cardId,
        notes: `Manual run of recurring rule: ${rule.name}`,
      });
    } else {
      handleAddIncome({
        sourceName: rule.name,
        amount: rule.amount,
        date: today,
        receivedDate: today,
        frequency: "Monthly",
        category: (rule.category as IncomeCategory) || "Salary",
        destinationAccountId: rule.accountId,
        isRecurring: true,
        notes: `Manual run of recurring rule: ${rule.name}`,
      });
    }

    const updatedRule: RecurringTransactionRule = {
      ...rule,
      lastLoggedDate: today,
      totalLoggedCount: (rule.totalLoggedCount || 0) + 1,
    };
    setRecurringRules((prev) => prev.map((r) => (r.id === rule.id ? updatedRule : r)));
    saveRecurringRuleToFirestore(firebaseUserId, updatedRule).catch(console.warn);

    const execLog: RecurringExecutionRecord = {
      id: `exec-${Date.now()}`,
      ruleId: rule.id,
      ruleName: rule.name,
      type: rule.type,
      amount: rule.amount,
      category: String(rule.category),
      executedDate: today,
      timestamp: new Date().toISOString(),
      createdRecordId: `manual-${rule.id}`,
      status: "manual_logged",
      notes: `Manual execution on ${today}`,
    };
    setRecurringLogs((prev) => [execLog, ...prev]);
  };

  // Handler: Process Due Rules Now Button
  const handleProcessDueRecurringNow = () => {
    setIsProcessingDueRecurring(true);
    setTimeout(() => {
      runAutoLogRecurringCheck(recurringRules, true);
      setIsProcessingDueRecurring(false);
    }, 500);
  };

  // Handler: Alerts
  const handleDismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };
  const handleMarkAllAlertsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  };

  // Handler: Toggle Vault Lock
  const handleToggleVaultLock = () => {
    if (isVaultUnlocked) {
      setIsVaultUnlocked(false);
      try {
        sessionStorage.setItem("voultix_vault_unlocked", "false");
      } catch {}
      triggerPushNotification({
        title: "Vault Privacy Locked 🔒",
        body: "All balances, income streams, and financial figures are now masked with ••••.",
        category: "budget",
      });
    } else {
      setShowAuthModal(true);
    }
  };

  // Dedicated Admin Route View (URL: /admin)
  if (currentRoute === "admin") {
    return <AdminDashboard onBackToApp={navigateToApp} systemCurrency={currency} />;
  }

  // Root Landing & Marketing Page (URL: /)
  if (currentRoute === "landing") {
    return (
      <>
        <LandingPage
          onLaunchApp={navigateToApp}
          onOpenAuth={() => setShowLoginRegisterModal(true)}
          onOpenAdmin={navigateToAdmin}
          onOpenPushManager={() => setShowPushNotificationModal(true)}
          userProfile={userProfile}
          currentUser={currentUser}
          currency={currency}
          onOpenLanguageModal={() => setShowLanguageModal(true)}
        />
        {/* Modals triggerable from Landing Page */}
        <AuthModal
          isOpen={showLoginRegisterModal}
          onClose={() => setShowLoginRegisterModal(false)}
          currentUser={currentUser}
          userProfile={userProfile}
          onAuthSuccess={handleAuthSuccess}
        />
        <PushNotificationManager
          isOpen={showPushNotificationModal}
          onClose={() => setShowPushNotificationModal(false)}
          currency={currency}
          onNavigateToTab={(tab) => {
            setActiveTab(tab);
            navigateToApp();
          }}
        />
        <LanguageModal
          isOpen={showLanguageModal}
          onClose={() => setShowLanguageModal(false)}
        />
      </>
    );
  }

  // Protected App Route Guard: Non-authenticated users cannot access /app
  if (currentRoute === "app" && !isUserAuthenticated) {
    if (authLoading) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30 animate-pulse mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="text-base font-bold font-display text-slate-900">
            Verifying Voultix Secure Session...
          </div>
          <p className="text-xs text-slate-500 mt-1">Checking authentication vault permissions</p>
        </div>
      );
    }

    return (
      <>
        <LandingPage
          onLaunchApp={() => setShowLoginRegisterModal(true)}
          onOpenAuth={() => setShowLoginRegisterModal(true)}
          onOpenAdmin={navigateToAdmin}
          onOpenPushManager={() => setShowPushNotificationModal(true)}
          userProfile={userProfile}
          currentUser={currentUser}
          currency={currency}
          onOpenLanguageModal={() => setShowLanguageModal(true)}
        />
        <AuthModal
          isOpen={true}
          onClose={() => {
            setShowLoginRegisterModal(false);
            navigateToLanding();
          }}
          currentUser={currentUser}
          userProfile={userProfile}
          onAuthSuccess={handleAuthSuccess}
        />
        <FloatingCalculator currency={currency} />
        <LanguageModal
          isOpen={showLanguageModal}
          onClose={() => setShowLanguageModal(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col antialiased selection:bg-emerald-500 selection:text-white relative">
      {/* Soft Ambient Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-100/30 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-indigo-100/25 rounded-full blur-3xl" />
      </div>

      {/* Offline Status Top Banner (Reads from localForage IndexedDB in Read-Only Mode) */}
      <OfflineStatusBanner
        isOnline={isOnline}
        isSimulatedOffline={isSimulatedOffline}
        onOpenOfflineModal={() => setShowOfflineModal(true)}
        cachedItemsCount={cachedStatsCount}
      />

      {/* Main App Navigation & Security Status */}
      <Navbar
        userProfile={userProfile}
        isVaultUnlocked={isVaultUnlocked}
        onToggleVaultLock={handleToggleVaultLock}
        currency={currency}
        onChangeCurrency={handleConfirmCurrency}
        onOpenCurrencyModal={() => setShowCurrencyModal(true)}
        onOpenLanguageModal={() => setShowLanguageModal(true)}
        onOpenAiAdvisor={() => openAiAdvisorDrawer()}
        onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
        onOpenPushNotifications={() => setShowPushNotificationModal(true)}
        onOpenAuthModal={() => setShowLoginRegisterModal(true)}
        onSignOut={handleSignOut}
        currentUser={currentUser}
        onNavigateToAdmin={navigateToAdmin}
        onNavigateToLanding={navigateToLanding}
        firebaseConnected={firebaseConnected}
        alerts={alerts}
        onOpenAlerts={() => setShowAlertsDrawer(true)}
        cardCount={cards.length}
        accountCount={accounts.length}
        availableBalance={totalAccountBalances}
        activeTab={activeTab}
        setActiveTab={changeTab}
        onResetData={() => setShowResetDataModal(true)}
        isMobileMenuOpen={showMobileMoreSheet}
        onToggleMobileMenu={() => setShowMobileMoreSheet(!showMobileMoreSheet)}
        isOnline={isOnline}
        isSimulatedOffline={isSimulatedOffline}
        isReadOnlyMode={isReadOnlyMode}
        onOpenOfflineModal={() => setShowOfflineModal(true)}
      />

      {/* Real-time Budget Alerts Banner (Positioned beneath Navbar) */}
      <RealTimeAlertsBanner
        alerts={alerts}
        isOpen={showAlertsDrawer}
        onClose={() => setShowAlertsDrawer(false)}
        onDismissAlert={handleDismissAlert}
        onMarkAllAsRead={handleMarkAllAlertsRead}
        onNavigateToBudget={() => {
          changeTab("budget_planner");
          setShowAlertsDrawer(false);
        }}
        onOpenPushManager={() => {
          setShowAlertsDrawer(false);
          setShowPushNotificationModal(true);
        }}
        currency={currency}
      />

      {/* Single system notice slot: vault lock takes priority over the push prompt */}
      {!isVaultUnlocked ? (
        <div className="bg-slate-950/90 text-white backdrop-blur-md py-2 px-3 sm:px-4 text-xs flex items-center justify-between border-b border-slate-800 shadow-inner">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate text-[11px] sm:text-xs">
              <strong>Balances hidden.</strong> <span className="hidden sm:inline">Sensitive amounts are masked with ••••.</span>
            </span>
            <button
              onClick={() => setShowAuthModal(true)}
              className="ml-auto underline text-emerald-400 hover:text-emerald-300 font-bold shrink-0 text-[11px] sm:text-xs cursor-pointer"
            >
              Verify to unmask
            </button>
          </div>
        </div>
      ) : showPushPromptBanner && pushPermission === "default" ? (
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-3 sm:px-4 py-2.5 text-xs border-b border-indigo-500/30 shadow-sm animate-fadeIn">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <BellRing className="w-3.5 h-3.5" />
              </div>
              <div className="text-xs truncate">
                <span className="font-bold text-white">Get push alerts:</span>
                <span className="text-slate-300 ml-1.5 hidden md:inline">
                  Budget limits, salary deposits and loan reminders on this device.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                id="banner-enable-push-btn"
                onClick={handleEnablePushFromPrompt}
                className="px-3 sm:px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer text-xs"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Enable</span>
              </button>
              <button
                type="button"
                id="banner-dismiss-push-btn"
                onClick={handleDismissPushPrompt}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-28 md:pb-8">
        {/* Tab 1: Overview Dashboard & Financial Health */}
        {activeTab === "overview" && (
          <ExecutiveOverviewHub
            userProfile={userProfile}
            metrics={calculatedMetrics}
            budgetItems={budgetItems}
            expenses={expenses}
            cards={cards}
            accounts={accounts}
            incomes={incomes}
            loans={bankLoans}
            moneyLent={moneyLent}
            recurringRules={recurringRules}
            currency={currency}
            isVaultUnlocked={isVaultUnlocked}
            onOpenAdvisor={() => openAiAdvisorDrawer()}
            onOpenCardsAccounts={() => changeTab("accounts")}
            onNavigateToTab={(tab) => changeTab(tab)}
            onAddManualExpense={handleAddExpense}
            onAddIncome={handleAddIncome}
            categories={budgetCategories.length > 0 ? budgetCategories : DEFAULT_CATEGORIES}
            onTransferCategoryFunds={handleTransferCategoryFunds}
            onUpdateAccount={handleUpdateAccount}
          />
        )}

        {/* Tab: Recurring Transactions & Automated Rules */}
        {activeTab === "recurring" && (
          <RecurringTransactions
            recurringRules={recurringRules}
            executionLogs={recurringLogs}
            currency={currency}
            isVaultUnlocked={isVaultUnlocked}
            categories={budgetCategories.length > 0 ? budgetCategories : DEFAULT_CATEGORIES}
            incomeCategories={DEFAULT_INCOME_CATEGORIES}
            accounts={accounts}
            cards={cards}
            onAddRule={handleAddRecurringRule}
            onUpdateRule={handleUpdateRecurringRule}
            onDeleteRule={handleDeleteRecurringRule}
            onToggleRuleActive={handleToggleRecurringRuleActive}
            onManualExecuteRule={handleManualExecuteRecurringRule}
            onProcessDueNow={handleProcessDueRecurringNow}
            isProcessingDue={isProcessingDueRecurring}
          />
        )}

        {/* Tab 2: Life Incomes & Inflow Intelligence */}
        {activeTab === "income" && (
          <IncomeTracker
            incomes={incomes}
            accounts={accounts}
            currency={currency}
            isVaultUnlocked={isVaultUnlocked}
            onAddIncome={handleAddIncome}
            onDeleteIncome={handleDeleteIncome}
            onReceiveIncomeAgain={handleReceiveIncomeAgain}
            onNavigateToRecurring={() => changeTab("recurring")}
          />
        )}

        {/* Tab 3: Liabilities, Bank Loans & Money Lent to Others */}
        {activeTab === "loans" && (
          <LoansAndDebtHub
            loans={bankLoans}
            moneyLent={moneyLent}
            cards={cards}
            accounts={accounts}
            currency={currency}
            isVaultUnlocked={isVaultUnlocked}
            onAddBankLoan={handleAddBankLoan}
            onDeleteBankLoan={handleDeleteBankLoan}
            onPayLoanEmi={handlePayLoanEmi}
            onAddMoneyLent={handleAddMoneyLent}
            onDeleteMoneyLent={handleDeleteMoneyLent}
            onRecordLentRepayment={handleRecordLentRepayment}
            onPayCreditCardBill={handlePayCreditCardBill}
          />
        )}

        {/* Tab 4: AI Income Allocation & Safe Daily Spending Guide */}
        {activeTab === "ai_guide" && (
          <AiIncomeExpenseGuide
            userProfile={userProfile}
            metrics={calculatedMetrics}
            budgetItems={budgetItems}
            expenses={expenses}
            loans={bankLoans}
            moneyLent={moneyLent}
            cards={cards}
            incomes={incomes}
            accounts={accounts}
            currency={currency}
            isVaultUnlocked={isVaultUnlocked}
            onOpenAdvisorDrawer={(prompt) => openAiAdvisorDrawer(prompt)}
            onApplyBlueprintToBudget={handleApplyBlueprintToBudget}
            onNavigateToTab={(tab) => changeTab(tab)}
          />
        )}

        {/* Tab 5: Dedicated Receipt OCR Scanner */}
        {activeTab === "ocr_scanner" && (
          <div>
            <ReceiptScannerOCR
              currency={currency}
              onAddExpense={handleAddExpense}
              onAddIncome={handleAddIncome}
              categories={budgetCategories.length > 0 ? budgetCategories : DEFAULT_CATEGORIES}
              incomeCategories={DEFAULT_INCOME_CATEGORIES}
              bankAccounts={accounts}
              cards={cards}
              budgetItems={budgetItems}
              onTransferCategoryFunds={handleTransferCategoryFunds}
            />

            {/* Recent Daily Scans Log */}
            <DailyExpensesLog
              expenses={expenses}
              incomes={incomes}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              onDeleteExpense={handleDeleteExpense}
              onAddManualExpense={handleAddExpense}
              onAddIncome={handleAddIncome}
              onDeleteIncome={handleDeleteIncome}
              onOpenOcrScanner={() => changeTab("ocr_scanner")}
              categories={budgetCategories.length > 0 ? budgetCategories : DEFAULT_CATEGORIES}
              bankAccounts={accounts}
              cards={cards}
              userTier={userProfile.subscriptionTier || "free"}
              budgetItems={budgetItems}
              onTransferCategoryFunds={handleTransferCategoryFunds}
            />
          </div>
        )}

        {/* Tab 6: Monthly Budget Planner & Category Alerts */}
        {activeTab === "budget_planner" && (
          <div>
            <BudgetPlanner
              budgetItems={budgetItems}
              salary={effectiveMonthlyIncome}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              onUpdateBudgetItem={handleUpdateBudgetItem}
              onAddBudgetItem={handleAddBudgetItem}
              onDeleteBudgetItem={handleDeleteBudgetItem}
              onTransferCategoryFunds={handleTransferCategoryFunds}
              onOpenMonthEndSweep={() => setShowMonthEndSweepModal(true)}
            />

            {/* Salary Breakdown Formula */}
            <SalaryAllocationRule
              currentSalary={effectiveMonthlyIncome}
              currency={currency}
              budgetItems={budgetItems}
              isVaultUnlocked={isVaultUnlocked}
              onUpdateSalary={handleUpdateSalary}
            />
          </div>
        )}

        {/* Tab 7: Daily Activity & Cash Flow Log */}
        {activeTab === "daily_expenses" && (
          <div>
            <DailyExpensesLog
              expenses={expenses}
              incomes={incomes}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              onDeleteExpense={handleDeleteExpense}
              onAddManualExpense={handleAddExpense}
              onAddIncome={handleAddIncome}
              onDeleteIncome={handleDeleteIncome}
              onOpenOcrScanner={() => changeTab("ocr_scanner")}
              categories={budgetCategories.length > 0 ? budgetCategories : DEFAULT_CATEGORIES}
              bankAccounts={accounts}
              cards={cards}
              userTier={userProfile.subscriptionTier || "free"}
              budgetItems={budgetItems}
              onTransferCategoryFunds={handleTransferCategoryFunds}
            />
          </div>
        )}

        {/* Tab 8: Visual Analytics */}
        {activeTab === "analytics" && (
          <div>
            <VisualAnalytics
              budgetItems={budgetItems}
              expenses={expenses}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              monthlySalary={effectiveMonthlyIncome}
              userTier={userProfile.subscriptionTier || "free"}
              onApplyDistribution={handleApplyRebalancedDistribution}
              onNavigateToBudget={() => changeTab("budget_planner")}
            />
          </div>
        )}

        {/* Tab 9: Cards & Accounts Portfolio */}
        {activeTab === "accounts" && (
          <div>
            <CardsAndAccounts
              cards={cards}
              accounts={accounts}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              onAddCard={handleAddCard}
              onDeleteCard={handleDeleteCard}
              onAddAccount={handleAddAccount}
              onDeleteAccount={handleDeleteAccount}
              onUpdateAccount={handleUpdateAccount}
            />
          </div>
        )}

        {/* Tab 10: AI Investment Advisor */}
        {activeTab === "investment" && (
          <div>
            <InvestmentAdvisor
              metrics={calculatedMetrics}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              budgetItems={budgetItems}
            />
          </div>
        )}
      </main>

      {/* Floating Action Launcher for AI Expense & Investment Advisor (Desktop & Tablet) */}
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-2">
        <button
          type="button"
          id="floating-ai-guide-btn"
          onClick={() => openAiAdvisorDrawer()}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-800 text-white shadow-xl hover:shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-all border border-indigo-400/30 font-bold text-xs"
        >
          <Sparkles className="w-4 h-4 text-emerald-300" />
          <span>Ask AI</span>
        </button>
      </div>

      {/* Floating Financial Calculator (Desktop & Mobile) */}
      <FloatingCalculator currency={currency} />

      {/* Native Mobile Bottom App Navigation Bar (Mobile Screens < md) */}
      <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-2xl border-t border-slate-200/90 pb-safe shadow-[0_-4px_30px_rgba(0,0,0,0.09)]">
        <div className="grid grid-cols-5 h-16 items-center px-2">
          {/* Tab 1: Overview / Home */}
          <button
            type="button"
            id="mobile-bottom-tab-overview"
            onClick={() => {
              changeTab("overview");
              setShowMobileMoreSheet(false);
            }}
            className={`flex flex-col items-center justify-center py-1 transition-all active:scale-90 cursor-pointer ${
              activeTab === "overview" && !showMobileMoreSheet
                ? "text-emerald-600 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">Home</span>
            {activeTab === "overview" && !showMobileMoreSheet && (
              <span className="w-4 h-0.5 rounded-full bg-emerald-600 mt-0.5 animate-in fade-in" />
            )}
          </button>

          {/* Tab 2: Daily Activity (Expenses & Incomes) */}
          <button
            type="button"
            id="mobile-bottom-tab-activity"
            onClick={() => {
              changeTab("daily_expenses");
              setShowMobileMoreSheet(false);
            }}
            className={`flex flex-col items-center justify-center py-1 transition-all active:scale-90 cursor-pointer ${
              activeTab === "daily_expenses" && !showMobileMoreSheet
                ? "text-emerald-600 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <Receipt className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">Activity</span>
            {activeTab === "daily_expenses" && !showMobileMoreSheet && (
              <span className="w-4 h-0.5 rounded-full bg-emerald-600 mt-0.5 animate-in fade-in" />
            )}
          </button>

          {/* Center Hero Tab: OCR Scanner */}
          <div className="flex justify-center -mt-6">
            <button
              type="button"
              id="mobile-bottom-tab-scan"
              onClick={() => {
                changeTab("ocr_scanner");
                setShowMobileMoreSheet(false);
              }}
              className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-400 text-white flex items-center justify-center shadow-lg shadow-emerald-600/40 border-[3px] border-white active:scale-90 transition-transform cursor-pointer"
              title="Scan Receipt with Gemini OCR"
            >
              <Camera className="w-6 h-6" />
            </button>
          </div>

          {/* Tab 3: Monthly Budget Planner */}
          <button
            type="button"
            id="mobile-bottom-tab-budget"
            onClick={() => {
              changeTab("budget_planner");
              setShowMobileMoreSheet(false);
            }}
            className={`flex flex-col items-center justify-center py-1 transition-all active:scale-90 cursor-pointer ${
              activeTab === "budget_planner" && !showMobileMoreSheet
                ? "text-emerald-600 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <Wallet className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">Budget</span>
            {activeTab === "budget_planner" && !showMobileMoreSheet && (
              <span className="w-4 h-0.5 rounded-full bg-emerald-600 mt-0.5 animate-in fade-in" />
            )}
          </button>

          {/* Tab 4: More Tools / Hub */}
          <button
            type="button"
            id="mobile-bottom-tab-more"
            onClick={() => setShowMobileMoreSheet(!showMobileMoreSheet)}
            className={`flex flex-col items-center justify-center py-1 transition-all active:scale-90 cursor-pointer relative ${
              showMobileMoreSheet || (activeTab !== "overview" && activeTab !== "daily_expenses" && activeTab !== "budget_planner" && activeTab !== "ocr_scanner")
                ? "text-emerald-600 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">Hubs</span>
            {(showMobileMoreSheet || (activeTab !== "overview" && activeTab !== "daily_expenses" && activeTab !== "budget_planner" && activeTab !== "ocr_scanner")) && (
              <span className="w-4 h-0.5 rounded-full bg-emerald-600 mt-0.5 animate-in fade-in" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer / Menu (Mobile Screens < md) */}
      {showMobileMoreSheet && (
        <div 
          className="md:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex flex-col justify-end animate-in fade-in duration-200"
          onClick={() => setShowMobileMoreSheet(false)}
        >
          <div
            className="bg-white rounded-t-3xl border-t border-slate-200 p-4 sm:p-5 pb-safe shadow-2xl max-h-[88dvh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Grab bar */}
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto" />

            {/* Header with Title and Close Button */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 font-display">Navigation & Tools</h3>
                  <p className="text-[10px] text-slate-400">Quick access to all 10 Voultix hubs</p>
                </div>
              </div>
              <button
                type="button"
                id="close-mobile-menu-btn"
                onClick={() => setShowMobileMoreSheet(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
                aria-label="Close Menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Available Balance Executive Summary Card */}
            <div className="p-3 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl text-white shadow-sm border border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Available Portfolio Balance
                </span>
                <button
                  type="button"
                  onClick={handleToggleVaultLock}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800/90 text-[10px] font-bold text-slate-300 hover:text-white border border-slate-700/60 cursor-pointer"
                >
                  {isVaultUnlocked ? (
                    <>
                      <Unlock className="w-3 h-3 text-emerald-400" />
                      <span>Unlocked</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3 text-amber-400" />
                      <span>Masked</span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex items-baseline justify-between">
                <div className="text-xl font-extrabold font-display tracking-tight text-emerald-400">
                  {isVaultUnlocked ? formatCurrency(totalAccountBalances, currency) : "••••••••"}
                </div>
                <div className="text-[11px] text-slate-300 flex items-center gap-2">
                  <span>{cards.length} cards</span>
                  <span>•</span>
                  <span>{accounts.length} accounts</span>
                </div>
              </div>
            </div>

            {/* Section 1: Everyday Essentials (5 Primary Tabs) */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Everyday Essentials
              </div>
              <div className="grid grid-cols-2 gap-2">
                {/* 1. Overview */}
                <button
                  type="button"
                  id="mobile-drawer-tab-overview"
                  onClick={() => {
                    changeTab("overview");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                    activeTab === "overview"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Dashboard</div>
                    <div className="text-[9px] text-slate-400 truncate">Financial Overview</div>
                  </div>
                </button>

                {/* 2. Daily Activity */}
                <button
                  type="button"
                  id="mobile-drawer-tab-daily"
                  onClick={() => {
                    changeTab("daily_expenses");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                    activeTab === "daily_expenses"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <Receipt className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Daily Activity</div>
                    <div className="text-[9px] text-slate-400 truncate">Expenses & Incomes</div>
                  </div>
                </button>

                {/* 3. Budget Planner */}
                <button
                  type="button"
                  id="mobile-drawer-tab-budget"
                  onClick={() => {
                    changeTab("budget_planner");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                    activeTab === "budget_planner"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <Wallet className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Budget Planner</div>
                    <div className="text-[9px] text-slate-400 truncate">Monthly Limits</div>
                  </div>
                </button>

                {/* 4. Accounts & Cards */}
                <button
                  type="button"
                  id="mobile-drawer-tab-accounts"
                  onClick={() => {
                    changeTab("accounts");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                    activeTab === "accounts"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <Landmark className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Accounts & Cards</div>
                    <div className="text-[9px] text-slate-400 truncate">Portfolio & Banks</div>
                  </div>
                </button>

                {/* 5. Scan Receipt (Spans full width for emphasis) */}
                <button
                  type="button"
                  id="mobile-drawer-tab-ocr"
                  onClick={() => {
                    changeTab("ocr_scanner");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`col-span-2 p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "ocr_scanner"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">Receipt OCR Scanner</div>
                      <div className="text-[9px] text-slate-400">Instant AI receipt digitization</div>
                    </div>
                  </div>
                  <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200">
                    AI Auto
                  </span>
                </button>
              </div>
            </div>

            {/* Section 2: Wealth & Advanced Intelligence (5 Secondary Tabs) */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Wealth & Advanced Intelligence
              </div>
              <div className="grid grid-cols-2 gap-2">
                {/* Recurring Rules Hub */}
                <button
                  type="button"
                  id="mobile-drawer-recurring-btn"
                  onClick={() => {
                    changeTab("recurring");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                    activeTab === "recurring"
                      ? "bg-indigo-50 border-indigo-300 text-indigo-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <Repeat className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Recurring Rules</div>
                    <div className="text-[9px] text-slate-400 truncate">Automated Schedules</div>
                  </div>
                </button>

                {/* 6. Income Hub */}
                <button
                  type="button"
                  id="mobile-drawer-income-btn"
                  onClick={() => {
                    changeTab("income");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                    activeTab === "income"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <TrendingUp className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Income Hub</div>
                    <div className="text-[9px] text-slate-400 truncate">Salary & Inflows</div>
                  </div>
                </button>

                {/* 7. Loans & Lent */}
                <button
                  type="button"
                  id="mobile-drawer-loans-btn"
                  onClick={() => {
                    changeTab("loans");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                    activeTab === "loans"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <HandCoins className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Loans & Lent</div>
                    <div className="text-[9px] text-slate-400 truncate">EMI & Debts</div>
                  </div>
                </button>

                {/* 8. AI Spending Guide */}
                <button
                  type="button"
                  id="mobile-drawer-ai-guide-btn"
                  onClick={() => {
                    changeTab("ai_guide");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                    activeTab === "ai_guide"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <Compass className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Spending Guide</div>
                    <div className="text-[9px] text-slate-400 truncate">50/30/20 Rule</div>
                  </div>
                </button>

                {/* 9. Visual Analytics */}
                <button
                  type="button"
                  id="mobile-drawer-tab-analytics"
                  onClick={() => {
                    changeTab("analytics");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                    activeTab === "analytics"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <PieChart className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Visual Analytics</div>
                    <div className="text-[9px] text-slate-400 truncate">Cash Flow Trends</div>
                  </div>
                </button>

                {/* 10. Investment Advisor */}
                <button
                  type="button"
                  id="mobile-drawer-tab-investment"
                  onClick={() => {
                    changeTab("investment");
                    setShowMobileMoreSheet(false);
                  }}
                  className={`col-span-2 p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    activeTab === "investment"
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">AI Investment Advisor</div>
                      <div className="text-[9px] text-slate-400">SIP Calculator & Wealth Blueprint</div>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">
                    Advisor
                  </span>
                </button>
              </div>
            </div>

            {/* Section 3: Quick Settings & Controls */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Quick Tools & Preferences
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    openAiAdvisorDrawer();
                  }}
                  className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/80 text-indigo-950 text-left flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">AI Copilot Chat</div>
                    <div className="text-[9px] text-indigo-600 truncate">Ask Advisor</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setShowPushNotificationModal(true);
                  }}
                  className="p-2.5 rounded-xl border border-slate-200/80 bg-slate-50 text-slate-700 text-left flex items-center gap-2 cursor-pointer"
                >
                  <BellRing className="w-4 h-4 text-slate-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Push Alerts</div>
                    <div className="text-[9px] text-slate-400 truncate">Notification Center</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setShowCurrencyModal(true);
                  }}
                  className="p-2.5 rounded-xl border border-slate-200/80 bg-slate-50 text-slate-700 text-left flex items-center gap-2 cursor-pointer"
                >
                  <Coins className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Currency: {currency}</div>
                    <div className="text-[9px] text-slate-400 truncate">Tap to switch</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setShowResetDataModal(true);
                  }}
                  className="p-2.5 rounded-xl border border-rose-200/80 bg-rose-50/60 text-rose-800 text-left flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-rose-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">Reset Data</div>
                    <div className="text-[9px] text-rose-600 truncate">Clear sample data</div>
                  </div>
                </button>

                {/* IndexedDB Offline Storage Status & Test Controls */}
                <button
                  type="button"
                  id="mobile-drawer-offline-storage-btn"
                  onClick={() => {
                    setShowMobileMoreSheet(false);
                    setShowOfflineModal(true);
                  }}
                  className={`col-span-2 p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    isReadOnlyMode
                      ? "border-amber-300 bg-amber-50 text-amber-900 shadow-2xs"
                      : "border-slate-200/80 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 shadow-2xs ${
                      isReadOnlyMode ? "bg-amber-600 text-white" : "bg-emerald-600 text-white"
                    }`}>
                      {isReadOnlyMode ? <WifiOff className="w-4 h-4" /> : <Database className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold">IndexedDB Offline Storage</div>
                      <div className="text-[9px] text-slate-500">
                        {isReadOnlyMode ? "Read-Only Mode Active · Local Data" : "localForage Cache Active & Synced"}
                      </div>
                    </div>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                    isReadOnlyMode ? "bg-amber-200 text-amber-900" : "bg-emerald-100 text-emerald-800"
                  }`}>
                    {isReadOnlyMode ? "Offline" : "Synced"}
                  </span>
                </button>
              </div>
            </div>

            {/* Footer Links: Admin Portal & Landing Page */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                id="mobile-drawer-admin-btn"
                onClick={() => {
                  setShowMobileMoreSheet(false);
                  navigateToAdmin();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                <Shield className="w-4 h-4 text-indigo-600" />
                <span>Admin Console</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMobileMoreSheet(false);
                  navigateToLanding();
                }}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
              >
                Home Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Expense & Investment Advisor Drawer */}
      <AiExpenseAdvisorDrawer
        isOpen={showAiAdvisorDrawer}
        onClose={() => {
          setAiAdvisorInitialPrompt(undefined);
          setShowAiAdvisorDrawer(false);
        }}
        currency={currency}
        monthlySalary={effectiveMonthlyIncome}
        totalExpenses={calculatedMetrics.monthlyExpenses}
        monthlySavings={calculatedMetrics.monthlySavings}
        budgetItems={budgetItems}
        accounts={accounts}
        loans={bankLoans}
        incomes={incomes}
        cards={cards}
        moneyLent={moneyLent}
        expenses={expenses}
        userId={firebaseUserId}
        userTier={userProfile.subscriptionTier || "free"}
        initialPrompt={aiAdvisorInitialPrompt}
        onUpgradeClick={() => {
          setShowAiAdvisorDrawer(false);
          setShowSubscriptionModal(true);
        }}
      />

      {/* AdMob Full-Screen Interstitial Ad Modal */}
      <AdMobInterstitialModal />

      {/* AdMob Rewarded Video Ad Modal */}
      <AdMobRewardedAdModal />

      {/* Pro Membership / Subscription Modal */}
      <SubscriptionModal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
        userProfile={userProfile}
        onUpdateSubscription={handleUpdateSubscription}
      />

      {/* Month-End Surplus Sweep Optimizer Modal */}
      <MonthEndSweepModal
        isOpen={showMonthEndSweepModal}
        onClose={() => setShowMonthEndSweepModal(false)}
        budgetItems={budgetItems}
        bankAccounts={accounts}
        cards={cards}
        currency={currency}
        onConfirmSweep={handleMonthEndSweep}
      />

      {/* Essential Account Setup Wizard (prompts on register, reset data, or currency edit) */}
      <CurrencySetupModal
        isOpen={showCurrencyModal}
        currentCurrency={currency}
        initialName={userProfile.name}
        monthlySalary={userProfile.monthlySalary}
        onConfirm={handleConfirmCurrency}
        onCompleteSetup={handleConfirmSetup}
        allowClose={userProfile.currencyConfigured}
        onClose={() => setShowCurrencyModal(false)}
      />

      {/* Interface Language Selection Modal */}
      <LanguageModal
        isOpen={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
      />

      {/* Biometric & Uploaded Face Image Auth Modal */}
      <BiometricAuthModal
        isOpen={showAuthModal}
        userProfile={userProfile}
        onAuthenticated={() => {
          setIsVaultUnlocked(true);
          try {
            sessionStorage.setItem("voultix_vault_unlocked", "true");
          } catch {}
          setShowAuthModal(false);
          triggerPushNotification({
            title: "Vault Unlocked 🔓",
            body: "Biometric authentication verified. Sensitive balances are now unmasked.",
            category: "budget",
          });
        }}
        onClose={() => setShowAuthModal(false)}
        onUpdateProfileAvatar={(newAvatarUrl: string) => {
          setUserProfile((prev) => ({
            ...prev,
            avatarUrl: newAvatarUrl,
            faceLoginEnrolled: true,
          }));
        }}
      />

      {/* User Login & Register Modal with Google & Apple Sign-In */}
      <AuthModal
        isOpen={showLoginRegisterModal}
        onClose={() => setShowLoginRegisterModal(false)}
        currentUser={currentUser}
        userProfile={userProfile}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Clear All User Data Confirmation Modal */}
      {showResetDataModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mb-4 mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black font-display text-slate-900 text-center">
              Clear All User Data & Start Fresh?
            </h3>
            <p className="text-xs text-slate-600 mt-2 text-center leading-relaxed">
              This will wipe all existing daily expenses, income streams, payment cards, bank accounts, and loans, setting your portfolio to a fresh zero-balance state.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowResetDataModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-reset-all-data-btn"
                onClick={handleResetAllUserData}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md transition-colors cursor-pointer active:scale-95"
              >
                Yes, Clear All Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PC and Mobile Web Push Notification Center */}
      <PushNotificationManager
        isOpen={showPushNotificationModal}
        onClose={() => setShowPushNotificationModal(false)}
        currency={currency}
        alerts={alerts}
        onDismissAlert={handleDismissAlert}
        onMarkAllAlertsRead={handleMarkAllAlertsRead}
        onNavigateToTab={(tab) => {
          changeTab(tab);
          setShowPushNotificationModal(false);
        }}
      />

      {/* IndexedDB Offline Storage & Local Cache Inspector Modal */}
      <OfflineStatusModal
        isOpen={showOfflineModal}
        onClose={() => setShowOfflineModal(false)}
        isOnline={isOnline}
        isSimulatedOffline={isSimulatedOffline}
        onToggleSimulateOffline={handleToggleSimulateOffline}
        onForceSyncCache={handleForceSyncCache}
        currency={currency}
      />

      {/* Action Blocked in Read-Only Mode Explanation Modal */}
      <ReadOnlyWarningModal
        isOpen={showReadOnlyWarning}
        onClose={() => setShowReadOnlyWarning(false)}
        actionName={readOnlyActionName}
        onOpenOfflineInfo={() => setShowOfflineModal(true)}
      />

      {/* Minimal & User-Friendly Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-slate-200/80 mt-12 py-3.5 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Left: Brand Mark & Copyright */}
          <div className="flex items-center gap-2">
            <div
              onClick={navigateToLanding}
              className="flex items-center gap-1.5 cursor-pointer group"
              title="Back to Voultix Home"
            >
              <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="font-extrabold text-slate-900 tracking-tight font-display">
                Voultix <span className="text-emerald-600 font-black">AI</span>
              </span>
            </div>
            <span className="text-slate-300">•</span>
            <span>© {new Date().getFullYear()} All rights reserved.</span>
          </div>

          {/* Center: Privacy Guarantee */}
          <div className="hidden md:flex items-center gap-1.5 text-slate-500 text-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Bank-grade encryption • 100% On-Device Privacy</span>
          </div>

          {/* Right: Live Cloud / Offline Status & Back to Top */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-semibold text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{firebaseConnected ? "Cloud Synced" : "Local Vault"}</span>
            </div>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors font-medium text-xs cursor-pointer"
              title="Scroll smoothly to the top of the page"
            >
              <ArrowUp className="w-3.5 h-3.5 text-slate-400" />
              <span>Back to top</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
