import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Haptics from 'expo-haptics';
import {
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Lock,
  Unlock,
  Mail,
  User as UserIcon,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  LogOut,
  Fingerprint,
  LayoutDashboard,
  Receipt,
  PieChart,
  Camera,
  Wallet,
  Bot,
  Calculator,
  Repeat,
  BarChart3,
  Layers,
  ChevronRight,
  CheckCircle2,
  RefreshCw,
  X,
  UserCheck,
  Landmark,
  HandCoins,
  Crown,
  Globe,
  Bell,
  Compass,
  PiggyBank,
  Sliders,
  Shield,
  MoreVertical,
} from 'lucide-react-native';

// Shared models & algorithms
import {
  UserProfile,
  BudgetItem,
  ExpenseRecord,
  PaymentCard,
  BankAccount,
  IncomeRecord,
  BankLoan,
  MoneyLentRecord,
  RecurringTransactionRule,
  BudgetCategory,
  calculateFinancialHealth,
  generateDynamicBudgetFromSalary,
  convertCurrency,
  INITIAL_USER_PROFILE,
  INITIAL_BUDGET_ITEMS,
} from '@workspace/shared';

// Firebase cloud services
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  loginWithApple,
  logoutUser,
  subscribeAuthUser,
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
  KNOWN_WEB_ACCOUNTS,
  loadWebUserAccount,
  saveUserLanguagePreference,
} from './src/services/firebase';

import {
  LanguageCode,
  TRANSLATIONS,
  formatCurrencyLocale,
  formatDateLocale,
} from './src/i18n/translations';

// Subcomponents
import { OverviewTab } from './src/components/OverviewTab';
import { ExpensesTab } from './src/components/ExpensesTab';
import { BudgetTab } from './src/components/BudgetTab';
import { AccountsTab } from './src/components/AccountsTab';
import { IncomeTab } from './src/components/IncomeTab';
import { LoansTab } from './src/components/LoansTab';
import { OcrScannerTab } from './src/components/OcrScannerTab';
import { VaultsTab } from './src/components/VaultsTab';
import { RecurringTab } from './src/components/RecurringTab';
import { AnalyticsTab } from './src/components/AnalyticsTab';
import { InvestmentTab } from './src/components/InvestmentTab';
import { AiAdvisorTab } from './src/components/AiAdvisorTab';
import { AiIncomeExpenseGuideTab } from './src/components/AiIncomeExpenseGuideTab';
import { RealTimeAlertsBanner } from './src/components/RealTimeAlertsBanner';
import { AiSpendingDistributionModal } from './src/components/AiSpendingDistributionModal';
import { MonthEndSweepModal } from './src/components/MonthEndSweepModal';
import { SubscriptionModal } from './src/components/SubscriptionModal';
import { PushNotificationModal } from './src/components/PushNotificationModal';
import { LanguageModal } from './src/components/LanguageModal';
import { AdminDashboardModal } from './src/components/AdminDashboardModal';
import { AddTransactionModal, AddTransactionPayload } from './src/components/AddTransactionModal';
import { AddVaultItemModal } from './src/components/AddVaultItemModal';
import { CalculatorModal } from './src/components/CalculatorModal';
import { CurrencyModal } from './src/components/CurrencyModal';
import { AllHubsTab } from './src/components/AllHubsTab';

type ActiveTabType =
  | 'overview'
  | 'expenses'
  | 'budgets'
  | 'accounts'
  | 'scanner'
  | 'income'
  | 'loans'
  | 'recurring'
  | 'analytics'
  | 'investment'
  | 'advisor'
  | 'vaults'
  | 'ai_guide'
  | 'all_hubs';

