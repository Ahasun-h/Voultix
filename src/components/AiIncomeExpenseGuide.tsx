import React, { useState } from "react";
import {
  Compass,
  Sparkles,
  Gauge,
  TrendingUp,
  ShieldCheck,
  Zap,
  Target,
  ArrowRight,
  PieChart,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  DollarSign,
  HelpCircle,
  Clock,
  Layers,
  Award,
  RefreshCw,
} from "lucide-react";
import {
  FinancialHealthMetrics,
  BudgetItem,
  ExpenseRecord,
  BankLoan,
  MoneyLentRecord,
  PaymentCard,
  UserProfile,
  IncomeRecord,
  BankAccount,
} from "../types";
import {
  formatCurrency,
  calculateSafeToSpendDaily,
  generateIncomeAllocationBlueprint,
  SafeSpendResult,
} from "../utils/finance";
import { PersonalizedExpenseAdvisor } from "./PersonalizedExpenseAdvisor";

interface AiIncomeExpenseGuideProps {
  userProfile: UserProfile;
  metrics: FinancialHealthMetrics;
  budgetItems: BudgetItem[];
  expenses: ExpenseRecord[];
  loans: BankLoan[];
  moneyLent: MoneyLentRecord[];
  cards: PaymentCard[];
  incomes?: IncomeRecord[];
  accounts?: BankAccount[];
  currency: string;
  isVaultUnlocked: boolean;
  onOpenAdvisorDrawer?: (initialPrompt?: string) => void;
  onApplyBlueprintToBudget?: (blueprintItems: BudgetItem[]) => void;
  onNavigateToTab?: (tab: string) => void;
}

