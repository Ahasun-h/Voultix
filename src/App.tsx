import React, { useState, useMemo, useEffect } from "react";
import {
  INITIAL_USER_PROFILE,
  INITIAL_BUDGET_ITEMS,
  INITIAL_EXPENSES,
  INITIAL_CARDS,
  INITIAL_ACCOUNTS,
  INITIAL_ALERTS,
  DEFAULT_FINANCIAL_HEALTH,
  DEFAULT_CATEGORIES,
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
} from "./types";
import { calculateFinancialHealth, formatCurrency } from "./utils/finance";
import { Navbar } from "./components/Navbar";
import { BiometricAuthModal } from "./components/BiometricAuthModal";
import { RealTimeAlertsBanner } from "./components/RealTimeAlertsBanner";
import { FinancialHealthScore } from "./components/FinancialHealthScore";
import { SalaryAllocationRule } from "./components/SalaryAllocationRule";
import { ReceiptScannerOCR } from "./components/ReceiptScannerOCR";
import { BudgetPlanner } from "./components/BudgetPlanner";
import { DailyExpensesLog } from "./components/DailyExpensesLog";
import { VisualAnalytics } from "./components/VisualAnalytics";
import { CardsAndAccounts } from "./components/CardsAndAccounts";
import { InvestmentAdvisor } from "./components/InvestmentAdvisor";
import { CurrencySetupModal } from "./components/CurrencySetupModal";
import { AiExpenseAdvisorDrawer } from "./components/AiExpenseAdvisorDrawer";
import { AdminDashboard } from "./components/AdminDashboard";
import { AdMobBanner } from "./components/AdMobBanner";
import { AdMobInterstitialModal } from "./components/AdMobInterstitialModal";
import { AdMobRewardedAdModal } from "./components/AdMobRewardedAdModal";
import { triggerInterstitial } from "./services/admob";
import { SubscriptionModal } from "./components/SubscriptionModal";
import { AuthModal } from "./components/AuthModal";
import { PushNotificationManager } from "./components/PushNotificationManager";
import { LandingPage } from "./components/LandingPage";
import {
  registerPushServiceWorker,
  triggerPushNotification,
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
} from "lucide-react";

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
        hash.includes("dashboard")
      ) {
        return "app";
      }
      return "landing";
    }
    return "landing";
  });

  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      if (path.startsWith("/admin") || hash.includes("admin")) {
        setCurrentRoute("admin");
      } else if (
        path.startsWith("/app") ||
        path.startsWith("/dashboard") ||
        hash.includes("app") ||
        hash.includes("dashboard")
      ) {
        setCurrentRoute("app");
      } else {
        setCurrentRoute("landing");
      }
    };

    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
    };
  }, []);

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
    window.history.pushState(null, "", "/app");
    setCurrentRoute("app");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // App Core State
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [isVaultUnlocked, setIsVaultUnlocked] = useState<boolean>(true); // Unlocked by default, with 1-click lock
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false); // Biometric modal
  const [currentUser, setCurrentUser] = useState<any>(null); // Firebase auth user
  const [showLoginRegisterModal, setShowLoginRegisterModal] = useState<boolean>(false); // User Auth Modal (Email/Google/Apple)
  const [showPushNotificationModal, setShowPushNotificationModal] = useState<boolean>(false); // PC & Mobile Push Center
  const [currency, setCurrency] = useState<string>("₹");
  const [showCurrencyModal, setShowCurrencyModal] = useState<boolean>(false); // Currency setup modal
  const [showAiAdvisorDrawer, setShowAiAdvisorDrawer] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [firebaseUserId, setFirebaseUserId] = useState<string>("user-1");
  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(false);

  // Financial Data State
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(INITIAL_BUDGET_ITEMS);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(INITIAL_EXPENSES);
  const [cards, setCards] = useState<PaymentCard[]>(INITIAL_CARDS);
  const [accounts, setAccounts] = useState<BankAccount[]>(INITIAL_ACCOUNTS);
  const [alerts, setAlerts] = useState<BudgetAlert[]>(INITIAL_ALERTS);
  const [showAlertsDrawer, setShowAlertsDrawer] = useState<boolean>(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState<boolean>(false);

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
      setUserProfile((prev) => ({
        ...prev,
        authProvider: undefined,
      }));
    } catch (e) {
      console.warn("Sign out warning:", e);
    }
  };

  // Handler: Auth Success (Login, Register, Google, Apple)
  const handleAuthSuccess = (authUser: any, profileUpdates?: Partial<UserProfile>) => {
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
    // Instant Push Alert Notification on PC and Mobile
    triggerPushNotification({
      title: "Voultix Sign-In Verified 🔐",
      body: `Welcome back, ${profileUpdates?.name || authUser?.displayName || "User"}! Financial vault sync is active.`,
      category: "ai",
    });
  };

  // Handler: Apply AI Rebalanced Budget Distribution
  const handleApplyRebalancedDistribution = async (newItems: BudgetItem[]) => {
    setBudgetItems(newItems);
    try {
      for (const item of newItems) {
        await saveBudgetItemToFirestore(firebaseUserId, item);
      }
    } catch (e) {
      console.warn("Could not save rebalanced budget items to Firestore:", e);
    }
  };

  // Initialize Firebase Authentication, Service Worker Push, and Firestore Listeners
  useEffect(() => {
    let unsubs: (() => void)[] = [];

    // Register Service Worker for PC & Mobile Web Push Notifications
    registerPushServiceWorker().catch((err) =>
      console.warn("Push Service Worker initial registration notice:", err)
    );

    // Listen to real-time auth changes
    const unsubAuth = subscribeAuthUser((authUser) => {
      if (authUser) {
        setCurrentUser(authUser);
        setFirebaseUserId(authUser.uid);
      }
    });
    unsubs.push(unsubAuth);

    async function initFirebase() {
      try {
        await testFirestoreConnection();
        setFirebaseConnected(true);

        const authUser = await ensureAuthenticated();
        const uid = authUser?.uid || "user-1";
        setFirebaseUserId(uid);
        if (authUser) {
          setCurrentUser(authUser);
        }

        // 1. Subscribe to User Profile
        const unsubUser = subscribeUserProfile(uid, (remoteProfile) => {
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
            }
          } else {
            // First time: initialize user profile in Firestore
            saveUserProfileToFirestore(uid, {
              ...INITIAL_USER_PROFILE,
              id: uid,
            });
          }
        });
        unsubs.push(unsubUser);

        // 2. Subscribe to Budgets
        const unsubBudgets = subscribeBudgets(uid, (remoteBudgets) => {
          if (remoteBudgets && remoteBudgets.length > 0) {
            setBudgetItems(remoteBudgets);
          } else {
            // Seed initial budgets
            INITIAL_BUDGET_ITEMS.forEach((b) => saveBudgetItemToFirestore(uid, b));
          }
        });
        unsubs.push(unsubBudgets);

        // 3. Subscribe to Expenses
        const unsubExpenses = subscribeExpenses(uid, (remoteExpenses) => {
          if (remoteExpenses && remoteExpenses.length > 0) {
            setExpenses(remoteExpenses);
          } else {
            // Seed initial expenses
            INITIAL_EXPENSES.forEach((e) => saveExpenseToFirestore(uid, e));
          }
        });
        unsubs.push(unsubExpenses);

        // 4. Subscribe to Cards
        const unsubCards = subscribeCards(uid, (remoteCards) => {
          if (remoteCards && remoteCards.length > 0) {
            setCards(remoteCards);
          } else {
            INITIAL_CARDS.forEach((c) => saveCardToFirestore(uid, c));
          }
        });
        unsubs.push(unsubCards);

        // 5. Subscribe to Accounts
        const unsubAccounts = subscribeAccounts(uid, (remoteAccounts) => {
          if (remoteAccounts && remoteAccounts.length > 0) {
            setAccounts(remoteAccounts);
          } else {
            INITIAL_ACCOUNTS.forEach((a) => saveAccountToFirestore(uid, a));
          }
        });
        unsubs.push(unsubAccounts);
      } catch (err) {
        console.warn("Firebase initialization warning (using local fallback state):", err);
      }
    }

    initFirebase();

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, []);

  // Consolidated Net Liquidity
  const totalAccountBalances = useMemo(
    () => accounts.reduce((sum, a) => sum + a.balance, 0),
    [accounts]
  );
  const totalDebtBalance = useMemo(
    () => cards.filter((c) => c.cardType === "Credit").reduce((sum, c) => sum + c.currentBalance, 0),
    [cards]
  );
  const totalLiquidNetWorth = totalAccountBalances - totalDebtBalance;

  // Real-time calculation of Financial Health & Ratios
  const calculatedMetrics: FinancialHealthMetrics = useMemo(() => {
    return calculateFinancialHealth(
      userProfile.monthlySalary,
      budgetItems,
      cards,
      accounts
    );
  }, [userProfile.monthlySalary, budgetItems, cards, accounts]);

  // Handler: Confirm Currency Setup
  const handleConfirmCurrency = async (newCurrency: string) => {
    setCurrency(newCurrency);
    setUserProfile((prev) => ({
      ...prev,
      currency: newCurrency,
      currencyConfigured: true,
    }));
    setShowCurrencyModal(false);

    try {
      await saveUserCurrencyPreference(firebaseUserId, newCurrency);
    } catch (e) {
      console.warn("Could not save currency to Firestore:", e);
    }
  };

  // Handler: Add Expense (from OCR scan or manual) & Trigger Real-Time Alerts
  const handleAddExpense = (newExpenseData: Omit<ExpenseRecord, "id">) => {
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

  // Handler: Update Budget Item
  const handleUpdateBudgetItem = (updatedItem: BudgetItem) => {
    setBudgetItems((prev) => prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)));
    saveBudgetItemToFirestore(firebaseUserId, updatedItem).catch((e) =>
      console.warn("Firebase budget update error:", e)
    );
  };

  // Handler: Add Budget Category
  const handleAddBudgetItem = (newItem: Omit<BudgetItem, "id">) => {
    const itemWithId: BudgetItem = { ...newItem, id: `budget-${Date.now()}` };
    setBudgetItems((prev) => [...prev, itemWithId]);
    saveBudgetItemToFirestore(firebaseUserId, itemWithId).catch((e) =>
      console.warn("Firebase budget add error:", e)
    );
  };

  // Handler: Delete Budget Item
  const handleDeleteBudgetItem = (id: string) => {
    setBudgetItems((prev) => prev.filter((item) => item.id !== id));
    deleteBudgetItemFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase budget delete error:", e)
    );
  };

  // Handler: Delete Expense
  const handleDeleteExpense = (id: string) => {
    const exp = expenses.find((e) => e.id === id);
    if (exp) {
      // Deduct from budget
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
    }
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    deleteExpenseFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase expense delete error:", e)
    );
  };

  // Handler: Cards
  const handleAddCard = (newCard: Omit<PaymentCard, "id">) => {
    const cardWithId: PaymentCard = { ...newCard, id: `card-${Date.now()}` };
    setCards((prev) => [...prev, cardWithId]);
    saveCardToFirestore(firebaseUserId, cardWithId).catch((e) =>
      console.warn("Firebase card add error:", e)
    );
  };
  const handleDeleteCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    deleteCardFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase card delete error:", e)
    );
  };

  // Handler: Accounts
  const handleAddAccount = (newAcc: Omit<BankAccount, "id">) => {
    const accWithId: BankAccount = { ...newAcc, id: `acc-${Date.now()}` };
    setAccounts((prev) => [...prev, accWithId]);
    saveAccountToFirestore(firebaseUserId, accWithId).catch((e) =>
      console.warn("Firebase account add error:", e)
    );
  };
  const handleDeleteAccount = (id: string) => {
    setAccounts((prev) => prev.filter((a) => a.id !== id));
    deleteAccountFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase account delete error:", e)
    );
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
        />
        {/* Modals triggerable from Landing Page */}
        <AuthModal
          isOpen={showLoginRegisterModal}
          onClose={() => setShowLoginRegisterModal(false)}
          currentUser={currentUser}
          userProfile={userProfile}
          onAuthSuccess={(authUser, profileUpdates) => {
            handleAuthSuccess(authUser, profileUpdates);
            navigateToApp();
          }}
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

      {/* Top Real-time Budget Alerts Banner */}
      <RealTimeAlertsBanner
        alerts={alerts}
        isOpen={showAlertsDrawer}
        onClose={() => setShowAlertsDrawer(false)}
        onDismissAlert={handleDismissAlert}
        onMarkAllAsRead={handleMarkAllAlertsRead}
        onNavigateToBudget={() => {
          setActiveTab("budget_planner");
          setShowAlertsDrawer(false);
        }}
        currency={currency}
      />

      {/* Main App Navigation & Security Status */}
      <Navbar
        userProfile={userProfile}
        isVaultUnlocked={isVaultUnlocked}
        onToggleVaultLock={handleToggleVaultLock}
        currency={currency}
        onChangeCurrency={handleConfirmCurrency}
        onOpenCurrencyModal={() => setShowCurrencyModal(true)}
        onOpenAiAdvisor={() => setShowAiAdvisorDrawer(true)}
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
        totalLiquidNetWorth={totalLiquidNetWorth}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Vault Locked Notice if locked */}
      {!isVaultUnlocked && (
        <div className="bg-slate-950/90 text-white backdrop-blur-md py-2.5 px-4 text-xs flex items-center justify-between border-b border-slate-800 shadow-inner">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Biometric Privacy Shield Active:</strong> Balances and sensitive transactions are masked with ••••.
            </span>
            <button
              onClick={() => setShowAuthModal(true)}
              className="ml-auto underline text-emerald-400 hover:text-emerald-300 font-bold"
            >
              Verify Face or Touch ID to Unmask
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        {/* Tab 1: Overview Dashboard & Financial Health */}
        {activeTab === "overview" && (
          <div>
            {/* Health Score & Savings/Debt Ratios */}
            <FinancialHealthScore
              metrics={calculatedMetrics}
              currency={currency}
              cardCount={cards.length}
              accountCount={accounts.length}
              isVaultUnlocked={isVaultUnlocked}
              onOpenAdvisor={() => setActiveTab("investment")}
              onOpenCardsAccounts={() => setActiveTab("accounts")}
            />

            {/* Salary 35/25/15/15/10 Allocation Rule */}
            <SalaryAllocationRule
              currentSalary={userProfile.monthlySalary}
              currency={currency}
              budgetItems={budgetItems}
              isVaultUnlocked={isVaultUnlocked}
            />

            {/* Visual Analytics Quick View */}
            <VisualAnalytics
              budgetItems={budgetItems}
              expenses={expenses}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              monthlySalary={userProfile.monthlySalary}
              userTier={userProfile.subscriptionTier || "free"}
              onApplyDistribution={handleApplyRebalancedDistribution}
              onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
            />

            {/* Shortcut: Quick Receipt Scanner */}
            <div className="mb-6">
              <ReceiptScannerOCR
                currency={currency}
                onAddExpense={handleAddExpense}
                categories={DEFAULT_CATEGORIES}
              />
            </div>
          </div>
        )}

        {/* Tab 2: Dedicated Receipt OCR Scanner */}
        {activeTab === "ocr_scanner" && (
          <div>
            <ReceiptScannerOCR
              currency={currency}
              onAddExpense={handleAddExpense}
              categories={DEFAULT_CATEGORIES}
            />

            {/* Recent Daily Scans Log */}
            <DailyExpensesLog
              expenses={expenses}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              onDeleteExpense={handleDeleteExpense}
              onAddManualExpense={handleAddExpense}
              onOpenOcrScanner={() => setActiveTab("ocr_scanner")}
              categories={DEFAULT_CATEGORIES}
              userTier={userProfile.subscriptionTier || "free"}
            />
          </div>
        )}

        {/* Tab 3: Monthly Budget Planner & Category Alerts */}
        {activeTab === "budget_planner" && (
          <div>
            <BudgetPlanner
              budgetItems={budgetItems}
              salary={userProfile.monthlySalary}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              onUpdateBudgetItem={handleUpdateBudgetItem}
              onAddBudgetItem={handleAddBudgetItem}
              onDeleteBudgetItem={handleDeleteBudgetItem}
            />

            {/* Salary Breakdown Formula */}
            <SalaryAllocationRule
              currentSalary={userProfile.monthlySalary}
              currency={currency}
              budgetItems={budgetItems}
              isVaultUnlocked={isVaultUnlocked}
            />
          </div>
        )}

        {/* Tab 4: Daily Expenses Log */}
        {activeTab === "daily_expenses" && (
          <div>
            <DailyExpensesLog
              expenses={expenses}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              onDeleteExpense={handleDeleteExpense}
              onAddManualExpense={handleAddExpense}
              onOpenOcrScanner={() => setActiveTab("ocr_scanner")}
              categories={DEFAULT_CATEGORIES}
              userTier={userProfile.subscriptionTier || "free"}
            />
          </div>
        )}

        {/* Tab 5: Visual Analytics */}
        {activeTab === "analytics" && (
          <div>
            <VisualAnalytics
              budgetItems={budgetItems}
              expenses={expenses}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
              monthlySalary={userProfile.monthlySalary}
              userTier={userProfile.subscriptionTier || "free"}
              onApplyDistribution={handleApplyRebalancedDistribution}
              onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
            />
          </div>
        )}

        {/* Tab 6: Cards & Accounts Portfolio */}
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
            />
          </div>
        )}

        {/* Tab 7: AI Investment Advisor */}
        {activeTab === "investment" && (
          <div>
            <InvestmentAdvisor
              metrics={calculatedMetrics}
              currency={currency}
              isVaultUnlocked={isVaultUnlocked}
            />
          </div>
        )}
      </main>

      {/* Floating Action Launcher for AI Expense & Investment Advisor */}
      <div
        className={`fixed right-6 z-40 flex flex-col items-end gap-2 transition-all duration-300 ${
          (userProfile.subscriptionTier || "free") === "free" ? "bottom-20" : "bottom-6"
        }`}
      >
        <button
          type="button"
          id="floating-ai-guide-btn"
          onClick={() => setShowAiAdvisorDrawer(true)}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-linear-to-r from-indigo-600 to-indigo-800 text-white shadow-xl hover:shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-all border border-indigo-400/30 font-bold text-xs"
        >
          <Sparkles className="w-4 h-4 text-emerald-300 animate-pulse" />
          <span>AI Financial Guide</span>
          <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full font-mono">
            Try 11k Tour
          </span>
        </button>
      </div>

      {/* AI Expense & Investment Advisor Drawer */}
      <AiExpenseAdvisorDrawer
        isOpen={showAiAdvisorDrawer}
        onClose={() => setShowAiAdvisorDrawer(false)}
        currency={currency}
        monthlySalary={userProfile.monthlySalary}
        totalExpenses={calculatedMetrics.monthlyExpenses}
        monthlySavings={calculatedMetrics.monthlySavings}
        budgetItems={budgetItems}
        accounts={accounts}
        userId={firebaseUserId}
        userTier={userProfile.subscriptionTier || "free"}
        onUpgradeClick={() => {
          setShowAiAdvisorDrawer(false);
          setShowSubscriptionModal(true);
        }}
      />

      {/* AdMob Bottom Sticky Banner (Shown for Free Users; Ad-Free for Pro) */}
      <AdMobBanner
        userTier={userProfile.subscriptionTier || "free"}
        onUpgradeClick={() => setShowSubscriptionModal(true)}
        format="banner"
        className="sticky bottom-0 z-30 shadow-lg border-t border-slate-200"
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

      {/* Mandatory Currency Setup Modal (prompts on account start) */}
      <CurrencySetupModal
        isOpen={showCurrencyModal}
        currentCurrency={currency}
        monthlySalary={userProfile.monthlySalary}
        onConfirm={handleConfirmCurrency}
        allowClose={userProfile.currencyConfigured}
        onClose={() => setShowCurrencyModal(false)}
      />

      {/* Biometric & Uploaded Face Image Auth Modal */}
      <BiometricAuthModal
        isOpen={showAuthModal}
        userProfile={userProfile}
        onAuthenticated={() => {
          setIsVaultUnlocked(true);
          setShowAuthModal(false);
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

      {/* PC and Mobile Web Push Notification Center */}
      <PushNotificationManager
        isOpen={showPushNotificationModal}
        onClose={() => setShowPushNotificationModal(false)}
        currency={currency}
        onNavigateToTab={(tab) => setActiveTab(tab)}
      />

      {/* Professional Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold text-slate-700">Voultix AI Assistant</span>
            <span>•</span>
            <span>Client-side Vault Encryption & Biometric Guard</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={navigateToAdmin}
              className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-bold transition-colors cursor-pointer"
              title="Open Enterprise Administration Dashboard (/admin)"
            >
              <Shield className="w-3.5 h-3.5 text-indigo-500" />
              <span>Admin Dashboard</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-600 font-mono">
                /admin
              </span>
            </button>
            <p className="text-[11px] text-slate-400">
              OpenAI • Z AI • Google Gemini
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