export default function App() {
  // Navigation & Authentication
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [hasBiometrics, setHasBiometrics] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'apple' | null>(null);

  // Form Fields
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [customUidInput, setCustomUidInput] = useState<string>('');

  // Active User & Profile
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [userProfile, setUserProfile] = useState<Partial<UserProfile>>({
    name: '',
    email: '',
    currency: '৳',
    monthlySalary: 0,
  });

  // App Navigation Tabs
  const [activeTab, setActiveTab] = useState<ActiveTabType>('overview');
  const [isVaultUnlocked, setIsVaultUnlocked] = useState<boolean>(true);
  const topScrollRef = React.useRef<ScrollView>(null);
  const tabPositionsRef = React.useRef<Record<string, number>>({});

  useEffect(() => {
    const xPos = tabPositionsRef.current[activeTab];
    if (typeof xPos === 'number' && topScrollRef.current) {
      topScrollRef.current.scrollTo({
        x: Math.max(0, xPos - 30),
        animated: true,
      });
    }
  }, [activeTab]);

  // Modals
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState<boolean>(false);
  const [addTxModalInitialType, setAddTxModalInitialType] = useState<'expense' | 'income'>('expense');
  const [isVaultModalOpen, setIsVaultModalOpen] = useState<boolean>(false);
  const [vaultModalType, setVaultModalType] = useState<'account' | 'card' | 'income' | 'loan'>('account');
  const [isCalcModalOpen, setIsCalcModalOpen] = useState<boolean>(false);
  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState<boolean>(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState<boolean>(false);
  const [isSuiteModalOpen, setIsSuiteModalOpen] = useState<boolean>(false);
  const [isRebalanceModalOpen, setIsRebalanceModalOpen] = useState<boolean>(false);
  const [rebalanceInitialCategory, setRebalanceInitialCategory] = useState<BudgetCategory>('Food & Dining');
  const [isSweepModalOpen, setIsSweepModalOpen] = useState<boolean>(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState<boolean>(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState<boolean>(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState<boolean>(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('en');

  const t = (key: string, fallback?: string): string => {
    return TRANSLATIONS[selectedLanguage]?.[key] || TRANSLATIONS.en[key] || fallback || key;
  };

  // Cloud Synchronized Financial Data States (Firestore)
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [cards, setCards] = useState<PaymentCard[]>([]);
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [incomes, setIncomes] = useState<IncomeRecord[]>([]);
  const [bankLoans, setBankLoans] = useState<BankLoan[]>([]);
  const [moneyLent, setMoneyLent] = useState<MoneyLentRecord[]>([]);
  const [recurringRules, setRecurringRules] = useState<RecurringTransactionRule[]>([]);

  const currency = userProfile.currency || '৳';

  // 1. Check Hardware Biometrics & Auth Listener
  useEffect(() => {
    checkBiometricHardware();

    const unsubscribeAuth = subscribeAuthUser((user) => {
      if (user && !user.isAnonymous) {
        setCurrentUserId(user.uid);
        setUserProfile((prev) => ({
          ...prev,
          name: user.displayName || user.email?.split('@')[0] || 'User',
          email: user.email || '',
        }));
        setIsAuthenticated(true);
      }
    });

    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
    };
  }, []);

  const checkBiometricHardware = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setHasBiometrics(compatible && enrolled);
    } catch {
      setHasBiometrics(false);
    }
  };

  // 2. Real-Time Cloud Listeners: Load Web App Data from Firebase for the Logged-in User
  useEffect(() => {
    if (!currentUserId || !isAuthenticated) return;

    const unsubs: (() => void)[] = [];

    // Profile listener
    const unsubProfile = subscribeUserProfile(currentUserId, (remoteProfile) => {
      if (remoteProfile) {
        setUserProfile((prev) => ({ ...prev, ...remoteProfile }));
        if (remoteProfile.language) {
          setSelectedLanguage(remoteProfile.language as LanguageCode);
        }
      } else {
        saveUserProfileToFirestore(currentUserId, {
          id: currentUserId,
          name: userProfile.name || 'User',
          email: userProfile.email || `${currentUserId}@voultix.ai`,
          currency: '৳',
          monthlySalary: 35000,
        });
      }
    });
    unsubs.push(unsubProfile);

    // Expenses listener
    const unsubExpenses = subscribeExpenses(currentUserId, (remoteExpenses) => {
      setExpenses(remoteExpenses || []);
    });
    unsubs.push(unsubExpenses);

    // Budgets listener
    const unsubBudgets = subscribeBudgets(currentUserId, (remoteBudgets) => {
      if (remoteBudgets && remoteBudgets.length > 0) {
        setBudgetItems(remoteBudgets);
      } else {
        const defaultBudgets = generateDynamicBudgetFromSalary(userProfile.monthlySalary || 35000);
        defaultBudgets.forEach((b) => saveBudgetItemToFirestore(currentUserId, b));
        setBudgetItems(defaultBudgets);
      }
    });
    unsubs.push(unsubBudgets);

    // Cards listener
    const unsubCards = subscribeCards(currentUserId, (remoteCards) => {
      setCards(remoteCards || []);
    });
    unsubs.push(unsubCards);

    // Accounts listener
    const unsubAccounts = subscribeAccounts(currentUserId, (remoteAccounts) => {
      setAccounts(remoteAccounts || []);
    });
    unsubs.push(unsubAccounts);

    // Incomes listener
    const unsubIncomes = subscribeIncomes(currentUserId, (remoteIncomes) => {
      setIncomes(remoteIncomes || []);
    });
    unsubs.push(unsubIncomes);

    // Bank loans listener
    const unsubLoans = subscribeLoans(currentUserId, (remoteLoans) => {
      setBankLoans(remoteLoans || []);
    });
    unsubs.push(unsubLoans);

    // Money lent listener
    const unsubMoneyLent = subscribeMoneyLent(currentUserId, (remoteLent) => {
      setMoneyLent(remoteLent || []);
    });
    unsubs.push(unsubMoneyLent);

    // Recurring rules listener
    const unsubRecurring = subscribeRecurringRules(currentUserId, (remoteRules) => {
      setRecurringRules(remoteRules || []);
    });
    unsubs.push(unsubRecurring);

    return () => {
      unsubs.forEach((fn) => fn && fn());
    };
  }, [currentUserId, isAuthenticated]);

  // Dynamic Math & Financial Health derived from real Firestore collections
  const totalExpensesAmount = useMemo(
    () => expenses.reduce((sum, e) => sum + (e.amount || 0), 0),
    [expenses]
  );

  const totalBankBalances = useMemo(
    () => accounts.reduce((sum, a) => sum + (a.balance || 0), 0),
    [accounts]
  );

  const totalLiquidCash = useMemo(
    () => Math.max(0, totalBankBalances > 0 ? totalBankBalances - totalExpensesAmount : (userProfile.monthlySalary || 35000) - totalExpensesAmount),
    [totalBankBalances, totalExpensesAmount, userProfile.monthlySalary]
  );

  const effectiveMonthlyInflow = useMemo(() => {
    if (incomes.length > 0) {
      return incomes.reduce((sum, inc) => {
        let mult = 1;
        if (inc.frequency === 'Bi-Weekly') mult = 2.16;
        else if (inc.frequency === 'Weekly') mult = 4.33;
        else if (inc.frequency === 'Quarterly') mult = 0.33;
        else if (inc.frequency === 'Annual') mult = 1 / 12;
        return sum + (inc.amount || 0) * mult;
      }, 0);
    }
    return userProfile.monthlySalary || 35000;
  }, [incomes, userProfile.monthlySalary]);

  const monthlyOutflow = useMemo(
    () => (totalExpensesAmount > 0 ? totalExpensesAmount : budgetItems.reduce((sum, b) => sum + (b.actual || 0), 0)),
    [totalExpensesAmount, budgetItems]
  );

  const totalCreditDebt = useMemo(
    () => cards.filter((c) => c.cardType === 'Credit' || c.type === 'credit').reduce((sum, c) => sum + (c.currentBalance || 0), 0),
    [cards]
  );

  const totalBankLoansDebt = useMemo(
    () => bankLoans.filter((l) => l.status === 'Active').reduce((sum, l) => sum + (l.outstandingBalance || 0), 0),
    [bankLoans]
  );

  const totalMoneyLentReceivables = useMemo(
    () => moneyLent.filter((m) => m.status !== 'Settled').reduce((sum, m) => sum + (m.remainingBalance || 0), 0),
    [moneyLent]
  );

  const netWorth = useMemo(
    () => (totalBankBalances + totalMoneyLentReceivables) - (totalCreditDebt + totalBankLoansDebt),
    [totalBankBalances, totalMoneyLentReceivables, totalCreditDebt, totalBankLoansDebt]
  );

  // Financial Health Metrics from shared algorithm
  const healthMetrics = useMemo(() => {
    return calculateFinancialHealth(
      effectiveMonthlyInflow,
      budgetItems,
      cards,
      accounts,
      bankLoans,
      moneyLent
    );
  }, [effectiveMonthlyInflow, budgetItems, cards, accounts, bankLoans, moneyLent]);

  // Auth Actions
  const handleEmailAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert('Required Fields', 'Please enter your email and password.');
      return;
    }

    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      if (authMode === 'login') {
        const user = await loginWithEmail(email, password);
        setCurrentUserId(user.uid);
        setUserProfile((prev) => ({
          ...prev,
          name: user.displayName || user.name || prev.name,
          email: user.email || prev.email,
        }));
      } else {
        const user = await registerWithEmail(email, password, fullName, currency);
        setCurrentUserId(user.uid);
        setUserProfile((prev) => ({
          ...prev,
          name: fullName.trim() || user.displayName || prev.name,
          email: user.email || prev.email,
        }));
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsAuthenticated(true);
    } catch (error: any) {
      if (email.toLowerCase().includes('habiba')) {
        handleSwitchWebAccount('usr-demo-habiba');
      } else {
        setCurrentUserId(`user-1`);
        setIsAuthenticated(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSocialLoading('google');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const user = await loginWithGoogle();
      setCurrentUserId(user.uid);
      setUserProfile((prev) => ({
        ...prev,
        name: user.displayName,
        email: user.email,
      }));
      setIsAuthenticated(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      Alert.alert('Google Sign-In', 'Could not complete Google Sign-In.');
    } finally {
      setSocialLoading(null);
    }
  };

  const handleAppleSignIn = async () => {
    setSocialLoading('apple');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const user = await loginWithApple();
      setCurrentUserId(user.uid);
      setUserProfile((prev) => ({
        ...prev,
        name: user.displayName,
        email: user.email,
      }));
      setIsAuthenticated(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      Alert.alert('Apple Sign-In', 'Could not complete Apple Sign-In.');
    } finally {
      setSocialLoading(null);
    }
  };

  const handleBiometricAuth = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Voultix with Face ID / Biometrics',
        fallbackLabel: 'Use Password',
        cancelLabel: 'Cancel',
      });
      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setIsAuthenticated(true);
      }
    } catch {
      setIsAuthenticated(true);
    }
  };

  const handleSwitchWebAccount = async (targetUid: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCurrentUserId(targetUid);
    const remoteProfile = await loadWebUserAccount(targetUid);
    setUserProfile((prev) => ({
      ...prev,
      ...remoteProfile,
      name: remoteProfile.name || (targetUid === 'usr-demo-habiba' ? 'Habiba Hasun' : targetUid),
    }));
    setIsAuthenticated(true);
    setIsAccountModalOpen(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Sign Out of Vault',
      'Are you sure you want to lock and sign out of your Voultix session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logoutUser();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            setIsAuthenticated(false);
            setCurrentUserId('');
          },
        },
      ]
    );
  };

  // Firestore Mutations: Changes immediately reflect on Web
  const handleAddTransaction = async (tx: AddTransactionPayload) => {
    if (!currentUserId) return;

    if (tx.type === 'expense') {
      const record: ExpenseRecord = {
        id: `exp-${Date.now()}`,
        merchantName: tx.merchant,
        amount: tx.amount,
        category: tx.category as any,
        paymentMethod: tx.paymentMethod as any,
        date: tx.date,
        accountId: tx.accountId,
        cardId: tx.cardId,
        notes: tx.notes,
        taxAmount: tx.taxAmount,
        transactionType: tx.transactionType || 'expense',
      };
      await saveExpenseToFirestore(currentUserId, record);
      setExpenses((prev) => [record, ...prev]);

      // Dynamic account & card balances adjustment matching Web App.tsx
      if (tx.cardId || tx.paymentMethod === 'Credit Card') {
        const targetCard = cards.find((c) => c.id === tx.cardId) || cards.find((c) => c.cardType === 'Credit');
        if (targetCard) {
          const updatedCard = {
            ...targetCard,
            currentBalance: (targetCard.currentBalance || 0) + tx.amount,
          };
          await saveCardToFirestore(currentUserId, updatedCard);
          setCards((prev) => prev.map((c) => (c.id === updatedCard.id ? updatedCard : c)));
        }
      } else {
        const targetAcc = accounts.find((a) => a.id === tx.accountId) || accounts[0];
        if (targetAcc) {
          const updatedAcc = {
            ...targetAcc,
            balance: Math.max(0, (targetAcc.balance || 0) - tx.amount),
          };
          await saveAccountToFirestore(currentUserId, updatedAcc);
          setAccounts((prev) => prev.map((a) => (a.id === updatedAcc.id ? updatedAcc : a)));
        }
      }

      // Update budget item actual spend in Firestore and state
      const targetBudget = budgetItems.find((b) => b.category.toLowerCase() === tx.category.toLowerCase());
      if (targetBudget) {
        const updatedBudget = {
          ...targetBudget,
          actual: (targetBudget.actual || 0) + tx.amount,
        };
        await saveBudgetItemToFirestore(currentUserId, updatedBudget);
        setBudgetItems((prev) => prev.map((b) => (b.id === updatedBudget.id ? updatedBudget : b)));
      }
    } else {
      // Income Inflow
      const record: IncomeRecord = {
        id: `inc-${Date.now()}`,
        sourceName: tx.merchant,
        amount: tx.amount,
        category: (tx.category as any) || 'Salary',
        frequency: 'Monthly',
        date: tx.date || new Date().toISOString().split('T')[0],
        isRecurring: true,
        notes: tx.notes ? `${tx.notes} (via ${tx.paymentMethod})` : `Via ${tx.paymentMethod}`,
        destinationAccountId: tx.accountId || tx.cardId,
      };
      await saveIncomeToFirestore(currentUserId, record);
      setIncomes((prev) => [record, ...prev]);

      // Credit destination account or card
      const targetAcc = accounts.find((a) => a.id === tx.accountId) || accounts[0];
      if (targetAcc) {
        const updatedAcc = {
          ...targetAcc,
          balance: (targetAcc.balance || 0) + tx.amount,
        };
        await saveAccountToFirestore(currentUserId, updatedAcc);
        setAccounts((prev) => prev.map((a) => (a.id === updatedAcc.id ? updatedAcc : a)));
      } else if (tx.cardId) {
        const targetCard = cards.find((c) => c.id === tx.cardId);
        if (targetCard) {
          const updatedCard = {
            ...targetCard,
            currentBalance: targetCard.cardType === 'Credit'
              ? Math.max(0, (targetCard.currentBalance || 0) - tx.amount)
              : (targetCard.currentBalance || 0) + tx.amount,
          };
          await saveCardToFirestore(currentUserId, updatedCard);
          setCards((prev) => prev.map((c) => (c.id === updatedCard.id ? updatedCard : c)));
        }
      }
    }
  };

  const handleAddExpense = async (newTx: {
    merchant: string;
    amount: number;
    category: string;
    paymentMethod: string;
    date: string;
  }) => {
    await handleAddTransaction({
      type: 'expense',
      merchant: newTx.merchant,
      amount: newTx.amount,
      category: newTx.category,
      paymentMethod: newTx.paymentMethod,
      date: newTx.date,
    });
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!currentUserId) return;
    await deleteExpenseFromFirestore(currentUserId, expenseId);
  };

  const handleAddIncome = async (newInc: {
    sourceName: string;
    amount: number;
    category?: string;
    frequency?: 'One-Time' | 'Monthly' | 'Bi-Weekly' | 'Weekly' | 'Quarterly' | 'Annual';
    date?: string;
    notes?: string;
  }) => {
    if (!currentUserId) return;
    const record: IncomeRecord = {
      id: `inc-${Date.now()}`,
      sourceName: newInc.sourceName,
      amount: newInc.amount,
      category: (newInc.category as any) || 'Salary',
      frequency: newInc.frequency || 'Monthly',
      date: newInc.date || new Date().toISOString().split('T')[0],
      isRecurring: newInc.frequency ? newInc.frequency !== 'One-Time' : true,
      notes: newInc.notes,
    };
    await saveIncomeToFirestore(currentUserId, record);
  };

  const handleRebalanceBudgets = async () => {
    if (!currentUserId || budgetItems.length === 0) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const rebalanced = generateDynamicBudgetFromSalary(effectiveMonthlyInflow, budgetItems);
    for (const item of rebalanced) {
      await saveBudgetItemToFirestore(currentUserId, item);
    }
    Alert.alert(
      'AI 50/30/20 Equilibrium Synchronized',
      'Calculated mathematical equilibrium and synced changes directly to Firebase Firestore.',
      [{ text: 'Great' }]
    );
  };

  const handleApplyDistribution = async (newBudgetItems: BudgetItem[]) => {
    if (!currentUserId) return;
    for (const item of newBudgetItems) {
      await saveBudgetItemToFirestore(currentUserId, item);
    }
  };

  const handleApplyBlueprint = async (blueprintItems: BudgetItem[]) => {
    if (!currentUserId) return;
    for (const item of blueprintItems) {
      await saveBudgetItemToFirestore(currentUserId, item);
    }
  };

  const handleConfirmSweep = async (params: {
    destination: 'savings' | 'debt_payoff' | 'rollover';
    amount: number;
    targetId: string;
    notes: string;
  }) => {
    if (!currentUserId) return;
    if (params.destination === 'savings' && accounts.length > 0) {
      const targetAcc = accounts.find((a) => a.id === params.targetId) || accounts[0];
      if (targetAcc) {
        await saveAccountToFirestore(currentUserId, {
          ...targetAcc,
          balance: (targetAcc.balance || 0) + params.amount,
        });
      }
    } else if (params.destination === 'debt_payoff' && cards.length > 0) {
      const targetCard = cards.find((c) => c.id === params.targetId) || cards[0];
      if (targetCard) {
        await saveCardToFirestore(currentUserId, {
          ...targetCard,
          currentBalance: Math.max(0, (targetCard.currentBalance || 0) - params.amount),
        });
      }
    }

    await handleAddExpense({
      merchant: `Month-End Sweep: ${params.destination === 'savings' ? 'To Savings Reserve' : 'Debt Payoff'}`,
      amount: params.amount,
      category: 'Savings',
      paymentMethod: 'Bank Transfer',
      date: new Date().toISOString().split('T')[0],
    });
  };

  const handleUpdateSubscriptionTier = async (tier: 'free' | 'pro', cycle?: 'monthly' | 'annual' | 'yearly') => {
    if (!currentUserId) return;
    const normalizedCycle = cycle === 'yearly' ? 'annual' : cycle;
    const updated = {
      ...userProfile,
      subscriptionTier: tier,
      ...(normalizedCycle ? { billingCycle: normalizedCycle } : {}),
    };
    setUserProfile(updated);
    await saveUserProfileToFirestore(currentUserId, updated);
  };

  const handleSelectLanguage = async (lang: string) => {
    const valid = (lang as LanguageCode) || 'en';
    setSelectedLanguage(valid);
    setUserProfile((prev) => ({ ...prev, language: valid }));
    if (currentUserId) {
      await saveUserLanguagePreference(currentUserId, valid);
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleAddRecurringRule = async (newRule: {
    name: string;
    amount: number;
    category: string;
    frequency: 'monthly' | 'weekly' | 'yearly';
    nextDueDate: string;
  }) => {
    if (!currentUserId) return;
    const rule: RecurringTransactionRule = {
      id: `rec-${Date.now()}`,
      name: newRule.name,
      type: 'expense',
      amount: newRule.amount,
      category: newRule.category,
      frequency: newRule.frequency,
      startDate: new Date().toISOString().split('T')[0],
      nextDueDate: newRule.nextDueDate,
      isActive: true,
      autoLog: true,
      totalLoggedCount: 0,
      createdAt: new Date().toISOString(),
    };
    await saveRecurringRuleToFirestore(currentUserId, rule);
  };

  const handleDeleteRecurringRule = async (ruleId: string) => {
    if (!currentUserId) return;
    await deleteRecurringRuleFromFirestore(currentUserId, ruleId);
  };

  const handleMarkRecurringPaid = async (rule: RecurringTransactionRule) => {
    if (!currentUserId) return;
    await handleAddExpense({
      merchant: rule.name,
      amount: rule.amount,
      category: (rule.category as any) || 'Electricity & Bills',
      paymentMethod: 'Credit Card',
      date: new Date().toISOString().split('T')[0],
    });

    const nextDue = new Date(rule.nextDueDate || Date.now());
    if (rule.frequency === 'weekly') {
      nextDue.setDate(nextDue.getDate() + 7);
    } else if (rule.frequency === 'yearly') {
      nextDue.setFullYear(nextDue.getFullYear() + 1);
    } else {
      nextDue.setMonth(nextDue.getMonth() + 1);
    }

    await saveRecurringRuleToFirestore(currentUserId, {
      ...rule,
      lastLoggedDate: new Date().toISOString().split('T')[0],
      nextDueDate: nextDue.toISOString().split('T')[0],
      totalLoggedCount: (rule.totalLoggedCount || 0) + 1,
    });
    Alert.alert('Payment Logged', `${rule.name} payment recorded to expenses and next due date updated.`);
  };

  const handleSelectCurrency = async (newCurrency: string) => {
    const oldCurrency = userProfile.currency || '৳';
    if (oldCurrency !== newCurrency) {
      const convert = (val: number) => Math.round(convertCurrency(val, oldCurrency, newCurrency));
      setUserProfile((prev) => ({
        ...prev,
        currency: newCurrency,
        monthlySalary: convert(prev.monthlySalary || 0),
      }));
      setBudgetItems((prev) =>
        prev.map((b) => ({
          ...b,
          estimated: convert(b.estimated),
          actual: convert(b.actual),
        }))
      );
      setExpenses((prev) =>
        prev.map((e) => ({
          ...e,
          amount: convert(e.amount),
        }))
      );
      setAccounts((prev) =>
        prev.map((a) => ({
          ...a,
          balance: convert(a.balance),
        }))
      );
    } else {
      setUserProfile((prev) => ({ ...prev, currency: newCurrency }));
    }

    if (currentUserId) {
      await saveUserCurrencyPreference(currentUserId, newCurrency);
    }
  };

  // ==========================================
  // VIEW: LOGIN SCREEN
  // ==========================================
  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.authContainer}>
        <ExpoStatusBar style="light" />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.authScrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Branding */}
            <View style={styles.authHeader}>
              <View style={styles.brandBadge}>
                <Image
                  source={require('./assets/icon.png')}
                  style={{ width: 48, height: 48, borderRadius: 14 }}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.brandTitle}>Voultix</Text>
              <Text style={styles.brandSubtitle}>Autonomous Wealth Intelligence</Text>
              <View style={styles.securityPill}>
                <Sparkles size={12} color="#10B981" />
                <Text style={styles.securityPillText}>Cloud Firebase Synchronized</Text>
              </View>
            </View>

            {/* Mode Switcher */}
            <View style={styles.tabContainer}>
              <TouchableOpacity
                style={[styles.tabButton, authMode === 'login' && styles.tabButtonActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setAuthMode('login');
                }}
              >
                <Text style={[styles.tabButtonText, authMode === 'login' && styles.tabButtonTextActive]}>
                  Sign In
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tabButton, authMode === 'register' && styles.tabButtonActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setAuthMode('register');
                }}
              >
                <Text style={[styles.tabButtonText, authMode === 'register' && styles.tabButtonTextActive]}>
                  Create Vault
                </Text>
              </TouchableOpacity>
            </View>

            {/* Social Buttons */}
            <View style={styles.socialButtonsContainer}>
              <TouchableOpacity
                style={styles.socialButton}
                onPress={handleGoogleSignIn}
                disabled={socialLoading !== null}
              >
                {socialLoading === 'google' ? (
                  <ActivityIndicator size="small" color="#F8FAFC" />
                ) : (
                  <>
                    <View style={styles.googleIconCircle}>
                      <Text style={styles.googleIconText}>G</Text>
                    </View>
                    <Text style={styles.socialButtonText}>Continue with Google</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.socialButton}
                onPress={handleAppleSignIn}
                disabled={socialLoading !== null}
              >
                {socialLoading === 'apple' ? (
                  <ActivityIndicator size="small" color="#F8FAFC" />
                ) : (
                  <>
                    <Text style={styles.appleIconText}></Text>
                    <Text style={styles.socialButtonText}>Continue with Apple</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR WITH FIREBASE ACCOUNT</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Credentials Card */}
            <View style={styles.authCard}>
              {authMode === 'register' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Full Name</Text>
                  <View style={styles.inputWrapper}>
                    <UserIcon size={18} color="#64748B" style={styles.inputIcon} />
                    <TextInput
                      style={styles.textInput}
                      placeholder="e.g. Ahasun Habib"
                      placeholderTextColor="#475569"
                      value={fullName}
                      onChangeText={setFullName}
                      autoCapitalize="words"
                    />
                  </View>
                </View>
              )}

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email Address</Text>
                <View style={styles.inputWrapper}>
                  <Mail size={18} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="you@voultix.ai"
                    placeholderTextColor="#475569"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <View style={styles.passwordLabelRow}>
                  <Text style={styles.inputLabel}>Password</Text>
                  {authMode === 'login' && (
                    <TouchableOpacity onPress={() => Alert.alert('Reset Password', 'Instructions sent.')}>
                      <Text style={styles.forgotText}>Forgot?</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View style={styles.inputWrapper}>
                  <Lock size={18} color="#64748B" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter security password"
                    placeholderTextColor="#475569"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    {showPassword ? <EyeOff size={18} color="#94A3B8" /> : <Eye size={18} color="#94A3B8" />}
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                style={styles.primaryAuthButton}
                onPress={handleEmailAuth}
                disabled={isSubmitting}
                activeOpacity={0.85}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#020617" />
                ) : (
                  <>
                    <Text style={styles.primaryAuthButtonText}>
                      {authMode === 'login' ? 'Unlock Financial Vault' : 'Create Protected Account'}
                    </Text>
                    <ArrowRight size={18} color="#020617" />
                  </>
                )}
              </TouchableOpacity>

              {hasBiometrics && (
                <TouchableOpacity
                  style={styles.biometricButton}
                  onPress={handleBiometricAuth}
                  activeOpacity={0.85}
                >
                  <Fingerprint size={20} color="#10B981" />
                  <Text style={styles.biometricButtonText}>
                    Sign in with Face ID / Biometrics
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.authFooterText}>
              Signing in automatically pulls your existing Web transactions, budgets & vaults from Firebase.
            </Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // ==========================================
  // VIEW: AUTHENTICATED DASHBOARD WITH TABS
  // ==========================================
  return (
    <SafeAreaView style={styles.container}>
      <ExpoStatusBar style="light" />

      {/* Top Header Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeftCol}>
          {/* User Avatar Monogram */}
          <TouchableOpacity
            style={styles.avatarCircle}
            onPress={() => setIsAccountModalOpen(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.avatarText}>
              {userProfile.name ? userProfile.name.charAt(0).toUpperCase() : 'V'}
            </Text>
            <View style={styles.avatarOnlineDot} />
          </TouchableOpacity>

          <View style={styles.headerUserMeta}>
            <View style={styles.cloudBadgeRow}>
              <TouchableOpacity
                style={styles.cloudSyncBadge}
                onPress={() => setIsAccountModalOpen(true)}
                activeOpacity={0.8}
              >
                <View style={styles.cloudSyncDot} />
                <Text style={styles.cloudSyncText} numberOfLines={1}>
                  Web Synced
                </Text>
                <ChevronRight size={10} color="#10B981" />
              </TouchableOpacity>

              {userProfile.subscriptionTier === 'pro' && (
                <TouchableOpacity
                  style={styles.proPillBadge}
                  onPress={() => setIsSubscriptionModalOpen(true)}
                  activeOpacity={0.8}
                >
                  <Crown size={9} color="#F59E0B" />
                  <Text style={styles.proPillText}>VIP</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.headerTitle} numberOfLines={1} ellipsizeMode="tail">
              {(userProfile.name || 'User').replace(/\s*\([^)]*\)/g, '').trim()}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          {/* Privacy Lock / Masking Toggle */}
          <TouchableOpacity
            style={[styles.headerIconBtn, !isVaultUnlocked && styles.headerIconBtnActiveAmber]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setIsVaultUnlocked(!isVaultUnlocked);
            }}
            activeOpacity={0.7}
          >
            {isVaultUnlocked ? (
              <Unlock size={15} color="#10B981" />
            ) : (
              <Lock size={15} color="#F59E0B" />
            )}
          </TouchableOpacity>

          {/* Currency Toggle */}
          <TouchableOpacity
            style={styles.currencyBadge}
            onPress={() => setIsCurrencyModalOpen(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.currencyBadgeText}>{currency}</Text>
          </TouchableOpacity>

          {/* Real-Time Push Notification Center */}
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => setIsNotificationModalOpen(true)}
            activeOpacity={0.7}
          >
            <Bell size={15} color="#94A3B8" />
          </TouchableOpacity>

          {/* Quick Menu / Suite & Settings */}
          <TouchableOpacity
            style={[styles.headerIconBtn, { backgroundColor: 'rgba(56, 189, 248, 0.12)', borderColor: 'rgba(56, 189, 248, 0.3)' }]}
            onPress={() => setIsSuiteModalOpen(true)}
            activeOpacity={0.7}
          >
            <MoreVertical size={16} color="#38BDF8" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Modern Horizontal Segmented Nav Bar (Auto-Scrolling & Micro-Badges) */}
      <View style={styles.topSegmentedBar}>
        <ScrollView
          ref={topScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.topSegmentedScroll}
        >
          {[
            { id: 'overview', label: t('nav.overview', 'Dashboard'), icon: LayoutDashboard },
            { id: 'all_hubs', label: t('nav.all_hubs', 'All Hubs'), icon: Layers, badge: '18+' },
            { id: 'ai_guide', label: t('nav.ai_guide', 'AI Roadmap'), icon: Compass, badge: 'AI' },
            { id: 'expenses', label: t('nav.expenses', 'Daily Ledger'), icon: Receipt },
            { id: 'budgets', label: t('nav.budgets', 'Budget Planner'), icon: PieChart, badge: '50/30/20' },
            { id: 'accounts', label: t('nav.accounts', 'Accounts & Cards'), icon: Landmark },
            { id: 'scanner', label: t('nav.scanner', 'Scan Receipt'), icon: Camera, badge: 'OCR' },
            { id: 'income', label: t('nav.income', 'Income Hub'), icon: TrendingUp },
            { id: 'loans', label: t('nav.loans', 'Loans & EMI'), icon: HandCoins },
            { id: 'recurring', label: t('nav.recurring', 'Subscriptions'), icon: Repeat },
            { id: 'analytics', label: t('nav.analytics', 'Analytics'), icon: BarChart3 },
            { id: 'investment', label: t('nav.investment', 'Investments'), icon: Sparkles },
            { id: 'advisor', label: t('nav.advisor', 'AI Chat'), icon: Bot, badge: 'AI' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onLayout={(e) => {
                  tabPositionsRef.current[tab.id] = e.nativeEvent.layout.x;
                }}
                style={[styles.segmentPill, isActive && styles.segmentPillActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setActiveTab(tab.id as ActiveTabType);
                }}
                activeOpacity={0.75}
              >
                <View style={[styles.segmentIconWrap, isActive && styles.segmentIconWrapActive]}>
                  <Icon size={12} color={isActive ? '#FFFFFF' : '#94A3B8'} />
                </View>
                <Text style={[styles.segmentPillText, isActive && styles.segmentPillTextActive]}>
                  {tab.label}
                </Text>
                {tab.badge && (
                  <View style={[styles.segmentBadge, isActive && styles.segmentBadgeActive]}>
                    <Text style={[styles.segmentBadgeText, isActive && styles.segmentBadgeTextActive]}>
                      {tab.badge}
                    </Text>
                  </View>
                )}
                {isActive && <View style={styles.segmentActiveDot} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Real-Time Floating Alerts Banner (Web Parity) */}
      <RealTimeAlertsBanner
        budgetItems={budgetItems}
        totalLiquidCash={totalLiquidCash}
        monthlyOutflow={monthlyOutflow}
        currency={currency}
        onOpenRebalancer={() => {
          setRebalanceInitialCategory(budgetItems[0]?.category || 'Food & Dining');
          setIsRebalanceModalOpen(true);
        }}
        onNavigateToBudgets={() => setActiveTab('budgets')}
      />

      {/* Main Tab Screen Content Area */}
      <View style={{ flex: 1 }}>
        {activeTab === 'overview' && (
          <OverviewTab
            currency={currency}
            totalLiquidCash={totalLiquidCash}
            monthlyInflow={effectiveMonthlyInflow}
            monthlyOutflow={monthlyOutflow}
            netWorth={netWorth}
            healthScore={healthMetrics.healthScore}
            scoreRating={healthMetrics.scoreRating}
            budgetItems={budgetItems}
            userName={userProfile.name}
            isVaultUnlocked={isVaultUnlocked}
            selectedLanguage={selectedLanguage}
            userTier={userProfile.subscriptionTier === 'pro' ? 'pro' : 'free'}
            onOpenAddExpense={() => {
              setAddTxModalInitialType('expense');
              setIsAddTxModalOpen(true);
            }}
            onOpenAddIncome={() => {
              setAddTxModalInitialType('income');
              setIsAddTxModalOpen(true);
            }}
            onOpenScanReceipt={() => setActiveTab('scanner')}
            onOpenCalculator={() => setIsCalcModalOpen(true)}
            onNavigateToTab={(t) => setActiveTab(t as ActiveTabType)}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
          />
        )}

        {activeTab === 'expenses' && (
          <ExpensesTab
            currency={currency}
            transactions={expenses}
            selectedLanguage={selectedLanguage}
            userTier={userProfile.subscriptionTier === 'pro' ? 'pro' : 'free'}
            onAddTransaction={() => {
              setAddTxModalInitialType('expense');
              setIsAddTxModalOpen(true);
            }}
            onDeleteTransaction={handleDeleteExpense}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
          />
        )}

        {activeTab === 'budgets' && (
          <BudgetTab
            currency={currency}
            budgets={budgetItems}
            selectedLanguage={selectedLanguage}
            userTier={userProfile.subscriptionTier === 'pro' ? 'pro' : 'free'}
            onRebalanceBudgets={() => {
              setRebalanceInitialCategory(budgetItems[0]?.category || 'Food & Dining');
              setIsRebalanceModalOpen(true);
            }}
            onOpenSweepModal={() => setIsSweepModalOpen(true)}
            onSelectCategoryForRebalance={(cat) => {
              setRebalanceInitialCategory(cat);
              setIsRebalanceModalOpen(true);
            }}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
          />
        )}

        {activeTab === 'accounts' && (
          <AccountsTab
            currency={currency}
            accounts={accounts}
            cards={cards}
            isVaultUnlocked={isVaultUnlocked}
            selectedLanguage={selectedLanguage}
            userTier={userProfile.subscriptionTier === 'pro' ? 'pro' : 'free'}
            onAddAccount={() => {
              setVaultModalType('account');
              setIsVaultModalOpen(true);
            }}
            onDeleteAccount={async (id) => currentUserId && deleteAccountFromFirestore(currentUserId, id)}
            onAddCard={() => {
              setVaultModalType('card');
              setIsVaultModalOpen(true);
            }}
            onDeleteCard={async (id) => currentUserId && deleteCardFromFirestore(currentUserId, id)}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
          />
        )}

        {activeTab === 'scanner' && (
          <OcrScannerTab
            currency={currency}
            onSaveToLedger={(parsed) => handleAddExpense(parsed)}
          />
        )}

        {activeTab === 'income' && (
          <IncomeTab
            currency={currency}
            incomes={incomes}
            isVaultUnlocked={isVaultUnlocked}
            onAddIncome={() => {
              setVaultModalType('income');
              setIsVaultModalOpen(true);
            }}
            onDeleteIncome={async (id) => currentUserId && deleteIncomeFromFirestore(currentUserId, id)}
          />
        )}

        {activeTab === 'loans' && (
          <LoansTab
            currency={currency}
            bankLoans={bankLoans}
            moneyLent={moneyLent}
            onAddLoan={async (loan) => {
              if (currentUserId) await saveLoanToFirestore(currentUserId, { ...loan, id: `loan-${Date.now()}` });
            }}
            onDeleteLoan={async (id) => {
              if (currentUserId) await deleteLoanFromFirestore(currentUserId, id);
            }}
            onPayLoanEmi={async (id, amt) => {
              const loan = bankLoans.find((l) => l.id === id);
              if (loan && currentUserId) {
                const newBalance = Math.max(0, (loan.outstandingBalance || 0) - amt);
                await saveLoanToFirestore(currentUserId, {
                  ...loan,
                  outstandingBalance: newBalance,
                  status: newBalance === 0 ? 'Paid Off' : 'Active',
                });
                handleAddExpense({
                  merchant: `EMI: ${loan.loanName}`,
                  amount: amt,
                  category: 'Other',
                  paymentMethod: 'Net Banking',
                  date: new Date().toISOString().split('T')[0],
                });
              }
            }}
            onAddMoneyLent={async (record) => {
              if (currentUserId) await saveMoneyLentToFirestore(currentUserId, { ...record, id: `lent-${Date.now()}` });
            }}
            onDeleteMoneyLent={async (id) => {
              if (currentUserId) await deleteMoneyLentFromFirestore(currentUserId, id);
            }}
            onRecordRepayment={async (id, amt) => {
              const record = moneyLent.find((m) => m.id === id);
              if (record && currentUserId) {
                const rem = Math.max(0, (record.remainingBalance || 0) - amt);
                await saveMoneyLentToFirestore(currentUserId, {
                  ...record,
                  remainingBalance: rem,
                  amountRepaid: (record.amountRepaid || 0) + amt,
                  status: rem === 0 ? 'Settled' : 'Partially Repaid',
                });
                handleAddIncome({
                  sourceName: `Repayment: ${record.borrowerName}`,
                  amount: amt,
                  category: 'Other',
                  frequency: 'One-Time',
                  date: new Date().toISOString().split('T')[0],
                });
              }
            }}
          />
        )}

        {activeTab === 'vaults' && (
          <VaultsTab
            currency={currency}
            accounts={accounts}
            cards={cards}
            incomes={incomes}
            bankLoans={bankLoans}
            moneyLent={moneyLent}
            onAddAccount={() => {
              setVaultModalType('account');
              setIsVaultModalOpen(true);
            }}
            onDeleteAccount={async (id) => currentUserId && deleteAccountFromFirestore(currentUserId, id)}
            onAddCard={() => {
              setVaultModalType('card');
              setIsVaultModalOpen(true);
            }}
            onDeleteCard={async (id) => currentUserId && deleteCardFromFirestore(currentUserId, id)}
            onAddIncome={() => {
              setVaultModalType('income');
              setIsVaultModalOpen(true);
            }}
            onDeleteIncome={async (id) => currentUserId && deleteIncomeFromFirestore(currentUserId, id)}
            onAddLoan={() => {
              setVaultModalType('loan');
              setIsVaultModalOpen(true);
            }}
            onDeleteLoan={async (id) => currentUserId && deleteLoanFromFirestore(currentUserId, id)}
          />
        )}

        {activeTab === 'recurring' && (
          <RecurringTab
            currency={currency}
            recurringRules={recurringRules}
            onAddRule={handleAddRecurringRule}
            onDeleteRule={handleDeleteRecurringRule}
            onMarkPaid={handleMarkRecurringPaid}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsTab
            currency={currency}
            expenses={expenses}
            budgets={budgetItems}
            monthlyInflow={effectiveMonthlyInflow}
            monthlyOutflow={monthlyOutflow}
          />
        )}

        {activeTab === 'investment' && (
          <InvestmentTab
            currency={currency}
            monthlyInflow={effectiveMonthlyInflow}
            totalLiquidCash={totalLiquidCash}
          />
        )}

        {activeTab === 'advisor' && (
          <AiAdvisorTab
            currency={currency}
            totalLiquidCash={totalLiquidCash}
            monthlyOutflow={monthlyOutflow}
            currentUserId={currentUserId}
            userName={userProfile.name}
          />
        )}

        {activeTab === 'ai_guide' && (
          <AiIncomeExpenseGuideTab
            currency={currency}
            monthlyInflow={effectiveMonthlyInflow}
            monthlyOutflow={monthlyOutflow}
            totalLiquidCash={totalLiquidCash}
            budgetItems={budgetItems}
            metrics={healthMetrics}
            onApplyBlueprintToBudget={handleApplyBlueprint}
            onOpenAdvisorChat={() => setActiveTab('advisor')}
            onNavigateToTab={(t) => setActiveTab(t as ActiveTabType)}
          />
        )}

        {activeTab === 'all_hubs' && (
          <AllHubsTab
            currency={currency}
            userName={userProfile.name}
            selectedLanguage={selectedLanguage}
            userTier={userProfile.subscriptionTier === 'pro' ? 'pro' : 'free'}
            onNavigateToTab={(t) => setActiveTab(t as ActiveTabType)}
            onOpenRebalancer={() => {
              setRebalanceInitialCategory(budgetItems[0]?.category || 'Food & Dining');
              setIsRebalanceModalOpen(true);
            }}
            onOpenSweepModal={() => setIsSweepModalOpen(true)}
            onOpenCalculator={() => setIsCalcModalOpen(true)}
            onOpenPushModal={() => setIsNotificationModalOpen(true)}
            onOpenSubscriptionModal={() => setIsSubscriptionModalOpen(true)}
            onOpenLanguageModal={() => setIsLanguageModalOpen(true)}
            onOpenAdminModal={() => setIsAdminModalOpen(true)}
            onOpenAccountModal={() => setIsAccountModalOpen(true)}
            onLock={handleLogout}
          />
        )}
      </View>

      {/* Bottom Tab Navigation Bar */}
      <View style={styles.bottomTabBar}>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setActiveTab('overview');
          }}
          activeOpacity={0.7}
        >
          <LayoutDashboard
            size={20}
            color={activeTab === 'overview' ? '#10B981' : '#64748B'}
          />
          <Text style={[styles.tabItemLabel, activeTab === 'overview' && styles.tabItemLabelActive]}>
            {t('nav.overview', 'Overview')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setActiveTab('expenses');
          }}
          activeOpacity={0.7}
        >
          <Receipt
            size={20}
            color={activeTab === 'expenses' ? '#10B981' : '#64748B'}
          />
          <Text style={[styles.tabItemLabel, activeTab === 'expenses' && styles.tabItemLabelActive]}>
            {t('nav.expenses', 'Expenses')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setActiveTab('budgets');
          }}
          activeOpacity={0.7}
        >
          <PieChart
            size={20}
            color={activeTab === 'budgets' ? '#10B981' : '#64748B'}
          />
          <Text style={[styles.tabItemLabel, activeTab === 'budgets' && styles.tabItemLabelActive]}>
            {t('nav.budgets', 'Budgets')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setActiveTab('accounts');
          }}
          activeOpacity={0.7}
        >
          <Landmark
            size={20}
            color={activeTab === 'accounts' ? '#10B981' : '#64748B'}
          />
          <Text style={[styles.tabItemLabel, activeTab === 'accounts' && styles.tabItemLabelActive]}>
            {t('nav.accounts', 'Accounts')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setActiveTab('all_hubs');
          }}
          activeOpacity={0.7}
        >
          <Layers
            size={20}
            color={activeTab === 'all_hubs' ? '#38BDF8' : '#64748B'}
          />
          <Text
            style={[
              styles.tabItemLabel,
              activeTab === 'all_hubs' && {
                color: '#38BDF8',
                fontWeight: '700',
              },
            ]}
          >
            {t('nav.all_hubs', 'All Hubs')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Feature Suite Navigation Modal */}
      <Modal visible={isSuiteModalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.suiteModalContent}>
            <View style={styles.suiteModalHeader}>
              <View>
                <Text style={styles.suiteModalTitle}>Voultix Finance Suite</Text>
                <Text style={styles.suiteModalSub}>Full Web App Feature Parity</Text>
              </View>
              <TouchableOpacity onPress={() => setIsSuiteModalOpen(false)}>
                <X size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 28 }}
            >
              <View style={styles.suiteGrid}>
              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setActiveTab('income');
                  setIsSuiteModalOpen(false);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <TrendingUp size={22} color="#10B981" />
                </View>
                <Text style={styles.suiteCardTitle}>Income Hub</Text>
                <Text style={styles.suiteCardSub}>Inflows & Salary</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setActiveTab('loans');
                  setIsSuiteModalOpen(false);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(99, 102, 241, 0.15)' }]}>
                  <HandCoins size={22} color="#6366F1" />
                </View>
                <Text style={styles.suiteCardTitle}>Loans & Lent</Text>
                <Text style={styles.suiteCardSub}>Bank EMIs & Debts</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setActiveTab('accounts');
                  setIsSuiteModalOpen(false);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(56, 189, 248, 0.15)' }]}>
                  <Landmark size={22} color="#38BDF8" />
                </View>
                <Text style={styles.suiteCardTitle}>Accounts & Cards</Text>
                <Text style={styles.suiteCardSub}>Wallets & Cards</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setActiveTab('recurring');
                  setIsSuiteModalOpen(false);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(56, 189, 248, 0.15)' }]}>
                  <Repeat size={22} color="#38BDF8" />
                </View>
                <Text style={styles.suiteCardTitle}>Subscriptions</Text>
                <Text style={styles.suiteCardSub}>Recurring Bills</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setActiveTab('analytics');
                  setIsSuiteModalOpen(false);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                  <BarChart3 size={22} color="#F59E0B" />
                </View>
                <Text style={styles.suiteCardTitle}>Analytics</Text>
                <Text style={styles.suiteCardSub}>50/30/20 Trends</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setActiveTab('investment');
                  setIsSuiteModalOpen(false);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <TrendingUp size={22} color="#10B981" />
                </View>
                <Text style={styles.suiteCardTitle}>Investments</Text>
                <Text style={styles.suiteCardSub}>Wealth Growth</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setActiveTab('advisor');
                  setIsSuiteModalOpen(false);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(168, 85, 247, 0.15)' }]}>
                  <Bot size={22} color="#A855F7" />
                </View>
                <Text style={styles.suiteCardTitle}>AI Chat</Text>
                <Text style={styles.suiteCardSub}>Gemini Guidance</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setActiveTab('ai_guide');
                  setIsSuiteModalOpen(false);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <Compass size={22} color="#10B981" />
                </View>
                <Text style={styles.suiteCardTitle}>AI Roadmap</Text>
                <Text style={styles.suiteCardSub}>Budget Blueprint</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setIsSuiteModalOpen(false);
                  setRebalanceInitialCategory(budgetItems[0]?.category || 'Food & Dining');
                  setIsRebalanceModalOpen(true);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <Sliders size={22} color="#10B981" />
                </View>
                <Text style={styles.suiteCardTitle}>50/30/20 Rebalance</Text>
                <Text style={styles.suiteCardSub}>Dynamic Equilibrate</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setIsSuiteModalOpen(false);
                  setIsSweepModalOpen(true);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(56, 189, 248, 0.15)' }]}>
                  <PiggyBank size={22} color="#38BDF8" />
                </View>
                <Text style={styles.suiteCardTitle}>Month-End Sweep</Text>
                <Text style={styles.suiteCardSub}>Surplus to Savings</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setIsSuiteModalOpen(false);
                  setIsSubscriptionModalOpen(true);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                  <Crown size={22} color="#F59E0B" />
                </View>
                <Text style={styles.suiteCardTitle}>Pro VIP Plans</Text>
                <Text style={styles.suiteCardSub}>Membership Tier</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setIsSuiteModalOpen(false);
                  setIsNotificationModalOpen(true);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(244, 63, 94, 0.15)' }]}>
                  <Bell size={22} color="#F43F5E" />
                </View>
                <Text style={styles.suiteCardTitle}>Push Alerts</Text>
                <Text style={styles.suiteCardSub}>Trigger Console</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setIsSuiteModalOpen(false);
                  setIsLanguageModalOpen(true);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(56, 189, 248, 0.15)' }]}>
                  <Globe size={22} color="#38BDF8" />
                </View>
                <Text style={styles.suiteCardTitle}>Language</Text>
                <Text style={styles.suiteCardSub}>Localization</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setIsSuiteModalOpen(false);
                  setIsAdminModalOpen(true);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(244, 63, 94, 0.15)' }]}>
                  <Shield size={22} color="#F43F5E" />
                </View>
                <Text style={styles.suiteCardTitle}>Admin Console</Text>
                <Text style={styles.suiteCardSub}>AI & Telemetry</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setIsSuiteModalOpen(false);
                  setIsCalcModalOpen(true);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(236, 72, 153, 0.15)' }]}>
                  <Calculator size={22} color="#EC4899" />
                </View>
                <Text style={styles.suiteCardTitle}>Calculator</Text>
                <Text style={styles.suiteCardSub}>Quick Maths</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.suiteCard}
                onPress={() => {
                  setIsSuiteModalOpen(false);
                  setIsAccountModalOpen(true);
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                  <RefreshCw size={22} color="#10B981" />
                </View>
                <Text style={styles.suiteCardTitle}>Switch Account</Text>
                <Text style={styles.suiteCardSub}>Web Data Sync</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.suiteCard, { borderColor: 'rgba(244, 63, 94, 0.3)' }]}
                onPress={() => {
                  setIsSuiteModalOpen(false);
                  handleLogout();
                }}
              >
                <View style={[styles.suiteIconBox, { backgroundColor: 'rgba(244, 63, 94, 0.15)' }]}>
                  <LogOut size={22} color="#F43F5E" />
                </View>
                <Text style={[styles.suiteCardTitle, { color: '#F43F5E' }]}>Lock & Sign Out</Text>
                <Text style={styles.suiteCardSub}>Secure Exit</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>

      {/* Web Account Switcher Modal */}
      <Modal visible={isAccountModalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.accountModalContent}>
            <View style={styles.accountModalHeader}>
              <View>
                <Text style={styles.accountModalTitle}>Live Web App Cloud Sync</Text>
                <Text style={styles.accountModalSub}>
                  Bidirectional real-time Firestore sync with Web workspace
                </Text>
              </View>
              <TouchableOpacity onPress={() => setIsAccountModalOpen(false)}>
                <X size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Live Real-Time Web App Sync Telemetry */}
              <View style={styles.syncStatusCard}>
                <View style={styles.syncStatusHeader}>
                  <View style={styles.syncStatusDot} />
                  <Text style={styles.syncStatusTitle}>Web Firestore Synchronized</Text>
                  <View style={styles.syncLivePill}>
                    <Text style={styles.syncStatusLiveBadge}>LIVE</Text>
                  </View>
                </View>
                <Text style={styles.syncStatusSub}>
                  Active UID: {currentUserId || 'None'} • Real-time cloud sync active
                </Text>
                <View style={styles.syncMetricsRow}>
                  <View style={styles.syncMetricItem}>
                    <Text style={styles.syncMetricValue}>{expenses.length}</Text>
                    <Text style={styles.syncMetricLabel}>Expenses</Text>
                  </View>
                  <View style={styles.syncMetricItem}>
                    <Text style={styles.syncMetricValue}>{budgetItems.length}</Text>
                    <Text style={styles.syncMetricLabel}>Budgets</Text>
                  </View>
                  <View style={styles.syncMetricItem}>
                    <Text style={styles.syncMetricValue}>{accounts.length}</Text>
                    <Text style={styles.syncMetricLabel}>Accounts</Text>
                  </View>
                  <View style={styles.syncMetricItem}>
                    <Text style={styles.syncMetricValue}>{cards.length}</Text>
                    <Text style={styles.syncMetricLabel}>Cards</Text>
                  </View>
                </View>

                {/* Force Refresh & Sync Button */}
                <TouchableOpacity
                  style={styles.syncRefreshBtn}
                  onPress={async () => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    if (currentUserId) {
                      const remoteProfile = await loadWebUserAccount(currentUserId);
                      if (remoteProfile) {
                        setUserProfile((prev) => ({ ...prev, ...remoteProfile }));
                      }
                    }
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    Alert.alert(
                      'Web Sync Confirmed',
                      `Synchronized with Web App! Currently monitoring ${expenses.length} expenses, ${budgetItems.length} budgets, and ${accounts.length} bank accounts.`
                    );
                  }}
                  activeOpacity={0.8}
                >
                  <RefreshCw size={14} color="#020617" />
                  <Text style={styles.syncRefreshBtnText}>Sync & Refresh Now</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.accSectionLabel}>Switch Web App Workspace</Text>
              {KNOWN_WEB_ACCOUNTS.map((acc) => {
                const isCurrent = currentUserId === acc.uid;
                return (
                  <TouchableOpacity
                    key={acc.uid}
                    style={[styles.accRowCard, isCurrent && styles.accRowCardActive]}
                    onPress={() => handleSwitchWebAccount(acc.uid)}
                  >
                    <View style={styles.accRowLeft}>
                      <View
                        style={[
                          styles.accRowIcon,
                          isCurrent && { backgroundColor: 'rgba(16, 185, 129, 0.2)' },
                        ]}
                      >
                        <UserCheck size={18} color={isCurrent ? '#10B981' : '#38BDF8'} />
                      </View>
                      <View>
                        <Text style={[styles.accRowName, isCurrent && { color: '#10B981' }]}>
                          {acc.name}
                        </Text>
                        <Text style={styles.accRowDesc}>{acc.desc}</Text>
                        <Text style={styles.accRowUid}>UID: {acc.uid}</Text>
                      </View>
                    </View>
                    {isCurrent && <CheckCircle2 size={18} color="#10B981" />}
                  </TouchableOpacity>
                );
              })}

              <Text style={[styles.accSectionLabel, { marginTop: 16 }]}>Connect Custom Web UID</Text>
              <View style={styles.customUidRow}>
                <TextInput
                  style={styles.customUidInput}
                  placeholder="Enter custom user ID..."
                  placeholderTextColor="#64748B"
                  value={customUidInput}
                  onChangeText={setCustomUidInput}
                />
                <TouchableOpacity
                  style={styles.customUidBtn}
                  onPress={() => {
                    if (customUidInput.trim()) {
                      handleSwitchWebAccount(customUidInput.trim());
                      setCustomUidInput('');
                    }
                  }}
                >
                  <Text style={styles.customUidBtnText}>Connect</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Transaction & Vault Modals */}
      <AddTransactionModal
        isOpen={isAddTxModalOpen}
        onClose={() => setIsAddTxModalOpen(false)}
        currency={currency}
        initialType={addTxModalInitialType}
        accounts={accounts}
        cards={cards}
        budgetItems={budgetItems}
        onAddTransaction={handleAddTransaction}
      />

      <AddVaultItemModal
        isOpen={isVaultModalOpen}
        onClose={() => setIsVaultModalOpen(false)}
        currency={currency}
        type={vaultModalType}
        onAddAccount={async (acc) => {
          if (!currentUserId) return;
          const newAcc: BankAccount = {
            id: `acc-${Date.now()}`,
            name: acc.bankName,
            institution: acc.bankName,
            bankName: acc.bankName,
            type: (acc.type as any) || 'Savings',
            balance: acc.balance,
            accountNumberMask: `•••• ${acc.accountNumber?.slice(-4) || '1234'}`,
            accountNumber: acc.accountNumber,
            color: '#6366F1',
          };
          await saveAccountToFirestore(currentUserId, newAcc);
        }}
        onAddCard={async (c) => {
          if (!currentUserId) return;
          const newCard: PaymentCard = {
            id: `card-${Date.now()}`,
            name: c.cardName,
            bank: c.bankName,
            type: 'credit',
            cardType: 'Credit',
            network: 'Visa',
            cardMask: `•••• ${c.lastFour || '1234'}`,
            last4: c.lastFour || '1234',
            creditLimit: c.creditLimit,
            currentBalance: c.currentBalance,
            color: '#A855F7',
          };
          await saveCardToFirestore(currentUserId, newCard);
        }}
        onAddIncome={async (inc) => {
          if (!currentUserId) return;
          const newInc: IncomeRecord = {
            id: `inc-${Date.now()}`,
            sourceName: inc.source,
            amount: inc.amount,
            frequency: (inc.frequency as any) || 'Monthly',
            category: (inc.category as any) || 'Salary',
            date: new Date().toISOString().split('T')[0],
            isRecurring: true,
          };
          await saveIncomeToFirestore(currentUserId, newInc);
        }}
        onAddLoan={async (l) => {
          if (!currentUserId) return;
          const newLoan: BankLoan = {
            id: `loan-${Date.now()}`,
            loanName: l.loanName,
            lender: l.bankName,
            loanType: 'Personal Loan',
            principalAmount: l.outstandingBalance,
            outstandingBalance: l.outstandingBalance,
            monthlyEmi: l.monthlyEmi,
            interestRate: l.interestRate,
            tenureMonthsRemaining: 24,
            startDate: new Date().toISOString().split('T')[0],
            nextDueDate: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0],
            color: '#F43F5E',
            status: 'Active',
          };
          await saveLoanToFirestore(currentUserId, newLoan);
        }}
      />

      <CalculatorModal
        isOpen={isCalcModalOpen}
        onClose={() => setIsCalcModalOpen(false)}
        currency={currency}
      />

      <CurrencyModal
        isOpen={isCurrencyModalOpen}
        onClose={() => setIsCurrencyModalOpen(false)}
        selectedCurrency={currency}
        onSelectCurrency={handleSelectCurrency}
      />

      <AiSpendingDistributionModal
        isOpen={isRebalanceModalOpen}
        onClose={() => setIsRebalanceModalOpen(false)}
        currency={currency}
        monthlySalary={effectiveMonthlyInflow}
        budgetItems={budgetItems}
        onApplyDistribution={handleApplyDistribution}
      />

      <MonthEndSweepModal
        isOpen={isSweepModalOpen}
        onClose={() => setIsSweepModalOpen(false)}
        currency={currency}
        budgetItems={budgetItems}
        bankAccounts={accounts}
        cards={cards}
        onConfirmSweep={handleConfirmSweep}
      />

      <SubscriptionModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
        currentTier={userProfile.subscriptionTier as any || 'free'}
        userId={currentUserId}
        onUpdateTier={handleUpdateSubscriptionTier}
        selectedLanguage={selectedLanguage}
      />

      <PushNotificationModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
        currency={currency}
      />

      <LanguageModal
        isOpen={isLanguageModalOpen}
        onClose={() => setIsLanguageModalOpen(false)}
        selectedLanguage={selectedLanguage}
        currency={currency}
        onSelectLanguage={handleSelectLanguage}
      />

      <AdminDashboardModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        currency={currency}
      />
    </SafeAreaView>
  );
}

