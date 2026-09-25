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
  DEFAULT_INCOME_CATEGORIES,
  INITIAL_INCOMES,
  INITIAL_LOANS,
  INITIAL_MONEY_LENT,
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
} from "./types";
import {
  calculateFinancialHealth,
  formatCurrency,
  generateDynamicBudgetFromSalary,
} from "./utils/finance";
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
import { CurrencySetupModal } from "./components/CurrencySetupModal";
import { AiExpenseAdvisorDrawer } from "./components/AiExpenseAdvisorDrawer";
import { AdminDashboard } from "./components/AdminDashboard";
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
  const [currency, setCurrency] = useState<string>(() => {
    try {
      return localStorage.getItem("voultix_currency") || "₹";
    } catch {
      return "₹";
    }
  });
  const [showCurrencyModal, setShowCurrencyModal] = useState<boolean>(false); // Currency setup modal
  const [showAiAdvisorDrawer, setShowAiAdvisorDrawer] = useState<boolean>(false);
  const [showResetDataModal, setShowResetDataModal] = useState<boolean>(false); // Clear All User Data confirmation modal
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [firebaseUserId, setFirebaseUserId] = useState<string>("user-1");
  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(false);

  // Financial Data State (with localStorage persistence)
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_budget_items");
      return cached ? JSON.parse(cached) : INITIAL_BUDGET_ITEMS;
    } catch {
      return INITIAL_BUDGET_ITEMS;
    }
  });

  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_expenses");
      return cached ? JSON.parse(cached) : INITIAL_EXPENSES;
    } catch {
      return INITIAL_EXPENSES;
    }
  });

  const [cards, setCards] = useState<PaymentCard[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_cards");
      return cached ? JSON.parse(cached) : INITIAL_CARDS;
    } catch {
      return INITIAL_CARDS;
    }
  });

  const [accounts, setAccounts] = useState<BankAccount[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_accounts");
      return cached ? JSON.parse(cached) : INITIAL_ACCOUNTS;
    } catch {
      return INITIAL_ACCOUNTS;
    }
  });

  const [alerts, setAlerts] = useState<BudgetAlert[]>(INITIAL_ALERTS);

  // Multi-source Life Incomes State
  const [incomes, setIncomes] = useState<IncomeRecord[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_incomes");
      return cached ? JSON.parse(cached) : INITIAL_INCOMES;
    } catch {
      return INITIAL_INCOMES;
    }
  });

  // Bank Loans & Liabilities State
  const [bankLoans, setBankLoans] = useState<BankLoan[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_bank_loans");
      return cached ? JSON.parse(cached) : INITIAL_LOANS;
    } catch {
      return INITIAL_LOANS;
    }
  });

  // Money Lent to Others ("I Give Others" / Receivables) State
  const [moneyLent, setMoneyLent] = useState<MoneyLentRecord[]>(() => {
    try {
      const cached = localStorage.getItem("voultix_money_lent");
      return cached ? JSON.parse(cached) : INITIAL_MONEY_LENT;
    } catch {
      return INITIAL_MONEY_LENT;
    }
  });

  const [showAlertsDrawer, setShowAlertsDrawer] = useState<boolean>(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState<boolean>(false);
  const [showMobileMoreSheet, setShowMobileMoreSheet] = useState<boolean>(false);
  const [showMonthEndSweepModal, setShowMonthEndSweepModal] = useState<boolean>(false);
  const [pushPermission, setPushPermission] = useState<NotificationPermission | "unsupported">("default");
  const [showPushPromptBanner, setShowPushPromptBanner] = useState<boolean>(true);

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

        const isDataSeeded = localStorage.getItem("voultix_seeded_initial_data") === "true";

        // 2. Subscribe to Budgets
        const unsubBudgets = subscribeBudgets(uid, (remoteBudgets) => {
          if (remoteBudgets && remoteBudgets.length > 0) {
            setBudgetItems(remoteBudgets);
          } else if (!isDataSeeded) {
            INITIAL_BUDGET_ITEMS.forEach((b) => saveBudgetItemToFirestore(uid, b));
          }
        });
        unsubs.push(unsubBudgets);

        // 3. Subscribe to Expenses
        const unsubExpenses = subscribeExpenses(uid, (remoteExpenses) => {
          if (remoteExpenses && remoteExpenses.length > 0) {
            setExpenses(remoteExpenses);
          } else if (!isDataSeeded) {
            INITIAL_EXPENSES.forEach((e) => saveExpenseToFirestore(uid, e));
          } else {
            setExpenses([]);
          }
        });
        unsubs.push(unsubExpenses);

        // 4. Subscribe to Cards
        const unsubCards = subscribeCards(uid, (remoteCards) => {
          if (remoteCards && remoteCards.length > 0) {
            setCards(remoteCards);
          } else if (!isDataSeeded) {
            INITIAL_CARDS.forEach((c) => saveCardToFirestore(uid, c));
          } else {
            setCards([]);
          }
        });
        unsubs.push(unsubCards);

        // 5. Subscribe to Accounts
        const unsubAccounts = subscribeAccounts(uid, (remoteAccounts) => {
          if (remoteAccounts && remoteAccounts.length > 0) {
            setAccounts(remoteAccounts);
          } else if (!isDataSeeded) {
            INITIAL_ACCOUNTS.forEach((a) => saveAccountToFirestore(uid, a));
          } else {
            setAccounts([]);
          }
        });
        unsubs.push(unsubAccounts);

        // 6. Subscribe to Incomes
        const unsubIncomes = subscribeIncomes(uid, (remoteIncomes) => {
          if (remoteIncomes && remoteIncomes.length > 0) {
            setIncomes(remoteIncomes);
          } else if (!isDataSeeded) {
            INITIAL_INCOMES.forEach((inc) => saveIncomeToFirestore(uid, inc));
          } else {
            setIncomes([]);
          }
        });
        unsubs.push(unsubIncomes);

        // 7. Subscribe to Bank Loans
        const unsubLoans = subscribeLoans(uid, (remoteLoans) => {
          if (remoteLoans && remoteLoans.length > 0) {
            setBankLoans(remoteLoans);
          } else if (!isDataSeeded) {
            INITIAL_LOANS.forEach((l) => saveLoanToFirestore(uid, l));
          } else {
            setBankLoans([]);
          }
        });
        unsubs.push(unsubLoans);

        // 8. Subscribe to Money Lent
        const unsubMoneyLent = subscribeMoneyLent(uid, (remoteLent) => {
          if (remoteLent && remoteLent.length > 0) {
            setMoneyLent(remoteLent);
          } else if (!isDataSeeded) {
            INITIAL_MONEY_LENT.forEach((m) => saveMoneyLentToFirestore(uid, m));
          } else {
            setMoneyLent([]);
          }
        });
        unsubs.push(unsubMoneyLent);

        localStorage.setItem("voultix_seeded_initial_data", "true");
      } catch (err) {
        console.warn("Firebase initialization warning (using local fallback state):", err);
      }
    }

    initFirebase();

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, []);

  // Consolidated Net Liquidity & Comprehensive Net Worth
  const totalAccountBalances = useMemo(
    () => accounts.reduce((sum, a) => sum + a.balance, 0),
    [accounts]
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
  const handleResetAllUserData = () => {
    setExpenses([]);
    setIncomes([]);
    setCards([]);
    setAccounts([]);
    setBankLoans([]);
    setMoneyLent([]);
    setAlerts([]);
    setBudgetItems((prev) => prev.map((item) => ({ ...item, actual: 0 })));

    localStorage.setItem("voultix_seeded_initial_data", "true");
    localStorage.setItem("voultix_expenses", JSON.stringify([]));
    localStorage.setItem("voultix_incomes", JSON.stringify([]));
    localStorage.setItem("voultix_cards", JSON.stringify([]));
    localStorage.setItem("voultix_accounts", JSON.stringify([]));
    localStorage.setItem("voultix_bank_loans", JSON.stringify([]));
    localStorage.setItem("voultix_money_lent", JSON.stringify([]));
    localStorage.setItem("voultix_ocr_drafts", JSON.stringify([]));
    localStorage.setItem(
      "voultix_budget_items",
      JSON.stringify(budgetItems.map((b) => ({ ...b, actual: 0 })))
    );

    if (firebaseUserId) {
      clearAllUserFirestoreData(firebaseUserId).catch(console.warn);
    }

    setShowResetDataModal(false);

    triggerPushNotification({
      title: "Account Reset Complete 🔄",
      body: "All personal finance records, accounts, and cards have been reset to a fresh zero-balance state.",
      category: "budget",
    });
  };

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
      } else if (
        newExpense.paymentMethod === "Debit Card" ||
        newExpense.paymentMethod === "Net Banking" ||
        newExpense.paymentMethod === "UPI / Digital Wallet" ||
        Boolean(newExpense.accountId)
      ) {
        setAccounts((prev) => {
          if (prev.length === 0) return prev;
          return prev.map((acc) => {
            if (acc.id === newExpense.accountId || (!newExpense.accountId && prev.length > 0 && acc.id === prev[0].id)) {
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

  // Handler: Incomes
  const handleAddIncome = (newIncome: Omit<IncomeRecord, "id">, creditAccountId?: string) => {
    const incomeWithId: IncomeRecord = { ...newIncome, id: `inc-${Date.now()}` };
    setIncomes((prev) => [incomeWithId, ...prev]);
    saveIncomeToFirestore(firebaseUserId, incomeWithId).catch((e) =>
      console.warn("Firebase income add error:", e)
    );

    // If creditAccountId specified or destinationAccountId set, deposit money into bank account
    const targetAccountId = creditAccountId || newIncome.destinationAccountId;
    if (targetAccountId) {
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

    triggerPushNotification({
      title: "Income Stream Logged 💵",
      body: `${formatCurrency(newIncome.amount, currency)} added from ${newIncome.sourceName}.`,
      category: "salary",
    });
  };

  const handleDeleteIncome = (id: string) => {
    setIncomes((prev) => prev.filter((i) => i.id !== id));
    deleteIncomeFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase income delete error:", e)
    );
  };

  // Handler: Bank Loans
  const handleAddBankLoan = (newLoan: Omit<BankLoan, "id">) => {
    const loanWithId: BankLoan = { ...newLoan, id: `loan-${Date.now()}` };
    setBankLoans((prev) => [...prev, loanWithId]);
    saveLoanToFirestore(firebaseUserId, loanWithId).catch((e) =>
      console.warn("Firebase loan add error:", e)
    );
  };

  const handleDeleteBankLoan = (id: string) => {
    setBankLoans((prev) => prev.filter((l) => l.id !== id));
    deleteLoanFromFirestore(firebaseUserId, id).catch((e) =>
      console.warn("Firebase loan delete error:", e)
    );
  };

  const handlePayLoanEmi = (loanId: string, amount: number, sourceAccountId: string) => {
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
        totalLiquidNetWorth={(accounts.reduce((s, a) => s + a.balance, 0) + moneyLent.filter(m => m.status !== "Settled").reduce((s, m) => s + m.remainingBalance, 0)) - (cards.filter(c => c.cardType === "Credit" || c.type === "credit").reduce((s, c) => s + c.currentBalance, 0) + bankLoans.filter(l => l.status === "Active").reduce((s, l) => s + l.outstandingBalance, 0))}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onResetData={() => setShowResetDataModal(true)}
      />

      {/* Real-time Budget Alerts Banner (Positioned beneath Navbar) */}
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
        onOpenPushManager={() => {
          setShowAlertsDrawer(false);
          setShowPushNotificationModal(true);
        }}
        currency={currency}
      />

      {/* Proactive Web Push Notification Permission Prompt Banner */}
      {showPushPromptBanner && pushPermission === "default" && (
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-4 py-2.5 text-xs border-b border-indigo-500/30 shadow-sm animate-fadeIn">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <BellRing className="w-3.5 h-3.5 animate-pulse" />
              </div>
              <div className="text-xs">
                <span className="font-bold text-white">Enable Real-Time Web Push Notifications:</span>
                <span className="text-slate-300 ml-1.5 hidden md:inline">
                  Get instant lock-screen & desktop OS alerts for budget limits, salary deposits, and loan repayments on this device.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                id="banner-enable-push-btn"
                onClick={handleEnablePushFromPrompt}
                className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Enable Push Notifications</span>
              </button>
              <button
                type="button"
                id="banner-dismiss-push-btn"
                onClick={() => setShowPushPromptBanner(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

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
            currency={currency}
            isVaultUnlocked={isVaultUnlocked}
            onOpenAdvisor={() => setShowAiAdvisorDrawer(true)}
            onOpenCardsAccounts={() => setActiveTab("accounts")}
            onNavigateToTab={(tab) => setActiveTab(tab)}
            onAddManualExpense={handleAddExpense}
            onAddIncome={handleAddIncome}
            categories={DEFAULT_CATEGORIES}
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
            currency={currency}
            isVaultUnlocked={isVaultUnlocked}
            onOpenAdvisorDrawer={() => setShowAiAdvisorDrawer(true)}
          />
        )}

        {/* Tab 5: Dedicated Receipt OCR Scanner */}
        {activeTab === "ocr_scanner" && (
          <div>
            <ReceiptScannerOCR
              currency={currency}
              onAddExpense={handleAddExpense}
              onAddIncome={handleAddIncome}
              categories={DEFAULT_CATEGORIES}
              incomeCategories={DEFAULT_INCOME_CATEGORIES}
              bankAccounts={accounts}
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
              onOpenOcrScanner={() => setActiveTab("ocr_scanner")}
              categories={DEFAULT_CATEGORIES}
              bankAccounts={accounts}
              cards={cards}
              userTier={userProfile.subscriptionTier || "free"}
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
              onOpenOcrScanner={() => setActiveTab("ocr_scanner")}
              categories={DEFAULT_CATEGORIES}
              bankAccounts={accounts}
              cards={cards}
              userTier={userProfile.subscriptionTier || "free"}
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
              monthlySalary={userProfile.monthlySalary}
              userTier={userProfile.subscriptionTier || "free"}
              onApplyDistribution={handleApplyRebalancedDistribution}
              onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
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
            />
          </div>
        )}
      </main>

      {/* Floating Action Launcher for AI Expense & Investment Advisor (Desktop & Tablet) */}
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-2">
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

      {/* Native Mobile Bottom App Navigation Bar (Mobile Screens < md) */}
      <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 pb-safe shadow-[0_-4px_25px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-5 h-16 items-center px-1">
          {/* Tab 1: Overview / Home */}
          <button
            type="button"
            id="mobile-bottom-tab-overview"
            onClick={() => {
              setActiveTab("overview");
              setShowMobileMoreSheet(false);
            }}
            className={`flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === "overview" && !showMobileMoreSheet
                ? "text-emerald-600 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Home</span>
          </button>

          {/* Tab 2: Daily Activity (Expenses & Incomes) */}
          <button
            type="button"
            id="mobile-bottom-tab-activity"
            onClick={() => {
              setActiveTab("daily_expenses");
              setShowMobileMoreSheet(false);
            }}
            className={`flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === "daily_expenses" && !showMobileMoreSheet
                ? "text-emerald-600 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <Receipt className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Activity</span>
          </button>

          {/* Center Hero Tab: OCR Scanner */}
          <div className="flex justify-center -mt-5">
            <button
              type="button"
              id="mobile-bottom-tab-scan"
              onClick={() => {
                setActiveTab("ocr_scanner");
                setShowMobileMoreSheet(false);
              }}
              className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-600/35 border-2 border-white active:scale-90 transition-transform cursor-pointer"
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
              setActiveTab("budget_planner");
              setShowMobileMoreSheet(false);
            }}
            className={`flex flex-col items-center justify-center py-1 transition-all ${
              activeTab === "budget_planner" && !showMobileMoreSheet
                ? "text-emerald-600 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <Wallet className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Budget</span>
          </button>

          {/* Tab 4: More Tools / Hub */}
          <button
            type="button"
            id="mobile-bottom-tab-more"
            onClick={() => setShowMobileMoreSheet(!showMobileMoreSheet)}
            className={`flex flex-col items-center justify-center py-1 transition-all ${
              showMobileMoreSheet
                ? "text-emerald-600 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <MoreHorizontal className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile More Sheet Drawer (Mobile Screens < md) */}
      {showMobileMoreSheet && (
        <div 
          className="md:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex flex-col justify-end animate-in fade-in duration-200"
          onClick={() => setShowMobileMoreSheet(false)}
        >
          <div
            className="bg-white rounded-t-3xl border-t border-slate-200 p-5 pb-safe shadow-2xl max-h-[85dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Grab bar */}
            <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 font-display">Voultix Tools & Services</h3>
                <p className="text-[11px] text-slate-500">Analytics, Portfolios, AI & Governance</p>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileMoreSheet(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
              <button
                type="button"
                id="mobile-drawer-income-btn"
                onClick={() => {
                  setActiveTab("income");
                  setShowMobileMoreSheet(false);
                }}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  activeTab === "income"
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                    : "bg-slate-50 border-slate-200/80 text-slate-700"
                }`}
              >
                <TrendingUp className="w-5 h-5 text-emerald-600 mb-2" />
                <div>
                  <div className="text-xs font-bold">Incomes & Inflow</div>
                  <div className="text-[10px] text-slate-400">Salary & Retainers</div>
                </div>
              </button>

              <button
                type="button"
                id="mobile-drawer-loans-btn"
                onClick={() => {
                  setActiveTab("loans");
                  setShowMobileMoreSheet(false);
                }}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  activeTab === "loans"
                    ? "bg-indigo-50 border-indigo-300 text-indigo-900 font-bold"
                    : "bg-slate-50 border-slate-200/80 text-slate-700"
                }`}
              >
                <HandCoins className="w-5 h-5 text-indigo-600 mb-2" />
                <div>
                  <div className="text-xs font-bold">Loans & Lent</div>
                  <div className="text-[10px] text-slate-400">Debts & Receivables</div>
                </div>
              </button>

              <button
                type="button"
                id="mobile-drawer-ai-guide-btn"
                onClick={() => {
                  setActiveTab("ai_guide");
                  setShowMobileMoreSheet(false);
                }}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  activeTab === "ai_guide"
                    ? "bg-teal-50 border-teal-300 text-teal-900 font-bold"
                    : "bg-slate-50 border-slate-200/80 text-slate-700"
                }`}
              >
                <Compass className="w-5 h-5 text-teal-600 mb-2" />
                <div>
                  <div className="text-xs font-bold">AI Spending Guide</div>
                  <div className="text-[10px] text-slate-400">Speedometer & 50/30/20</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("analytics");
                  setShowMobileMoreSheet(false);
                }}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  activeTab === "analytics"
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                    : "bg-slate-50 border-slate-200/80 text-slate-700"
                }`}
              >
                <PieChart className="w-5 h-5 text-emerald-600 mb-2" />
                <div>
                  <div className="text-xs font-bold">Visual Analytics</div>
                  <div className="text-[10px] text-slate-400">Charts & Trends</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("accounts");
                  setShowMobileMoreSheet(false);
                }}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  activeTab === "accounts"
                    ? "bg-teal-50 border-teal-300 text-teal-900 font-bold"
                    : "bg-slate-50 border-slate-200/80 text-slate-700"
                }`}
              >
                <Landmark className="w-5 h-5 text-teal-600 mb-2" />
                <div>
                  <div className="text-xs font-bold">Cards & Accounts</div>
                  <div className="text-[10px] text-slate-400">Bank Portfolios</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("investment");
                  setShowMobileMoreSheet(false);
                }}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  activeTab === "investment"
                    ? "bg-indigo-50 border-indigo-300 text-indigo-900 font-bold"
                    : "bg-slate-50 border-slate-200/80 text-slate-700"
                }`}
              >
                <TrendingUp className="w-5 h-5 text-indigo-600 mb-2" />
                <div>
                  <div className="text-xs font-bold">Investment Advisor</div>
                  <div className="text-[10px] text-slate-400">SIP & Risk Strategy</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowMobileMoreSheet(false);
                  setShowAiAdvisorDrawer(true);
                }}
                className="p-3 rounded-2xl border border-indigo-200/90 bg-indigo-50/80 text-indigo-950 text-left flex flex-col justify-between transition-all"
              >
                <Sparkles className="w-5 h-5 text-indigo-600 mb-2 animate-pulse" />
                <div>
                  <div className="text-xs font-bold">AI Copilot Chat</div>
                  <div className="text-[10px] text-indigo-600">Contextual Advice</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowMobileMoreSheet(false);
                  setShowPushNotificationModal(true);
                }}
                className="p-3 rounded-2xl border border-slate-200/80 bg-slate-50 text-slate-700 text-left flex flex-col justify-between"
              >
                <BellRing className="w-5 h-5 text-slate-600 mb-2" />
                <div>
                  <div className="text-xs font-bold">Push Alerts Center</div>
                  <div className="text-[10px] text-slate-400">Configure Web Push</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowMobileMoreSheet(false);
                  setShowCurrencyModal(true);
                }}
                className="p-3 rounded-2xl border border-slate-200/80 bg-slate-50 text-slate-700 text-left flex flex-col justify-between"
              >
                <Coins className="w-5 h-5 text-slate-600 mb-2" />
                <div>
                  <div className="text-xs font-bold">Active Currency</div>
                  <div className="text-[10px] text-slate-400 font-mono font-bold text-emerald-600">{currency} (Tap to change)</div>
                </div>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setShowMobileMoreSheet(false);
                  navigateToAdmin();
                }}
                className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 hover:text-indigo-800"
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
                className="text-xs text-slate-500 font-semibold"
              >
                Landing Page
              </button>
            </div>
          </div>
        </div>
      )}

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
            <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800">
              💡 <strong>Tester / Fresh Start Mode:</strong> After clearing, you can link brand-new cards and bank accounts with 0 balance, record income (e.g. 60,000 Tk), and plan your monthly budget from scratch.
            </div>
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
          setActiveTab(tab);
          setShowPushNotificationModal(false);
        }}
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
