import React, { useState } from "react";
import {
  Sparkles,
  Camera,
  Plus,
  ArrowRight,
  TrendingUp,
  Wallet,
  Receipt,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  PieChart,
  Calendar,
  DollarSign,
  Tag,
  Clock,
  ArrowUpRight,
  CreditCard,
  Building2,
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  HandCoins,
  Compass,
  Landmark,
  Repeat,
  X,
} from "lucide-react";
import {
  UserProfile,
  FinancialHealthMetrics,
  BudgetItem,
  ExpenseRecord,
  PaymentCard,
  BankAccount,
  BudgetCategory,
  TransactionType,
  IncomeRecord,
  BankLoan,
  MoneyLentRecord,
  RecurringTransactionRule,
} from "../types";
import { DEFAULT_INCOME_CATEGORIES } from "../data/initialData";
import { formatCurrency } from "../utils/finance";
import { FinancialHealthScore } from "./FinancialHealthScore";
import {
  DocumentVerificationEntry,
  useVerificationForm,
  validateVerificationForm,
  buildExpensePayload,
  buildIncomePayload,
} from "./DocumentVerificationEntry";
import { useLanguage } from "../i18n/LanguageContext";

interface ExecutiveOverviewHubProps {
  userProfile: UserProfile;
  metrics: FinancialHealthMetrics;
  budgetItems: BudgetItem[];
  expenses: ExpenseRecord[];
  cards: PaymentCard[];
  accounts: BankAccount[];
  incomes?: IncomeRecord[];
  loans?: BankLoan[];
  moneyLent?: MoneyLentRecord[];
  recurringRules?: RecurringTransactionRule[];
  currency: string;
  isVaultUnlocked: boolean;
  onOpenAdvisor: () => void;
  onOpenCardsAccounts: () => void;
  onNavigateToTab: (tab: string) => void;
  onAddManualExpense: (expense: Omit<ExpenseRecord, "id">) => void;
  onAddIncome?: (income: Omit<IncomeRecord, "id">, creditAccountId?: string) => void;
  categories: BudgetCategory[];
  onTransferCategoryFunds?: (
    sourceCategory: BudgetCategory,
    destCategory: BudgetCategory,
    amount: number
  ) => void;
  onUpdateAccount?: (account: BankAccount) => void;
}