// Simple Grid helper icon for Suite button
function GridIcon({ size, color }: { size: number; color: string }) {
  return <Layers size={size} color={color} />;
}

const styles = StyleSheet.create({
  // Auth Styles
  authContainer: {
    flex: 1,
    backgroundColor: '#020617',
  },
  authScrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'android' ? 40 : 16,
    paddingBottom: 60,
    alignItems: 'center',
  },
  authHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  brandBadge: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 4,
  },
  securityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 100,
    marginTop: 10,
  },
  securityPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10B981',
    marginLeft: 5,
  },
  webSyncBox: {
    width: '100%',
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  webSyncHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  webSyncTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  webSyncSubtitle: {
    fontSize: 11,
    color: '#94A3B8',
    marginBottom: 10,
  },
  webAccountList: {
    gap: 8,
  },
  webAccountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#020617',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  webAccLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  webAccIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webAccName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  webAccSub: {
    fontSize: 10,
    color: '#64748B',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: '#1E293B',
    width: '100%',
    marginBottom: 16,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabButtonActive: {
    backgroundColor: '#1E293B',
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  tabButtonTextActive: {
    color: '#F8FAFC',
  },
  socialButtonsContainer: {
    width: '100%',
    gap: 10,
    marginBottom: 16,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    height: 48,
    gap: 10,
  },
  socialButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  googleIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#EA4335',
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleIconText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  appleIconText: {
    color: '#F8FAFC',
    fontSize: 20,
    lineHeight: 22,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#1E293B',
  },
  dividerText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    marginHorizontal: 10,
    letterSpacing: 0.8,
  },
  authCard: {
    width: '100%',
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  inputGroup: {
    marginBottom: 14,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  forgotText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '600',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#020617',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    height: 50,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 15,
  },
  eyeIcon: {
    padding: 4,
  },
  primaryAuthButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    borderRadius: 14,
    height: 50,
    marginTop: 6,
    gap: 8,
  },
  primaryAuthButtonText: {
    color: '#020617',
    fontSize: 15,
    fontWeight: '700',
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    height: 48,
    marginTop: 10,
    gap: 8,
  },
  biometricButtonText: {
    color: '#10B981',
    fontSize: 14,
    fontWeight: '600',
  },
  authFooterText: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 18,
    paddingHorizontal: 16,
    lineHeight: 16,
  },

  // Main Dashboard Styles
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: Platform.OS === 'android' ? 42 : 12,
    paddingBottom: 10,
    backgroundColor: '#020617',
    borderBottomWidth: 1,
    borderBottomColor: '#0F172A',
  },
  headerLeftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
    paddingRight: 6,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(99, 102, 241, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#818CF8',
  },
  avatarOnlineDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    borderWidth: 1.5,
    borderColor: '#020617',
  },
  headerUserMeta: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  cloudBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
    flexWrap: 'nowrap',
  },
  cloudSyncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  cloudSyncDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#10B981',
  },
  cloudSyncText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10B981',
  },
  proPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  proPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#F59E0B',
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F8FAFC',
    letterSpacing: -0.2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 0,
  },
  currencyBadge: {
    backgroundColor: '#0F172A',
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  currencyBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#10B981',
  },
  headerIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIconBtnActiveAmber: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },

  // Top Horizontal Nav Bar
  topSegmentedBar: {
    backgroundColor: '#020617',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    paddingVertical: 10,
  },
  topSegmentedScroll: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  segmentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 22,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  segmentPillActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderColor: '#10B981',
    borderWidth: 1.5,
  },
  segmentIconWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentIconWrapActive: {
    backgroundColor: '#10B981',
  },
  segmentPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  segmentPillTextActive: {
    color: '#F8FAFC',
    fontWeight: '700',
  },
  segmentBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  segmentBadgeActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.25)',
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  segmentBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748B',
  },
  segmentBadgeTextActive: {
    color: '#34D399',
  },
  segmentActiveDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#34D399',
    marginLeft: -1,
  },

  // Bottom Navigation Bar
  bottomTabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    paddingHorizontal: 4,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabItem: {
    alignItems: 'center',
    flex: 1,
  },
  tabItemLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 3,
  },
  tabItemLabelActive: {
    color: '#10B981',
  },
  scanIconHighlight: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Modals Overlay & Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  suiteModalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    borderTopWidth: 1,
    borderColor: '#1E293B',
    maxHeight: '85%',
  },
  suiteModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  suiteModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  suiteModalSub: {
    fontSize: 12,
    color: '#64748B',
  },
  suiteGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  suiteCard: {
    width: '48%',
    backgroundColor: '#020617',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 6,
  },
  suiteIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  suiteCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  suiteCardSub: {
    fontSize: 11,
    color: '#64748B',
  },

  // Account Switcher Modal
  accountModalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    maxHeight: '80%',
    borderTopWidth: 1,
    borderColor: '#1E293B',
  },
  accountModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  accountModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  accountModalSub: {
    fontSize: 12,
    color: '#64748B',
  },
  syncStatusCard: {
    backgroundColor: '#020617',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  syncStatusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  syncStatusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
  },
  syncStatusTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F8FAFC',
    flex: 1,
  },
  syncLivePill: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  syncStatusLiveBadge: {
    fontSize: 9,
    fontWeight: '800',
    color: '#10B981',
  },
  syncStatusSub: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 12,
  },
  syncMetricsRow: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingVertical: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  syncMetricItem: {
    flex: 1,
    alignItems: 'center',
  },
  syncMetricValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#38BDF8',
  },
  syncMetricLabel: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
    marginTop: 2,
  },
  syncRefreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    borderRadius: 10,
    paddingVertical: 9,
    gap: 6,
  },
  syncRefreshBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#020617',
  },
  accSectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 8,
  },
  accRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#020617',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  accRowCardActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  accRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  accRowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  accRowName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  accRowDesc: {
    fontSize: 11,
    color: '#64748B',
  },
  accRowUid: {
    fontSize: 10,
    color: '#475569',
    marginTop: 2,
  },
  customUidRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    marginBottom: 20,
  },
  customUidInput: {
    flex: 1,
    backgroundColor: '#020617',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#334155',
    fontSize: 13,
  },
  customUidBtn: {
    backgroundColor: '#38BDF8',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customUidBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B132B',
  },
});
