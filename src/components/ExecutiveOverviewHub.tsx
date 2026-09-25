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
  IncomeCategory,
  BankLoan,
  MoneyLentRecord,
} from "../types";
import { formatCurrency } from "../utils/finance";
import { FinancialHealthScore } from "./FinancialHealthScore";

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
  currency: string;
  isVaultUnlocked: boolean;
  onOpenAdvisor: () => void;
  onOpenCardsAccounts: () => void;
  onNavigateToTab: (tab: string) => void;
  onAddManualExpense: (expense: Omit<ExpenseRecord, "id">) => void;
  onAddIncome?: (income: Omit<IncomeRecord, "id">, creditAccountId?: string) => void;
  categories: BudgetCategory[];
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
  currency,
  isVaultUnlocked,
  onOpenAdvisor,
  onOpenCardsAccounts,
  onNavigateToTab,
  onAddManualExpense,
  onAddIncome,
  categories,
}) => {
  // Quick Add Modal State (Supports both Expense & Income)
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);
  const [quickModalMode, setQuickModalMode] = useState<"expense" | "income">("expense");
  const [showHealthRatios, setShowHealthRatios] = useState(false);

  // Expense form state
  const [activeQuickType, setActiveQuickType] = useState<TransactionType>("expense");
  const [merchantName, setMerchantName] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [category, setCategory] = useState<BudgetCategory>("Groceries");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentMethod, setPaymentMethod] = useState<
    "Credit Card" | "Debit Card" | "Cash" | "UPI / Digital Wallet" | "Net Banking"
  >("Credit Card");
  const [quickAccountId, setQuickAccountId] = useState<string>(accounts[0]?.id || "");
  const [quickTargetCardId, setQuickTargetCardId] = useState<string>(
    cards.find(c => c.cardType === 'Credit' || c.type === 'credit')?.id || ""
  );
  const [quickLoanName, setQuickLoanName] = useState("");

  // Income form state
  const [quickIncomeSource, setQuickIncomeSource] = useState("");
  const [quickIncomeAmount, setQuickIncomeAmount] = useState<number | "">("");
  const [quickIncomeCategory, setQuickIncomeCategory] = useState<IncomeCategory>("Salary");
  const [quickIncomeAccountId, setQuickIncomeAccountId] = useState<string>(accounts[0]?.id || "");
  const [quickIncomeNotes, setQuickIncomeNotes] = useState("");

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
    let finalCategory = category;
    let finalMethod = paymentMethod;

    if (activeQuickType === "cash_withdrawal") {
      const acc = accounts.find(b => b.id === quickAccountId);
      finalMerchant = finalMerchant || (acc ? `ATM Withdrawal - ${acc.institution || acc.name}` : "ATM Cash Withdrawal");
      finalCategory = "Other";
      finalMethod = "Debit Card";
    } else if (activeQuickType === "credit_card_payment") {
      const card = cards.find(c => c.id === quickTargetCardId);
      finalMerchant = finalMerchant || (card ? `Credit Card Bill - ${card.name} (${card.cardMask || '••••'})` : "Credit Card Bill Payment");
      finalCategory = "Other";
      finalMethod = "Net Banking";
    } else if (activeQuickType === "loan_payment") {
      finalMerchant = quickLoanName.trim() || finalMerchant || "Loan / EMI Payment";
      finalCategory = "Other";
      finalMethod = "Net Banking";
    }

    if (!finalMerchant) return;

    onAddManualExpense({
      merchantName: finalMerchant,
      amount: Number(amount),
      date: date || new Date().toISOString().split("T")[0],
      category: finalCategory,
      paymentMethod: finalMethod,
      transactionType: activeQuickType,
      accountId: quickAccountId || undefined,
      targetCardId: activeQuickType === "credit_card_payment" ? quickTargetCardId || undefined : undefined,
      loanName: activeQuickType === "loan_payment" ? (quickLoanName || finalMerchant) : undefined,
      notes: activeQuickType === "expense" ? "Quick entry" : `Quick entry via ${activeQuickType.replace(/_/g, ' ')}`,
    });

    setMerchantName("");
    setAmount("");
    setQuickLoanName("");
    setActiveQuickType("expense");
    setShowQuickAddModal(false);
  };

  const handleQuickIncomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickIncomeAmount || Number(quickIncomeAmount) <= 0 || !quickIncomeSource.trim()) return;

    if (onAddIncome) {
      onAddIncome(
        {
          sourceName: quickIncomeSource.trim(),
          amount: Number(quickIncomeAmount),
          date: date || new Date().toISOString().split("T")[0],
          frequency: "One-Time",
          category: quickIncomeCategory,
          destinationAccountId: quickIncomeAccountId || undefined,
          isRecurring: false,
          notes: quickIncomeNotes.trim() || undefined,
        },
        quickIncomeAccountId || undefined
      );
    }

    setShowQuickAddModal(false);
    setQuickIncomeSource("");
    setQuickIncomeAmount("");
    setQuickIncomeNotes("");
  };

  // Executive Net Worth & Multi-Hub Calculations
  const totalBankBalances = accounts.reduce((s, a) => s + a.balance, 0);
  const totalLentReceivable = moneyLent
    .filter((m) => m.status !== "Settled")
    .reduce((s, m) => s + m.remainingBalance, 0);
  const totalBankLoansDebt = loans
    .filter((l) => l.status === "Active")
    .reduce((s, l) => s + l.outstandingBalance, 0);
  const totalCreditCardDebt = cards
    .filter((c) => c.cardType === "Credit" || c.type === "credit")
    .reduce((s, c) => s + c.currentBalance, 0);

  const totalAssets = totalBankBalances + totalLentReceivable;
  const totalLiabilities = totalBankLoansDebt + totalCreditCardDebt;
  const consolidatedNetWorth = metrics.netWorth !== undefined ? metrics.netWorth : (totalAssets - totalLiabilities);

  const totalMonthlyInflow = incomes.length > 0 ? incomes.reduce((s, i) => s + i.amount, 0) : userProfile.monthlySalary;
  const safeDailySpend = metrics.dailySafeToSpend ?? 850;

  return (
    <div className="space-y-6">
      {/* 1. WELCOME & QUICK ACTION COMMAND BAR */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black font-display text-slate-900 tracking-tight">
              Good day, {userProfile.name.split(" ")[0]}
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Vault Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Zero-trust wealth security • Autonomous budget tracking & AI advice
          </p>
        </div>

        {/* Primary Action Buttons (Responsive 3-Column on Mobile, Flex on Tablet/Desktop) */}
        {/* Primary 1-Tap Daily Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto">
          <button
            type="button"
            id="quick-add-expense-hero-btn"
            onClick={() => {
              setQuickModalMode("expense");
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
              setQuickModalMode("income");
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

      {/* AVAILABLE CASH & CAPITAL POSITION BANNER */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-700/80 relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5" />
                Available Liquid Cash
              </span>
              <span className="text-[10px] text-slate-400 hidden sm:inline">
                Across {accounts.length} linked bank accounts
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-black font-display tracking-tight text-white">
              {isVaultUnlocked ? formatCurrency(totalBankBalances, currency) : "••••••••"}
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:gap-6 mt-3 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Total Assets: <strong className="text-white">{isVaultUnlocked ? formatCurrency(totalAssets, currency) : "••••"}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                Liabilities: <strong className="text-white">{isVaultUnlocked ? formatCurrency(totalLiabilities, currency) : "••••"}</strong>
              </span>
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/10 text-[11px]">
                Net Worth: <strong className={consolidatedNetWorth >= 0 ? "text-emerald-400 font-bold" : "text-slate-300 font-bold"}>
                  {isVaultUnlocked ? formatCurrency(consolidatedNetWorth, currency) : "••••"}
                </strong>
              </span>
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
              <div className="text-sm sm:text-base font-extrabold text-emerald-300">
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
              <div className="text-sm sm:text-base font-extrabold text-emerald-400">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-5 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                    quickModalMode === "expense"
                      ? "bg-rose-100 text-rose-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {quickModalMode === "expense" ? <Plus className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {quickModalMode === "expense" ? "Record Expense" : "Record Income"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {quickModalMode === "expense" ? "Log money spent or outflow" : "Log money received or salary"}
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

            {/* Quick Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setQuickModalMode("expense")}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  quickModalMode === "expense"
                    ? "bg-rose-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>- Record Expense</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickModalMode("income")}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  quickModalMode === "income"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+ Record Income</span>
              </button>
            </div>

            {/* EXPENSE FORM */}
            {quickModalMode === "expense" ? (
              <form onSubmit={handleQuickAddSubmit} className="space-y-3.5 text-xs">
                {/* Outflow Type Selector */}
                <div className="grid grid-cols-4 gap-1 p-1 bg-slate-50 border border-slate-200/80 rounded-xl text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setActiveQuickType("expense")}
                    className={`py-1.5 px-1 rounded-lg transition-all text-center ${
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
                    className={`py-1.5 px-1 rounded-lg transition-all text-center ${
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
                    className={`py-1.5 px-1 rounded-lg transition-all text-center ${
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
                    className={`py-1.5 px-1 rounded-lg transition-all text-center ${
                      activeQuickType === "loan_payment"
                        ? "bg-white text-purple-700 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Loan / EMI
                  </button>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {activeQuickType === "expense" && "Merchant / Store Name"}
                    {activeQuickType === "cash_withdrawal" && "ATM / Branch Location"}
                    {activeQuickType === "credit_card_payment" && "Payment Reference"}
                    {activeQuickType === "loan_payment" && "Lender / Loan Name"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      activeQuickType === "expense"
                        ? "e.g. Supermarket, Shell Petrol, Uber"
                        : activeQuickType === "cash_withdrawal"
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

                {activeQuickType === "expense" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as BudgetCategory)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-slate-800 font-medium bg-white"
                      >
                        {categories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Payment Method</label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as any)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 text-slate-800 font-medium bg-white"
                      >
                        <option value="Credit Card">Credit Card</option>
                        <option value="Debit Card">Debit Card</option>
                        <option value="UPI / Digital Wallet">UPI / Digital Wallet</option>
                        <option value="Cash">Cash</option>
                        <option value="Net Banking">Net Banking</option>
                      </select>
                    </div>
                  </div>
                )}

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
            ) : (
              /* INCOME FORM */
              <form onSubmit={handleQuickIncomeSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Income Source / Payer *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Monthly Salary, Freelance Client, Dividend"
                    value={quickIncomeSource}
                    onChange={(e) => setQuickIncomeSource(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium"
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
                      value={quickIncomeAmount}
                      onChange={(e) => setQuickIncomeAmount(e.target.value === "" ? "" : Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Date Received</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={quickIncomeCategory}
                      onChange={(e) => setQuickIncomeCategory(e.target.value as IncomeCategory)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-medium bg-white"
                    >
                      <option value="Salary">Salary</option>
                      <option value="Freelance">Freelance</option>
                      <option value="Business">Business</option>
                      <option value="Investment">Investment</option>
                      <option value="Rental">Rental</option>
                      <option value="Gift">Gift</option>
                      <option value="Dividends">Dividends</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Deposit Into Account</label>
                    {accounts.length > 0 ? (
                      <select
                        value={quickIncomeAccountId}
                        onChange={(e) => setQuickIncomeAccountId(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-medium bg-white"
                      >
                        <option value="">Direct Cash / External</option>
                        {accounts.map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name} ({acc.accountNumberMask})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        disabled
                        value="Direct Cash (No accounts)"
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-500"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Notes (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Project bonus, March client retainer"
                    value={quickIncomeNotes}
                    onChange={(e) => setQuickIncomeNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                  />
                </div>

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
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                  >
                    Confirm & Record Income
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