export const ExecutiveOverviewHub: React.FC<ExecutiveOverviewHubProps> = ({
  userProfile,
  metrics,
  budgetItems,
  expenses,
  cards,
  accounts,
  incomes = [],
  loans = [],
  moneyLent = [],
  recurringRules = [],
  currency,
  isVaultUnlocked,
  onOpenAdvisor,
  onOpenCardsAccounts,
  onNavigateToTab,
  onAddManualExpense,
  onAddIncome,
  categories,
  onTransferCategoryFunds,
  onUpdateAccount,
}) => {
  const { t } = useLanguage();

  // Quick Add Modal State (Supports both Expense & Income)
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);
  const [showAdjustBalanceModal, setShowAdjustBalanceModal] = useState(false);
  const [adjustBalanceInput, setAdjustBalanceInput] = useState<number | "">("");
  const [showHealthRatios, setShowHealthRatios] = useState(false);
  const [quickFormError, setQuickFormError] = useState<string | null>(null);

  // Special outflow form state (ATM Cash / Card Bill / Loan EMI)
  const [activeQuickType, setActiveQuickType] = useState<TransactionType>("expense");
  const [merchantName, setMerchantName] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [quickAccountId, setQuickAccountId] = useState<string>(accounts[0]?.id || "");
  const [quickTargetCardId, setQuickTargetCardId] = useState<string>(
    cards.find(c => c.cardType === 'Credit' || c.type === 'credit')?.id || ""
  );
  const [quickLoanName, setQuickLoanName] = useState("");

  // Shared "Document Verification & Entry" form (Purchase expenses + Income)
  const {
    form: quickForm,
    patchForm: patchQuickForm,
    resetForm: resetQuickForm,
    derived: quickDerived,
  } = useVerificationForm({
    categories,
    incomeCategories: DEFAULT_INCOME_CATEGORIES,
    bankAccounts: accounts,
    cards,
  });

  // Budget calculations
  const totalEstimated = budgetItems.reduce((acc, b) => acc + b.estimated, 0);
  const totalActual = budgetItems.reduce((acc, b) => acc + b.actual, 0);
  const budgetSpentPct = totalEstimated > 0 ? Math.round((totalActual / totalEstimated) * 100) : 0;
  const netSurplus = (metrics.monthlyIncome || userProfile.monthlySalary) - totalActual;
  const remainingBudget = totalEstimated - totalActual;

  // Top spending categories sorted by actual spend
  const topCategories = [...budgetItems]
    .sort((a, b) => b.actual - a.actual)
    .slice(0, 4);

  // Recent 6 combined transactions (Expenses & Incomes)
  const recentTransactions = [
    ...expenses.map((e) => ({
      id: e.id,
      title: e.merchantName,
      amount: e.amount,
      date: e.date,
      category: e.category,
      paymentOrAccount: e.paymentMethod,
      isIncome: false,
    })),
    ...incomes.map((i) => {
      const acc = accounts.find((a) => a.id === i.destinationAccountId);
      return {
        id: i.id,
        title: i.sourceName,
        amount: i.amount,
        date: i.date,
        category: i.category,
        paymentOrAccount: acc ? acc.name : "Cash / Direct",
        isIncome: true,
      };
    }),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    let finalMerchant = merchantName.trim();
    let finalMethod: "Credit Card" | "Debit Card" | "Cash" | "UPI / Digital Wallet" | "Net Banking" =
      "Net Banking";

    if (activeQuickType === "cash_withdrawal") {
      const acc = accounts.find(b => b.id === quickAccountId);
      finalMerchant = finalMerchant || (acc ? `ATM Withdrawal - ${acc.institution || acc.name}` : "ATM Cash Withdrawal");
      finalMethod = "Debit Card";
    } else if (activeQuickType === "credit_card_payment") {
      const card = cards.find(c => c.id === quickTargetCardId);
      finalMerchant = finalMerchant || (card ? `Credit Card Bill - ${card.name} (${card.cardMask || '••••'})` : "Credit Card Bill Payment");
    } else if (activeQuickType === "loan_payment") {
      finalMerchant = quickLoanName.trim() || finalMerchant || "Loan / EMI Payment";
    } else {
      // Purchase expenses go through the shared Document Verification form
      return;
    }

    if (!finalMerchant) return;

    onAddManualExpense({
      merchantName: finalMerchant,
      amount: Number(amount),
      date: date || new Date().toISOString().split("T")[0],
      category: "Other",
      paymentMethod: finalMethod,
      transactionType: activeQuickType,
      accountId: quickAccountId || undefined,
      targetCardId: activeQuickType === "credit_card_payment" ? quickTargetCardId || undefined : undefined,
      loanName: activeQuickType === "loan_payment" ? (quickLoanName || finalMerchant) : undefined,
      notes: `Quick entry via ${activeQuickType.replace(/_/g, ' ')}`,
    });

    setMerchantName("");
    setAmount("");
    setQuickLoanName("");
    setShowQuickAddModal(false);
  };

  // Confirm handler for the shared "Document Verification & Entry" form
  const handleQuickVerificationConfirm = () => {
    const validationError = validateVerificationForm(quickForm, quickDerived, currency);
    if (validationError) {
      setQuickFormError(validationError);
      return;
    }

    if (quickForm.transactionType === "expense") {
      onAddManualExpense({
        ...buildExpensePayload(quickForm, quickDerived),
        transactionType: "expense",
        notes: quickForm.notes.trim() || "Quick entry",
      });
    } else if (onAddIncome) {
      onAddIncome(
        buildIncomePayload(quickForm, quickDerived),
        quickForm.depositAccountId || undefined
      );
    }

    setShowQuickAddModal(false);
    resetQuickForm();
  };

  // Executive Net Worth & Multi-Hub Calculations
  const totalBankBalances = accounts.reduce((s, a) => s + a.balance, 0);

  // Liquid / Everyday Spending Accounts (Excluding locked Savings, Emergency Funds & Demat/Investments)
  const liquidAccounts = accounts.filter(
    (a) => a.type !== "Savings" && a.type !== "Emergency Fund" && a.type !== "Investment / Demat"
  );
  const savingsAndInvestmentsTotal = accounts
    .filter((a) => a.type === "Savings" || a.type === "Emergency Fund" || a.type === "Investment / Demat")
    .reduce((s, a) => s + a.balance, 0);

  const totalMonthlyInflow = incomes.length > 0 ? incomes.reduce((s, i) => s + i.amount, 0) : userProfile.monthlySalary;
  const safeDailySpend = metrics.dailySafeToSpend ?? 850;

  // Real-time calculation of total recorded expenses and net surplus / expected balance
  const totalExpensesAmount = expenses.reduce((s, e) => s + e.amount, 0);
  const netInflowMinusExpenses = Math.max(0, totalMonthlyInflow - totalExpensesAmount);

  // Accurate Live Spendable Balance:
  // If the user's primary/only account balance has not yet deducted recorded expenses (e.g. initial 1,29,000 opening balance with 28,000 spent),
  // deduct recorded expenses to show true live net balance.
  const rawSpendableBalance = liquidAccounts.length > 0
    ? liquidAccounts.reduce((s, a) => s + a.balance, 0)
    : totalBankBalances;

  // If user has recorded expenses, the live current balance reflects actual spendable funds (Inflow - Expenses or Account - Expenses)
  const displayedCurrentBalance = Math.max(0, rawSpendableBalance - totalExpensesAmount);

  const totalLentReceivable = moneyLent
    .filter((m) => m.status !== "Settled")
    .reduce((s, m) => s + m.remainingBalance, 0);
  const totalBankLoansDebt = loans
    .filter((l) => l.status === "Active")
    .reduce((s, l) => s + l.outstandingBalance, 0);
  const totalCreditCardDebt = cards
    .filter((c) => c.cardType === "Credit" || c.type === "credit")
    .reduce((s, c) => s + c.currentBalance, 0);

  const totalAssets = displayedCurrentBalance + savingsAndInvestmentsTotal + totalLentReceivable;
  const totalLiabilities = totalBankLoansDebt + totalCreditCardDebt;
  const netLiquidFunds = Math.max(0, displayedCurrentBalance - totalCreditCardDebt);
  const consolidatedNetWorth = metrics.netWorth !== undefined ? metrics.netWorth : (totalAssets - totalLiabilities);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      {/* 1. WELCOME & QUICK ACTION COMMAND BAR */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black font-display text-slate-900 tracking-tight">
              {greeting}, {userProfile.name.split(" ")[0]}
            </h1>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                isVaultUnlocked
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                  : "bg-amber-50 text-amber-700 border-amber-200/80"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isVaultUnlocked ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {isVaultUnlocked ? "Balances Visible" : "Balances Hidden"}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Your money at a glance — income, budgets and spending in one place
          </p>
        </div>

        {/* Primary Action Buttons (Responsive 3-Column on Mobile, Flex on Tablet/Desktop) */}
        {/* Primary 1-Tap Daily Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto">
          <button
            type="button"
            id="quick-add-expense-hero-btn"
            onClick={() => {
              setActiveQuickType("expense");
              resetQuickForm({ transactionType: "expense" });
              setQuickFormError(null);
              setShowQuickAddModal(true);
            }}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 min-h-[42px]"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="truncate">Add Expense</span>
          </button>

          <button
            type="button"
            id="quick-add-income-hero-btn"
            onClick={() => {
              setActiveQuickType("expense");
              resetQuickForm({ transactionType: "income" });
              setQuickFormError(null);
              setShowQuickAddModal(true);
            }}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 min-h-[42px]"
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            <span className="truncate">Add Income</span>
          </button>

          <button
            type="button"
            id="quick-scan-receipt-hero-btn"
            onClick={() => onNavigateToTab("ocr_scanner")}
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border border-indigo-200/80 font-bold text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 min-h-[42px]"
          >
            <Camera className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="truncate">Scan Receipt</span>
          </button>
        </div>
      </div>

      {/* CURRENT BALANCE & CAPITAL POSITION BANNER */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-700/80 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5" />
                {t("overview.current_balance", "Current Balance")}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
              <span className="text-[10px] text-slate-400 hidden sm:inline">
                {t("overview.across_accounts", `Across ${accounts.length} linked accounts & wallets`).replace("{count}", String(accounts.length))}
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-black font-display tracking-tight text-white flex flex-wrap items-baseline gap-2.5">
              <span>{isVaultUnlocked ? formatCurrency(displayedCurrentBalance, currency) : "••••••••"}</span>
              {isVaultUnlocked && accounts.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    id="overview-quick-manage-accounts-btn"
                    onClick={onOpenCardsAccounts}
                    className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer underline-offset-4 hover:underline hidden sm:inline-flex items-center gap-1"
                    title="View linked accounts & wallets"
                  >
                    <span>{t("overview.manage_accounts", "Manage Accounts")}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  {onUpdateAccount && (
                    <button
                      type="button"
                      id="overview-open-adjust-balance-modal-btn"
                      onClick={() => {
                        const targetAcc = liquidAccounts[0] || accounts[0];
                        setAdjustBalanceInput(targetAcc?.balance ?? 0);
                        setShowAdjustBalanceModal(true);
                      }}
                      className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-300 hover:text-white border border-white/20 font-bold text-[11px] transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer shadow-xs"
                      title="Adjust or reconcile current balance with expenses"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{t("overview.adjust_balance", "Adjust Balance")}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-5 mt-3 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                {t("overview.total_assets", "Total Assets")}: <strong className="text-white">{isVaultUnlocked ? formatCurrency(totalAssets, currency) : "••••"}</strong>
              </span>
              {savingsAndInvestmentsTotal > 0 && (
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-300 border border-teal-500/30 text-[11px]">
                  <span>Savings & Investments: <strong>{isVaultUnlocked ? formatCurrency(savingsAndInvestmentsTotal, currency) : "••••"}</strong></span>
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                {t("overview.liabilities", "Liabilities")}: <strong className="text-white">{isVaultUnlocked ? formatCurrency(totalLiabilities, currency) : "••••"}</strong>
              </span>
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/10 text-[11px]">
                {t("overview.net_worth", "Net Worth")}: <strong className={consolidatedNetWorth >= 0 ? "text-emerald-400 font-bold" : "text-slate-300 font-bold"}>
                  {isVaultUnlocked ? formatCurrency(consolidatedNetWorth, currency) : "••••"}
                </strong>
              </span>
              {totalCreditCardDebt > 0 && (
                <span className="text-[11px] text-slate-400 hidden xl:inline">
                  ({t("overview.net_liquid", "Net Liquid")}: {isVaultUnlocked ? formatCurrency(netLiquidFunds, currency) : "••••"})
                </span>
              )}
            </div>
          </div>

          {/* Quick Hub Navigation Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full lg:w-auto">
            {/* Hub 1: Inflow */}
            <button
              type="button"
              id="overview-card-income-hub"
              onClick={() => onNavigateToTab("income")}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold mb-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Inflows</span>
              </div>
              <div className="text-sm sm:text-base font-extrabold text-white">
                {isVaultUnlocked ? formatCurrency(totalMonthlyInflow, currency) : "••••"}
              </div>
              <span className="text-[10px] text-slate-400">
                {incomes.length || 1} Streams
              </span>
            </button>

            {/* Hub 2: Bank Loans */}
            <button
              type="button"
              id="overview-card-loans-hub"
              onClick={() => onNavigateToTab("loans")}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-rose-400 text-xs font-bold mb-1">
                <Landmark className="w-3.5 h-3.5" />
                <span>Loans</span>
              </div>
              <div className="text-sm sm:text-base font-extrabold text-white">
                {isVaultUnlocked ? formatCurrency(totalBankLoansDebt, currency) : "••••"}
              </div>
              <span className="text-[10px] text-slate-400">
                {loans.filter(l => l.status === 'Active').length} Active
              </span>
            </button>

            {/* Hub 3: Money Lent */}
            <button
              type="button"
              id="overview-card-lent-hub"
              onClick={() => onNavigateToTab("loans")}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold mb-1">
                <HandCoins className="w-3.5 h-3.5" />
                <span>Money Lent</span>
              </div>
              <div className="text-sm sm:text-base font-extrabold text-white">
                {isVaultUnlocked ? formatCurrency(totalLentReceivable, currency) : "••••"}
              </div>
              <span className="text-[10px] text-slate-400">
                {moneyLent.filter(m => m.status !== 'Settled').length} Debtors
              </span>
            </button>

            {/* Hub 4: AI Safe Spend */}
            <button
              type="button"
              id="overview-card-ai-guide-hub"
              onClick={() => onNavigateToTab("ai_guide")}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-indigo-300 text-xs font-bold mb-1">
                <Compass className="w-3.5 h-3.5" />
                <span>Safe Spend</span>
              </div>
              <div className="text-sm sm:text-base font-extrabold text-white">
                {isVaultUnlocked ? formatCurrency(safeDailySpend, currency) : "••••"}
              </div>
              <span className="text-[10px] text-slate-400">
                /day allowance
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. FINANCIAL HEALTH STRIP (Collapsible for cleaner daily experience) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Financial Health Score: </span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
              metrics.healthScore >= 70 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
            }`}>
              {metrics.healthScore}/100 • {metrics.scoreRating}
            </span>
          </div>

          <button
            type="button"
            id="toggle-health-ratios-btn"
            onClick={() => setShowHealthRatios(!showHealthRatios)}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer flex items-center gap-1"
          >
            <span>{showHealthRatios ? "Hide Health Ratios" : "View Ratios & Insights"}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showHealthRatios ? "rotate-180" : ""}`} />
          </button>
        </div>

        {showHealthRatios && (
          <div className="animate-in fade-in duration-200">
            <FinancialHealthScore
              metrics={metrics}
              currency={currency}
              cardCount={cards.length}
              accountCount={accounts.length}
              isVaultUnlocked={isVaultUnlocked}
              onOpenAdvisor={onOpenAdvisor}
              onOpenCardsAccounts={onOpenCardsAccounts}
            />
          </div>
        )}
      </div>

      {/* PERSONALIZED EXPENSE & CASH-FLOW ADVISORY CALLOUT BANNER */}
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 rounded-3xl p-5 text-white shadow-lg border border-indigo-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold font-display text-white">Personalized Expense & Debt Advisory</h3>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Gemini 3.8 Flash
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Live audit of your Expenses, Income streams, Loan EMIs, and category leaks with actionable cutback steps.
            </p>
          </div>
        </div>

        <button
          type="button"
          id="overview-personalized-advice-btn"
          onClick={() => onNavigateToTab("ai_guide")}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 transition-all cursor-pointer shrink-0"
        >
          <span>Get Personalized Advice</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* RECURRING RULES EXECUTIVE HIGHLIGHT */}
      {recurringRules && recurringRules.length > 0 && (
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <Repeat className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-slate-900 font-display">
                  Automated Recurring Ledger Rules
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
                  {recurringRules.filter((r) => r.isActive).length} Active Rules
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {(() => {
                  const active = recurringRules.filter((r) => r.isActive);
                  if (active.length === 0) return "All recurring rules are currently paused.";
                  const sorted = [...active].sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
                  const next = sorted[0];
                  return `Next scheduled: ${next.name} (${formatCurrency(next.amount, currency)}) on ${next.nextDueDate}`;
                })()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateToTab("recurring")}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 shadow-xs"
          >
            <span>Manage Rules</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      )}

      {/* 3. BALANCED 2-COLUMN COMMAND CENTER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: MONTHLY BUDGET & SPENDING SNAPSHOT (7 Cols) */}
        <div className="lg:col-span-7 bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 border border-purple-200 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold font-display text-slate-900">
                    Monthly Budget Snapshot
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Estimated limits vs. actual realized expenditure
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateToTab("budget_planner")}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer"
              >
                <span>Full Planner</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Spending vs Limit Progress */}
            <div className="mt-5 p-4 rounded-2xl bg-slate-50/80 border border-slate-100">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-500 font-medium">Spent of Total Budget:</span>
                <span className="font-extrabold text-slate-900 font-mono">
                  {budgetSpentPct}% ({isVaultUnlocked ? formatCurrency(totalActual, currency) : "••••"} /{" "}
                  {isVaultUnlocked ? formatCurrency(totalEstimated, currency) : "••••"})
                </span>
              </div>

              <div className="w-full bg-slate-200/80 h-3 rounded-full overflow-hidden shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    budgetSpentPct > 100
                      ? "bg-rose-500"
                      : budgetSpentPct > 85
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.min(100, budgetSpentPct)}%` }}
                />
              </div>

              <div className="flex items-center justify-between mt-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Net Surplus</span>
                  <div className="font-extrabold text-emerald-600 font-display text-sm">
                    {isVaultUnlocked ? formatCurrency(netSurplus, currency) : "••••"}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Remaining Budget</span>
                  <div
                    className={`font-extrabold font-display text-sm ${
                      remainingBudget < 0 ? "text-rose-600" : "text-slate-900"
                    }`}
                  >
                    {isVaultUnlocked ? formatCurrency(remainingBudget, currency) : "••••"}
                  </div>
                </div>
              </div>
            </div>

            {/* Top Categories Breakdown */}
            <div className="mt-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Top Spending Drivers
              </h4>
              <div className="space-y-2.5">
                {topCategories.map((item) => {
                  const pct = item.estimated > 0 ? Math.round((item.actual / item.estimated) * 100) : 0;
                  const isOver = item.actual > item.estimated;

                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-white border border-slate-200/70 hover:border-slate-300 transition-all flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: `${item.color}15`, color: item.color }}
                        >
                          <Tag className="w-3.5 h-3.5" />
                        </div>
                        <div className="truncate">
                          <div className="font-bold text-slate-800 truncate">{item.category}</div>
                          <div className="text-[10px] text-slate-400 font-medium">
                            {isOver ? (
                              <span className="text-rose-600 font-semibold">Exceeded by {pct - 100}%</span>
                            ) : (
                              <span>{pct}% of limit utilized</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-bold text-slate-900 font-mono">
                          {isVaultUnlocked ? formatCurrency(item.actual, currency) : "••••"}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Target: {isVaultUnlocked ? formatCurrency(item.estimated, currency) : "••••"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Want automated rebalancing?</span>
            <button
              type="button"
              onClick={() => onNavigateToTab("analytics")}
              className="font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
            >
              <span>AI Rebalance Allocation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: RECENT TRANSACTIONS ACTIVITY FEED (5 Cols) */}
        <div className="lg:col-span-5 bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold font-display text-slate-900">
                    Recent Activity
                  </h3>
                  <p className="text-[11px] text-slate-400">Latest receipts and payments</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateToTab("daily_expenses")}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* List of Recent Combined Transactions */}
            <div className="mt-4 space-y-2.5">
              {recentTransactions.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                  <p className="text-xs font-bold text-slate-700">No Activity Recorded</p>
                  <p className="text-[11px] text-slate-400 mt-1">Add your daily expenses or income to start tracking.</p>
                </div>
              ) : (
                recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-3 rounded-xl bg-slate-50/70 hover:bg-slate-50 border border-slate-100 transition-all flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                          tx.isIncome
                            ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {tx.isIncome ? (
                          <TrendingUp className="w-4 h-4 text-emerald-600" />
                        ) : (
                          tx.title.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="truncate">
                        <div className="font-bold text-slate-900 truncate flex items-center gap-1.5">
                          <span>{tx.title}</span>
                          {tx.isIncome && (
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                              Income
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                          <span>{tx.category}</span>
                          <span>•</span>
                          <span>{tx.date}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className={`font-black font-mono ${
                          tx.isIncome ? "text-emerald-600" : "text-slate-900"
                        }`}
                      >
                        {tx.isIncome ? "+" : "-"} {isVaultUnlocked ? formatCurrency(tx.amount, currency) : "••••"}
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium truncate max-w-[90px]">
                        {tx.paymentOrAccount}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onNavigateToTab("ocr_scanner")}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl font-bold text-xs shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Scan New Receipt with Gemini OCR</span>
            </button>
          </div>
        </div>
      </div>

      {/* QUICK ADD ACTIVITY MODAL (Expense & Income) */}
      {showQuickAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-5 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                    quickForm.transactionType === "expense"
                      ? "bg-rose-100 text-rose-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {quickForm.transactionType === "expense" ? <Plus className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {quickForm.transactionType === "expense" ? "Record Expense" : "Record Income"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {quickForm.transactionType === "expense" ? "Log money spent or outflow" : "Log money received or salary"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickAddModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Outflow Type Selector (only for expense mode) */}
            {quickForm.transactionType === "expense" && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 sm:gap-1.5 p-1 bg-slate-50 border border-slate-200/80 rounded-xl text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setActiveQuickType("expense");
                    setQuickFormError(null);
                  }}
                  className={`py-2 px-2 rounded-lg transition-all text-center cursor-pointer ${
                    activeQuickType === "expense"
                      ? "bg-white text-rose-700 shadow-xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Purchase
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQuickType("cash_withdrawal")}
                  className={`py-2 px-2 rounded-lg transition-all text-center cursor-pointer ${
                    activeQuickType === "cash_withdrawal"
                      ? "bg-white text-amber-700 shadow-xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  ATM Cash
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQuickType("credit_card_payment")}
                  className={`py-2 px-2 rounded-lg transition-all text-center cursor-pointer ${
                    activeQuickType === "credit_card_payment"
                      ? "bg-white text-cyan-700 shadow-xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Card Bill
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQuickType("loan_payment")}
                  className={`py-2 px-2 rounded-lg transition-all text-center cursor-pointer ${
                    activeQuickType === "loan_payment"
                      ? "bg-white text-purple-700 shadow-xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Loan / EMI
                </button>
              </div>
            )}

            {/* Shared "Document Verification & Entry" form (Purchase + Income) */}
            {!(quickForm.transactionType === "expense" && activeQuickType !== "expense") && (
              <DocumentVerificationEntry
                currency={currency}
                categories={categories}
                bankAccounts={accounts}
                cards={cards}
                form={quickForm}
                onChange={(patch) => {
                  patchQuickForm(patch);
                  setQuickFormError(null);
                }}
                onConfirm={handleQuickVerificationConfirm}
                onCancel={() => setShowQuickAddModal(false)}
                headerTitle=""
                confirmLabelExpense="Confirm & Record Expense"
                confirmLabelIncome="Confirm & Record Income"
                errorText={quickFormError}
                budgetItems={budgetItems}
                onTransferCategoryFunds={onTransferCategoryFunds}
              />
            )}

            {/* Special outflow form (ATM Cash / Card Bill / Loan EMI) */}
            {quickForm.transactionType === "expense" && activeQuickType !== "expense" && (
              <form onSubmit={handleQuickAddSubmit} className="space-y-3.5 text-xs">

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {activeQuickType === "cash_withdrawal" && "ATM / Branch Location"}
                    {activeQuickType === "credit_card_payment" && "Payment Reference"}
                    {activeQuickType === "loan_payment" && "Lender / Loan Name"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      activeQuickType === "cash_withdrawal"
                        ? "e.g. Chase ATM, Branch Counter"
                        : activeQuickType === "credit_card_payment"
                        ? "e.g. Monthly Card Settlement"
                        : "e.g. Home Loan EMI, Vehicle Loan"
                    }
                    value={activeQuickType === "loan_payment" ? quickLoanName : merchantName}
                    onChange={(e) => {
                      if (activeQuickType === "loan_payment") {
                        setQuickLoanName(e.target.value);
                      } else {
                        setMerchantName(e.target.value);
                      }
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-slate-900 font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Amount ({currency}) *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-slate-900 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-slate-800"
                    />
                  </div>
                </div>

                {/* Source Bank Account for Cash, Card Payment, or Loan Payment */}
                {(activeQuickType === "cash_withdrawal" ||
                  activeQuickType === "credit_card_payment" ||
                  activeQuickType === "loan_payment") && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Debit From Bank Account</label>
                    {accounts.length > 0 ? (
                      <select
                        value={quickAccountId}
                        onChange={(e) => setQuickAccountId(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-slate-800 font-medium bg-white"
                      >
                        {accounts.map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.institution || acc.name} - {acc.accountNumberMask} (Bal: {formatCurrency(acc.balance, currency)})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-[11px] text-amber-600 bg-amber-50 p-2 rounded-lg">
                        No bank accounts registered.
                      </p>
                    )}
                  </div>
                )}

                {/* Target Credit Card for Credit Card Bill */}
                {activeQuickType === "credit_card_payment" && (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Apply Payment To Card</label>
                    {cards.filter(c => c.cardType === 'Credit' || c.type === 'credit').length > 0 ? (
                      <select
                        value={quickTargetCardId}
                        onChange={(e) => setQuickTargetCardId(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-slate-800 font-medium bg-white"
                      >
                        {cards.filter(c => c.cardType === 'Credit' || c.type === 'credit').map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} {c.cardMask} (Due: {formatCurrency(c.currentBalance, currency)})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-[11px] text-amber-600 bg-amber-50 p-2 rounded-lg">
                        No credit cards registered.
                      </p>
                    )}
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowQuickAddModal(false)}
                    className="px-4 py-2 text-slate-500 hover:text-slate-800 font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    Confirm & Record Expense
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ADJUST & RECONCILE CURRENT BALANCE MODAL */}
      {showAdjustBalanceModal && accounts.length > 0 && onUpdateAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 font-display">
                    {t("overview.adjust_balance", "Adjust Balance")}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {t("overview.reconcile_help", "Sync balance with income and expenses")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdjustBalanceModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Account Info */}
            {(() => {
              const targetAcc = liquidAccounts[0] || accounts[0];
              return (
                <>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 mb-4 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Target Account</span>
                      <strong className="text-slate-800">{targetAcc.name}</strong>
                      <span className="text-[10px] text-slate-500 block">{targetAcc.institution} • {targetAcc.accountNumberMask}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Stored</span>
                      <span className="font-extrabold text-slate-900 font-display text-sm">
                        {formatCurrency(targetAcc.balance, currency)}
                      </span>
                    </div>
                  </div>

                  {/* Smart Auto-Reconcile Card (Inflow - Expenses = Net Balance) */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-50 to-indigo-50 border border-emerald-200/80 mb-4">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                      <span>Calculated Net Position:</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-600 text-white font-bold">Recommended</span>
                    </div>
                    
                    <div className="space-y-1.5 text-xs text-slate-600 mb-3">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                          Total Monthly Inflow:
                        </span>
                        <strong className="text-slate-900">{formatCurrency(totalMonthlyInflow, currency)}</strong>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Receipt className="w-3.5 h-3.5 text-rose-500" />
                          Total Expenses Recorded:
                        </span>
                        <strong className="text-rose-600">- {formatCurrency(totalExpensesAmount, currency)}</strong>
                      </div>
                      <div className="pt-1.5 border-t border-emerald-200 flex items-center justify-between font-bold text-sm">
                        <span className="text-slate-800">Net Current Balance:</span>
                        <span className="text-emerald-700 font-extrabold font-display">
                          {formatCurrency(netInflowMinusExpenses, currency)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      id="apply-calculated-net-balance-btn"
                      onClick={() => {
                        onUpdateAccount({
                          ...targetAcc,
                          balance: netInflowMinusExpenses,
                        });
                        setShowAdjustBalanceModal(false);
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {t("overview.apply_calculated", `Apply Net Balance: ${formatCurrency(netInflowMinusExpenses, currency)}`).replace("{amount}", formatCurrency(netInflowMinusExpenses, currency))}
                      </span>
                    </button>
                  </div>

                  {/* Custom Balance Input Form */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (adjustBalanceInput === "" || Number(adjustBalanceInput) < 0) return;
                      onUpdateAccount({
                        ...targetAcc,
                        balance: Number(adjustBalanceInput),
                      });
                      setShowAdjustBalanceModal(false);
                    }}
                    className="space-y-3"
                  >
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Or Set Custom Balance ({currency})
                </label>
                <div className="flex rounded-xl bg-slate-50 border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white overflow-hidden">
                  <span className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100/90 border-r border-slate-200 flex items-center justify-center shrink-0 font-mono">
                    {currency}
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    id="adjust-balance-custom-input"
                    value={adjustBalanceInput}
                    onChange={(e) => setAdjustBalanceInput(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="e.g. 40000"
                    className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                    required
                  />
                </div>
              </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAdjustBalanceModal(false)}
                    className="px-4 py-2 text-slate-500 hover:text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="confirm-adjust-balance-btn"
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer active:scale-95 transition-all shadow-xs"
                  >
                    Save Balance
                  </button>
                </div>
              </form>
            </>
          );
        })()}
      </div>
    </div>
  )}
    </div>
  );
};