export const AiIncomeExpenseGuide: React.FC<AiIncomeExpenseGuideProps> = ({
  userProfile,
  metrics,
  budgetItems,
  expenses,
  loans,
  moneyLent,
  cards,
  incomes = [],
  accounts = [],
  currency,
  isVaultUnlocked,
  onOpenAdvisorDrawer,
  onApplyBlueprintToBudget,
  onNavigateToTab,
}) => {
  const [guideMode, setGuideMode] = useState<"personalized" | "blueprint">("personalized");
  const [selectedRule, setSelectedRule] = useState<"50_30_20" | "70_20_10" | "zero_based">("50_30_20");
  const [applyConfirmTap, setApplyConfirmTap] = useState(false);

  const monthlyIncome = metrics.monthlyIncome || 0;

  const isPortfolioEmpty =
    (userProfile.monthlySalary || 0) === 0 &&
    expenses.length === 0 &&
    incomes.length === 0 &&
    budgetItems.length === 0 &&
    loans.length === 0 &&
    cards.length === 0 &&
    accounts.length === 0 &&
    moneyLent.length === 0;

  // Group actual expenses into Needs, Wants, and Wealth/Debt
  const needsCategories = ["House Rent", "Electricity & Bills", "Groceries", "Healthcare"];
  const wantsCategories = ["Food & Dining", "Travel", "Shopping", "Entertainment", "Other"];
  const wealthCategories = ["Savings", "Investments", "Emergency Fund"];

  const actualNeedsSpent = budgetItems
    .filter((b) => needsCategories.includes(b.category))
    .reduce((s, b) => s + b.actual, 0);

  const actualWantsSpent = budgetItems
    .filter((b) => wantsCategories.includes(b.category))
    .reduce((s, b) => s + b.actual, 0);

  const actualWealthSaved = budgetItems
    .filter((b) => wealthCategories.includes(b.category))
    .reduce((s, b) => s + b.actual, 0);

  // Loan EMIs are fixed needs/debt
  const monthlyLoanEmis = loans
    .filter((l) => l.status === "Active")
    .reduce((s, l) => s + l.monthlyEmi, 0);

  const totalFixedObligations = actualNeedsSpent + monthlyLoanEmis + actualWealthSaved;

  // Safe daily spend calculation
  const safeSpend: SafeSpendResult = calculateSafeToSpendDaily(
    monthlyIncome,
    totalFixedObligations,
    actualWantsSpent
  );

  // Blueprint calculation
  const blueprint = generateIncomeAllocationBlueprint(monthlyIncome, selectedRule);

  // Build new budget items by scaling existing categories' estimates pro-rata
  // within each needs / wants / wealth group to match the blueprint targets.
  const buildBlueprintBudget = (): BudgetItem[] => {
    const groups: { type: string; categories: string[] }[] = [
      { type: "needs", categories: needsCategories },
      { type: "wants", categories: wantsCategories },
      { type: "savings_debt", categories: wealthCategories },
    ];

    const scaled = [...budgetItems];

    groups.forEach((group) => {
      const target =
        blueprint.categories.find((c) => c.type === group.type)?.allocatedAmount || 0;
      const groupItems = scaled.filter((b) => group.categories.includes(b.category));
      const groupTotal = groupItems.reduce((s, b) => s + b.estimated, 0);
      // Skip empty groups (no matching items or nothing estimated yet)
      if (!target || groupItems.length === 0 || groupTotal <= 0) return;

      groupItems.forEach((item) => {
        const idx = scaled.findIndex((b) => b.id === item.id);
        if (idx >= 0) {
          scaled[idx] = {
            ...scaled[idx],
            estimated: Math.max(0, Math.round((item.estimated / groupTotal) * target)),
          };
        }
      });
    });

    return scaled;
  };

  const canApplyBlueprint = monthlyIncome > 0 && budgetItems.length > 0;

  const handleApplyBlueprint = () => {
    if (!canApplyBlueprint || !onApplyBlueprintToBudget) return;
    onApplyBlueprintToBudget(buildBlueprintBudget());
    setApplyConfirmTap(false);
  };

  // Credit card debt arbitrage check
  const highInterestCards = cards.filter(
    (c) => (c.cardType === "Credit" || c.type === "credit") && c.currentBalance > 0
  );
  const totalCcDebt = highInterestCards.reduce((s, c) => s + c.currentBalance, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Guide Mode Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            type="button"
            id="guide-tab-personalized-advice"
            onClick={() => setGuideMode("personalized")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              guideMode === "personalized"
                ? "bg-gradient-to-r from-indigo-900 to-slate-900 text-white shadow-md shadow-indigo-950/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Personalized Expense Advice</span>
            <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-emerald-500/20 text-emerald-300 font-extrabold uppercase ml-1">
              AI Live
            </span>
          </button>

          <button
            type="button"
            id="guide-tab-blueprint-rules"
            onClick={() => setGuideMode("blueprint")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              guideMode === "blueprint"
                ? "bg-gradient-to-r from-indigo-900 to-slate-900 text-white shadow-md shadow-indigo-950/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Gauge className="w-4 h-4 text-teal-400" />
            <span>Daily Speedometer & 50/30/20</span>
          </button>
        </div>

        {onOpenAdvisorDrawer && (
          <button
            type="button"
            onClick={() => onOpenAdvisorDrawer("Evaluate my full income, loan payments, and category-wise spending. What are my top 3 expense leaks?")}
            className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 font-bold text-xs border border-emerald-500/30 transition-all cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Ask AI Coach</span>
          </button>
        )}
      </div>

      {/* VIEW SELECTION */}
      {/* VIEW 1: PERSONALIZED EXPENSE ADVISOR */}
      {guideMode === "personalized" && (
        <PersonalizedExpenseAdvisor
          expenses={expenses}
          incomes={incomes}
          loans={loans}
          moneyLent={moneyLent}
          budgetItems={budgetItems}
          cards={cards}
          accounts={accounts}
          userProfile={userProfile}
          currency={currency}
          isVaultUnlocked={isVaultUnlocked}
          onOpenAiAdvisorDrawer={onOpenAdvisorDrawer}
        />
      )}

      {/* VIEW 2: 50/30/20 BLUEPRINT & SAFE DAILY SPEEDOMETER */}
      {guideMode === "blueprint" && (
        <>
          {/* Top Banner */}
          <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-indigo-900/60 relative overflow-hidden">
            <div className="absolute -right-14 -bottom-14 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Smart Money Guide
                  </span>
                  <span className="text-xs text-slate-300 font-medium hidden sm:inline">
                    Daily Expense Navigator
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
                  Safe Daily Spend & Allocation Blueprint
                </h1>
                <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
                  Know your safe daily spending limit and balance your monthly cash flow with proven budgeting rules.
                </p>
              </div>

              {onOpenAdvisorDrawer && (
                <button
                  type="button"
                  id="open-ai-chat-guide-btn"
                  onClick={() => onOpenAdvisorDrawer("Analyze my monthly income and recommend how to optimize my expenses")}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
                >
                  <Sparkles className="w-4 h-4 stroke-[2.5]" />
                  <span>Ask AI Advisor</span>
                </button>
              )}
            </div>
          </div>

          {/* ========================================================= */}
          {/* SECTION 1: DYNAMIC SAFE-TO-SPEND DAILY SPEEDOMETER */}
          {/* ========================================================= */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Speedometer Card */}
            <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <Gauge className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900 font-display">
                        Safe Daily Spend Speedometer
                      </h3>
                      <span className="text-[10px] text-slate-400">Guaranteed budget safety</span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      safeSpend.status === "No Active Inflow"
                        ? "bg-slate-100 text-slate-600 border-slate-200"
                        : safeSpend.status === "Safe & On Track"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : safeSpend.status === "Moderate Pace"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    }`}
                  >
                    {safeSpend.status}
                  </span>
                </div>

                {/* Big Speedometer Meter Display */}
                {monthlyIncome === 0 ? (
                  <div className="text-center py-6 px-4 my-2 bg-slate-50/70 rounded-3xl border border-slate-100 space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">No Inflow Recorded</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        Add your monthly salary or income streams to calculate your daily safe spending guardrails.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateToTab?.("income")}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>+ Add Monthly Income</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="text-center py-5 my-2 bg-gradient-to-b from-slate-50 to-white rounded-3xl border border-slate-100">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        You Can Safely Spend Today
                      </span>
                      <div className="text-4xl font-black font-display tracking-tight text-emerald-600 mt-1">
                        {isVaultUnlocked ? formatCurrency(safeSpend.dailySafeAmount, currency) : "••••"}
                      </div>
                      <p className="text-xs text-slate-500 mt-2 px-4">
                        Remaining Discretionary: <strong>{formatCurrency(Math.max(0, safeSpend.remainingDiscretionary), currency)}</strong>
                      </p>
                    </div>

                    {/* Days Left in Cycle */}
                    <div className="grid grid-cols-2 gap-2 text-center text-xs mt-3">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-medium">Days Remaining</span>
                        <span className="font-extrabold text-slate-800 text-sm">{safeSpend.daysRemainingInMonth} Days</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-medium">Cycle Day</span>
                        <span className="font-extrabold text-slate-800 text-sm">Day {safeSpend.currentDay} of {safeSpend.daysInMonth}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-4 pt-3.5 border-t border-slate-100 text-[11px] text-slate-500 italic bg-slate-50/80 p-2.5 rounded-xl">
                💡 {safeSpend.advice}
              </div>
            </div>

            {/* Fiduciary Blueprint Advisor Card */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 font-display">
                      Income Allocation Rules
                    </h3>
                    <p className="text-xs text-slate-500">
                      Compare your current spending with proven budgeting rules
                    </p>
                  </div>

                  {/* Blueprint Rule Pills */}
                  <div className="grid grid-cols-3 sm:flex sm:items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 w-full sm:w-auto shrink-0 text-center gap-1 sm:gap-0">
                    <button
                      type="button"
                      onClick={() => setSelectedRule("50_30_20")}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                        selectedRule === "50_30_20"
                          ? "bg-white text-indigo-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      50/30/20
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRule("70_20_10")}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                        selectedRule === "70_20_10"
                          ? "bg-white text-indigo-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      70/20/10
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRule("zero_based")}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                        selectedRule === "zero_based"
                          ? "bg-white text-indigo-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Zero-Based
                    </button>
                  </div>
                </div>

                {/* Blueprint Overview Description */}
                <div className="p-3.5 bg-indigo-50/70 rounded-2xl border border-indigo-100 mb-5">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-extrabold text-indigo-950 font-display">
                      {blueprint.ruleName}
                    </span>
                  </div>
                  <p className="text-xs text-indigo-900/80 leading-relaxed">
                    {blueprint.description}
                  </p>
                </div>

                {/* Apply Blueprint to Budget */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Scales your existing budget category estimates to match this rule&rsquo;s targets. Actual spending is untouched.
                  </p>
                  <button
                    type="button"
                    id="apply-blueprint-to-budget-btn"
                    disabled={!canApplyBlueprint}
                    onClick={() =>
                      applyConfirmTap ? handleApplyBlueprint() : setApplyConfirmTap(true)
                    }
                    title={
                      canApplyBlueprint
                        ? "Apply this allocation rule to your budget estimates"
                        : monthlyIncome <= 0
                        ? "Add income first to apply a blueprint"
                        : "Add budget categories first to apply a blueprint"
                    }
                    className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                      !canApplyBlueprint
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : applyConfirmTap
                        ? "bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20"
                        : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {!canApplyBlueprint
                        ? "Apply to Budget"
                        : applyConfirmTap
                        ? "Tap Again to Confirm"
                        : "Apply to Budget"}
                    </span>
                  </button>
                </div>

                {/* Categories Allocation Breakdown */}
                {monthlyIncome === 0 && (
                  <div className="p-4 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 mb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                        <PieChart className="w-4 h-4" />
                      </div>
                      <p className="text-xs text-slate-600">
                        Add your monthly salary or income streams to calculate monetary target amounts for <strong>{blueprint.ruleName}</strong>.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateToTab?.("income")}
                      className="shrink-0 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all cursor-pointer"
                    >
                      Configure Income
                    </button>
                  </div>
                )}

                <div className="space-y-3.5">
                  {blueprint.categories.map((cat, idx) => {
                    // Approximate actual comparison for 50/30/20
                    let actualAmount = 0;
                    if (cat.type === "needs") actualAmount = actualNeedsSpent + monthlyLoanEmis;
                    else if (cat.type === "wants") actualAmount = actualWantsSpent;
                    else if (cat.type === "savings_debt") actualAmount = actualWealthSaved;

                    const actualPct = monthlyIncome > 0 ? Math.round((actualAmount / monthlyIncome) * 100) : 0;
                    const variance = cat.allocatedAmount - actualAmount;
                    const isUnderBudget = variance >= 0;

                    return (
                      <div key={idx} className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: cat.color }}
                            />
                            <span className="text-xs font-extrabold text-slate-800 font-display">
                              {cat.name} ({cat.percentage}%)
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-slate-900">
                              Target: {monthlyIncome > 0 ? (isVaultUnlocked ? formatCurrency(cat.allocatedAmount, currency) : "••••") : `${cat.percentage}% of Income`}
                            </span>
                          </div>
                        </div>

                        {/* Progress Track */}
                        <div className="w-full h-2 rounded-full bg-slate-200/80 overflow-hidden my-2">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              backgroundColor: cat.color,
                              width: `${Math.min(100, Math.max(actualPct > 0 ? 3 : 0, actualPct))}%`,
                            }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>{cat.description}</span>
                          {monthlyIncome > 0 ? (
                            <span className={`font-semibold ${isUnderBudget ? "text-emerald-600" : "text-rose-600"}`}>
                              {isUnderBudget
                                ? `Surplus: +${formatCurrency(variance, currency)}`
                                : `Exceeded by ${formatCurrency(Math.abs(variance), currency)}`}
                            </span>
                          ) : (
                            <span className="font-medium text-slate-400">
                              Awaiting Inflows
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* SECTION 2: CONTEXTUAL AI SPENDING & DEBT GUIDANCE */}
          {/* ========================================================= */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 font-display">
                  Smart Action Steps & Recommendations
                </h2>
                <p className="text-xs text-slate-500">
                  Personalized recommendations for your daily cash flow and debt management
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {monthlyIncome === 0 ? (
                <>
                  <div
                    onClick={() => onNavigateToTab?.("income")}
                    className="p-4 rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white flex flex-col justify-between hover:border-emerald-300 transition-all cursor-pointer group"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-emerald-600 mb-2">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Step 1: Record Income
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mb-1">
                        Add Salary & Inflows
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Set your monthly paycheck or income streams in the Income Hub to activate safe daily spending guardrails.
                      </p>
                    </div>
                  </div>

                  <div
                    onClick={() => onNavigateToTab?.("budget_planner")}
                    className="p-4 rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white flex flex-col justify-between hover:border-indigo-300 transition-all cursor-pointer group"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-indigo-600 mb-2">
                        <PieChart className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Step 2: Category Envelopes
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mb-1">
                        Set Budget Ceilings
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Define target limits for housing, groceries, dining out, and savings to track lifestyle creep and burn rates.
                      </p>
                    </div>
                  </div>

                  <div
                    onClick={() => onNavigateToTab?.("ocr_scanner")}
                    className="p-4 rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white flex flex-col justify-between hover:border-blue-300 transition-all cursor-pointer group"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-blue-600 mb-2">
                        <Zap className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Step 3: Track Real Outflows
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mb-1">
                        Scan or Log Expenses
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Capture daily purchases to unlock live fiduciary speedometers and automated spending leak diagnostics.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Card 1: Debt Arbitrage Recommendation */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-rose-600 mb-2">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          {totalCcDebt > 0 ? "Credit Card Repayment" : "Zero High-Interest Debt"}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mb-1">
                        {totalCcDebt > 0 ? "Clear High-Interest Cards First" : "Maintain Zero High-APR Debt"}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {totalCcDebt > 0
                          ? `You have ${formatCurrency(totalCcDebt, currency)} in credit card balance. Credit card APRs (~36-42%) erode wealth faster than any investment can grow. Prioritize eliminating this balance immediately.`
                          : "You carry no high-interest revolving credit card balance! Every amount saved directly strengthens your financial buffer."}
                      </p>
                    </div>
                  </div>

                  {/* Card 2: Safe Daily Spending Guardrail */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-emerald-600 mb-2">
                        <Gauge className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Daily Spend Guardrail
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mb-1">
                        Cap Lifestyle to {formatCurrency(safeSpend.dailySafeAmount, currency)}/day
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Sticking to {formatCurrency(safeSpend.dailySafeAmount, currency)} per day for dining out, shopping, and entertainment guarantees you will finish the month with surplus for savings and emergency buffer.
                      </p>
                    </div>
                  </div>

                  {/* Card 3: Peer Loan Collection Strategy */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-indigo-600 mb-2">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Receivables Recovery
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mb-1">
                        {moneyLent.length > 0 ? "Collect Pending Loans" : "Peer Lending Protection"}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {moneyLent.length > 0
                          ? `You have active receivables from ${moneyLent.length} persons. Use Voultix's 1-click friendly reminders to collect returned funds, which auto-deposit into your bank account.`
                          : "When friends or family ask for a loan, always record it with a defined return date to ensure personal relationships and finances remain healthy."}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
