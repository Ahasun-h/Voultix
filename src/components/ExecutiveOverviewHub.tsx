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
  SlidersHorizontal,
} from "lucide-react";
import {
  UserProfile,
  FinancialHealthMetrics,
  BudgetItem,
  ExpenseRecord,
  PaymentCard,
  BankAccount,
  BudgetCategory,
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
  currency: string;
  isVaultUnlocked: boolean;
  onOpenAdvisor: () => void;
  onOpenCardsAccounts: () => void;
  onNavigateToTab: (tab: string) => void;
  onAddManualExpense: (expense: Omit<ExpenseRecord, "id">) => void;
  categories: BudgetCategory[];
}

export const ExecutiveOverviewHub: React.FC<ExecutiveOverviewHubProps> = ({
  userProfile,
  metrics,
  budgetItems,
  expenses,
  cards,
  accounts,
  currency,
  isVaultUnlocked,
  onOpenAdvisor,
  onOpenCardsAccounts,
  onNavigateToTab,
  onAddManualExpense,
  categories,
}) => {
  // Quick Add Expense Modal State
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);
  const [merchantName, setMerchantName] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [category, setCategory] = useState<BudgetCategory>("Groceries");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentMethod, setPaymentMethod] = useState<
    "Credit Card" | "Debit Card" | "Cash" | "UPI / Digital Wallet" | "Net Banking"
  >("Credit Card");

  // Budget calculations
  const totalEstimated = budgetItems.reduce((acc, b) => acc + b.estimated, 0);
  const totalActual = budgetItems.reduce((acc, b) => acc + b.actual, 0);
  const budgetSpentPct = totalEstimated > 0 ? Math.round((totalActual / totalEstimated) * 100) : 0;
  const netSurplus = userProfile.monthlySalary - totalActual;
  const remainingBudget = totalEstimated - totalActual;

  // Top spending categories sorted by actual spend
  const topCategories = [...budgetItems]
    .sort((a, b) => b.actual - a.actual)
    .slice(0, 4);

  // Recent 5 expenses
  const recentExpenses = [...expenses].slice(0, 5);

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantName.trim() || !amount || Number(amount) <= 0) return;

    onAddManualExpense({
      merchantName: merchantName.trim(),
      amount: Number(amount),
      date: date || new Date().toISOString().split("T")[0],
      category,
      paymentMethod,
    });

    setMerchantName("");
    setAmount("");
    setShowQuickAddModal(false);
  };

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

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <button
            type="button"
            id="quick-add-expense-hero-btn"
            onClick={() => setShowQuickAddModal(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>

          <button
            type="button"
            id="quick-scan-receipt-hero-btn"
            onClick={() => onNavigateToTab("ocr_scanner")}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border border-indigo-200/80 font-bold text-xs active:scale-95 transition-all cursor-pointer"
          >
            <Camera className="w-4 h-4 text-indigo-600" />
            <span>Scan Receipt</span>
          </button>

          <button
            type="button"
            id="quick-ai-advisor-hero-btn"
            onClick={onOpenAdvisor}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Advisor</span>
          </button>
        </div>
      </div>

      {/* 2. EXECUTIVE FINANCIAL HEALTH STRIP */}
      <FinancialHealthScore
        metrics={metrics}
        currency={currency}
        cardCount={cards.length}
        accountCount={accounts.length}
        isVaultUnlocked={isVaultUnlocked}
        onOpenAdvisor={onOpenAdvisor}
        onOpenCardsAccounts={onOpenCardsAccounts}
      />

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

            {/* List of Recent Transactions */}
            <div className="mt-4 space-y-2.5">
              {recentExpenses.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                  <p className="text-xs font-bold text-slate-700">No Expenses Recorded</p>
                  <p className="text-[11px] text-slate-400 mt-1">Scan a receipt to start tracking.</p>
                </div>
              ) : (
                recentExpenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="p-3 rounded-xl bg-slate-50/70 hover:bg-slate-50 border border-slate-100 transition-all flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-emerald-100/70 text-emerald-800 flex items-center justify-center shrink-0 font-bold text-xs">
                        {exp.merchantName.charAt(0).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <div className="font-bold text-slate-900 truncate">{exp.merchantName}</div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                          <span>{exp.category}</span>
                          <span>•</span>
                          <span>{exp.date}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-black text-slate-900 font-mono">
                        {isVaultUnlocked ? formatCurrency(exp.amount, currency) : "••••"}
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium truncate max-w-[80px]">
                        {exp.paymentMethod}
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

      {/* QUICK ADD EXPENSE MODAL */}
      {showQuickAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">Quick Log Expense</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickAddModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleQuickAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Merchant / Store Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Supermarket, Shell Petrol, Uber"
                  value={merchantName}
                  onChange={(e) => setMerchantName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Amount ({currency})</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as BudgetCategory)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-medium bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-medium bg-white"
                  >
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="UPI / Digital Wallet">UPI / Digital Wallet</option>
                    <option value="Cash">Cash</option>
                    <option value="Net Banking">Net Banking</option>
                  </select>
                </div>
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
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
