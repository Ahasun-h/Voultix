import React, { useState, useEffect } from "react";
import {
  Sparkles,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  Zap,
  Target,
  PieChart,
  Wallet,
  Landmark,
  CreditCard,
  DollarSign,
  HelpCircle,
  Clock,
  ChevronRight,
  Layers,
  Award,
  Sliders,
  Flame,
  Info,
} from "lucide-react";
import {
  ExpenseRecord,
  IncomeRecord,
  BankLoan,
  MoneyLentRecord,
  BudgetItem,
  PaymentCard,
  BankAccount,
  UserProfile,
  PersonalizedExpenseAdvice,
  CategoryExpenseDiagnostic,
  SpendingLeak,
  ActionPlanStep,
} from "../types";
import { formatCurrency } from "../utils/finance";

interface PersonalizedExpenseAdvisorProps {
  expenses: ExpenseRecord[];
  incomes: IncomeRecord[];
  loans: BankLoan[];
  moneyLent: MoneyLentRecord[];
  budgetItems: BudgetItem[];
  cards: PaymentCard[];
  accounts: BankAccount[];
  userProfile: UserProfile;
  currency: string;
  isVaultUnlocked: boolean;
  onOpenAiAdvisorDrawer?: (initialPrompt?: string) => void;
  onApplyCutbackToBudget?: (category: string, newLimit: number) => void;
}

export const PersonalizedExpenseAdvisor: React.FC<PersonalizedExpenseAdvisorProps> = ({
  expenses,
  incomes,
  loans,
  moneyLent,
  budgetItems,
  cards,
  accounts,
  userProfile,
  currency,
  isVaultUnlocked,
  onOpenAiAdvisorDrawer,
  onApplyCutbackToBudget,
}) => {
  const [advice, setAdvice] = useState<PersonalizedExpenseAdvice | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedFocus, setSelectedFocus] = useState<"comprehensive" | "cutbacks" | "debt_relief" | "runway_booster">("comprehensive");
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [activeTabFilter, setActiveTabFilter] = useState<"all" | "overspent" | "healthy">("all");

  const monthlySalary = userProfile.monthlySalary || 0;

  // Fetch or generate personalized advice
  const fetchAdvice = async (focus = selectedFocus) => {
    // If portfolio is completely empty or cleared, handle immediately with zero state
    const hasAnyData =
      monthlySalary > 0 ||
      incomes.length > 0 ||
      expenses.length > 0 ||
      loans.length > 0 ||
      budgetItems.length > 0 ||
      cards.some((c) => c.currentBalance > 0) ||
      moneyLent.length > 0;

    if (!hasAnyData) {
      setAdvice({
        overallScore: 100,
        overallRating: "Fresh Start",
        generatedAt: new Date().toISOString(),
        engineUsed: "Voultix Live Fiduciary Engine",
        currency,
        summary: "Your financial portfolio has been cleared to a clean zero-balance state. Add your monthly income and record expenses or budget categories to receive live fiduciary guidance.",
        executiveDiagnosis: {
          monthlyIncome: 0,
          totalExpenses: 0,
          totalLoanEmis: 0,
          expenseToIncomeRatio: 0,
          debtToIncomeRatio: 0,
          discretionaryFreeCashFlow: 0,
          safeDailySpend: 0,
          projectedMonthlySavings: 0,
          projectedAnnualSavings: 0,
        },
        categoryDiagnostics: [],
        spendingLeaks: [],
        loanDebtImpact: {
          totalMonthlyEmi: 0,
          totalOutstandingDebt: 0,
          emiToIncomePercentage: 0,
          totalCreditCardDebt: 0,
          debtBurdenLevel: "Minimal",
          strategicAdvice: "You have zero active loan or revolving credit card liabilities. Maintain this agility as you add new records.",
          payoffStrategy: "Debt-Free / N/A",
          monthlyCashFlowFreeUpOpportunity: 0,
        },
        actionPlan: [
          {
            priority: 1,
            action: "Add your monthly income streams or salary",
            category: "Income",
            impact: "Enables dynamic safe daily spend calculations",
            potentialMonthlySavings: 0,
            timeline: "Immediate",
          },
          {
            priority: 2,
            action: "Set up monthly category limits in Budget Planner",
            category: "Budgeting",
            impact: "Establishes baseline guardrails against overspending",
            potentialMonthlySavings: 0,
            timeline: "Next 3 Days",
          },
          {
            priority: 3,
            action: "Log transactions or scan receipts as you spend",
            category: "Expenses",
            impact: "Provides real-time velocity & cash-flow alerts",
            potentialMonthlySavings: 0,
            timeline: "Ongoing",
          },
        ],
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/personalized-expense-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monthlySalary,
          monthlyIncome: monthlySalary,
          incomes,
          expenses,
          loans,
          moneyLent,
          budgetItems,
          cards,
          accounts,
          currency,
          userTier: userProfile.subscriptionTier || "free",
          adviceFocus: focus,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const resData = await response.json();
      if (resData.success && resData.data) {
        setAdvice(resData.data);
      }
    } catch (err) {
      console.warn("Could not fetch remote personalized expense advice, generating local mathematical fallback:", err);
      // Generate client-side mathematical diagnostic fallback
      generateLocalDiagnostic(focus);
    } finally {
      setIsLoading(false);
    }
  };

  // Local calculation engine in case of offline or server disruption
  const generateLocalDiagnostic = (focus: string) => {
    const totalExp = budgetItems.reduce((s, b) => s + b.actual, 0) || expenses.reduce((s, e) => s + e.amount, 0);
    const totalEmis = loans.filter((l) => l.status !== "Paid Off").reduce((s, l) => s + l.monthlyEmi, 0);
    const totalDebt = loans.filter((l) => l.status !== "Paid Off").reduce((s, l) => s + l.outstandingBalance, 0);
    const totalCcDebt = cards.filter((c) => c.cardType === "Credit").reduce((s, c) => s + c.currentBalance, 0);
    const expenseRatio = monthlySalary > 0 ? Math.round((totalExp / monthlySalary) * 100) : 0;
    const dtiRatio = monthlySalary > 0 ? Math.round((totalEmis / monthlySalary) * 100) : 0;
    const surplus = monthlySalary - (totalExp + totalEmis);

    const diagnostics: CategoryExpenseDiagnostic[] = budgetItems.map((b) => {
      const spent = b.actual;
      const limit = b.estimated;
      const variance = limit - spent;
      const pctIncome = monthlySalary > 0 ? Math.round((spent / monthlySalary) * 100) : 0;
      const pctExp = totalExp > 0 ? Math.round((spent / totalExp) * 100) : 0;
      let status: any = "Healthy";
      let cutback = 0;
      let reason = "Spending is controlled within expected boundaries.";
      let rec = "Continue regular monitoring.";

      if (spent > limit) {
        status = "Critical Overspend";
        cutback = spent - limit;
        reason = `Exceeded planned limit by ${currency}${cutback.toLocaleString()} (${pctIncome}% of your monthly income).`;
        rec = `Reduce discretionary spending in ${b.category} immediately to recover ${currency}${cutback.toLocaleString()}.`;
      } else if (limit > 0 && spent >= limit * 0.85) {
        status = "Warning Near Cap";
        cutback = Math.round(spent * 0.1);
        reason = `Within 15% of your ceiling (${currency}${spent.toLocaleString()} / ${currency}${limit.toLocaleString()}).`;
        rec = `Pause non-critical transactions in ${b.category} to prevent exceeding your limit.`;
      } else if (limit > 0 && spent <= limit * 0.4) {
        status = "Under Budget";
        reason = `Comfortable surplus of ${currency}${variance.toLocaleString()}.`;
        rec = `Sweep excess savings into high-yield deposits or investments.`;
      }

      return {
        category: b.category,
        actualSpent: spent,
        budgetLimit: limit,
        variance,
        percentageOfIncome: pctIncome,
        percentageOfTotalExpense: pctExp,
        status,
        diagnosticReason: reason,
        actionableRecommendation: rec,
        recommendedCutbackAmount: cutback,
      };
    });

    const totalCutbacks = diagnostics.reduce((s, d) => s + d.recommendedCutbackAmount, 0);

    const leaks: SpendingLeak[] = [];
    const overspentDining = diagnostics.find((d) => d.category.toLowerCase().includes("dining") || d.category.toLowerCase().includes("food"));
    if (overspentDining && overspentDining.recommendedCutbackAmount > 0) {
      leaks.push({
        id: "dining-leak",
        title: "Food Delivery & Restaurant Overspend",
        category: "Food & Dining",
        description: `Food & Dining exceeded limit by ${currency}${overspentDining.recommendedCutbackAmount.toLocaleString()}, absorbing cash needed for wealth building.`,
        estimatedMonthlyDrain: overspentDining.recommendedCutbackAmount,
        urgency: "high",
        fixAction: "Set a weekend-only restaurant rule and cook at home on weekdays.",
      });
    }

    if (totalCcDebt > 0) {
      leaks.push({
        id: "cc-leak",
        title: "High APR Credit Card Interest Drag",
        category: "Debt & Cards",
        description: `Carrying ${currency}${totalCcDebt.toLocaleString()} in credit card balances drains up to 3.5%/month in finance charges.`,
        estimatedMonthlyDrain: Math.round(totalCcDebt * 0.035),
        urgency: "high",
        fixAction: "Clear credit card debt in full before adding to discretionary savings.",
      });
    }

    const score = monthlySalary > 0
      ? Math.max(25, Math.min(95, Math.round(100 - expenseRatio * 0.4 - dtiRatio * 0.5 + (surplus > 0 ? 15 : -15))))
      : 100;

    let rating: any = "Fair Control";
    if (monthlySalary === 0 && totalExp === 0) rating = "Fresh Start";
    else if (score >= 80) rating = "Excellent Financial Discipline";
    else if (score >= 65) rating = "Fair Control";
    else if (score >= 45) rating = "High Expense Burden";
    else rating = "Critical Overhaul Needed";

    const summaryText = diagnostics.length > 0 && totalCutbacks > 0
      ? `Your monthly inflow is **${currency}${monthlySalary.toLocaleString()}** against total outflows of **${currency}${(totalExp + totalEmis).toLocaleString()}** (Expenses: ${currency}${totalExp.toLocaleString()}, Loan EMIs: ${currency}${totalEmis.toLocaleString()}). Your Expense-to-Income ratio is **${expenseRatio}%**, leaving **${currency}${surplus.toLocaleString()}** in net discretionary free cash flow.\n\nTargeting cutbacks in overspent categories can immediately recover **${currency}${totalCutbacks.toLocaleString()}/month**.`
      : `Your monthly inflow is **${currency}${monthlySalary.toLocaleString()}** against total outflows of **${currency}${(totalExp + totalEmis).toLocaleString()}** (Expenses: ${currency}${totalExp.toLocaleString()}, Loan EMIs: ${currency}${totalEmis.toLocaleString()}). Your Expense-to-Income ratio is **${expenseRatio}%**, leaving **${currency}${surplus.toLocaleString()}** in net discretionary free cash flow.`;

    setAdvice({
      overallScore: score,
      overallRating: rating,
      generatedAt: new Date().toISOString(),
      engineUsed: "FinVault Fiduciary Rule Engine (Offline/Real-Time)",
      currency,
      summary: summaryText,
      executiveDiagnosis: {
        monthlyIncome: monthlySalary,
        totalExpenses: totalExp,
        totalLoanEmis: totalEmis,
        expenseToIncomeRatio: expenseRatio,
        debtToIncomeRatio: dtiRatio,
        discretionaryFreeCashFlow: surplus,
        safeDailySpend: Math.max(0, Math.round(Math.max(0, surplus) / 30)),
        projectedMonthlySavings: totalCutbacks + Math.max(0, surplus),
        projectedAnnualSavings: (totalCutbacks + Math.max(0, surplus)) * 12,
      },
      categoryDiagnostics: diagnostics,
      spendingLeaks: leaks,
      loanDebtImpact: {
        totalMonthlyEmi: totalEmis,
        totalOutstandingDebt: totalDebt,
        emiToIncomePercentage: dtiRatio,
        totalCreditCardDebt: totalCcDebt,
        debtBurdenLevel: dtiRatio > 35 ? "High Strain" : dtiRatio > 15 ? "Manageable" : "Minimal",
        strategicAdvice: totalEmis > 0
          ? `Your EMIs consume ${dtiRatio}% of your monthly income. Paying off loans early will free up ${currency}${totalEmis.toLocaleString()}/month.`
          : `You are 100% free of active bank loans! Maintain this agility.`,
        payoffStrategy: totalCcDebt > 0 ? "Avalanche (High Interest First)" : totalEmis > 0 ? "Snowball (Lowest Balance First)" : "Debt-Free / N/A",
        monthlyCashFlowFreeUpOpportunity: totalEmis,
      },
      actionPlan: [
        {
          priority: 1,
          action: "Cap lifestyle overspending in over-budget categories",
          category: "Expenses",
          impact: `Recovers ${currency}${totalCutbacks.toLocaleString()}/month`,
          potentialMonthlySavings: totalCutbacks,
          timeline: "Next 7 Days",
        },
        {
          priority: 2,
          action: `Maintain safe daily spending limit of ${currency}${Math.max(0, Math.round(Math.max(0, surplus) / 30))}/day`,
          category: "Daily Discipline",
          impact: "Guarantees positive monthly savings",
          potentialMonthlySavings: 2000,
          timeline: "Immediate",
        },
        {
          priority: 3,
          action: totalCcDebt > 0 ? "Eliminate credit card balance to stop finance fees" : "Sweep unspent budget at month-end to Emergency Fund",
          category: "Debt & Wealth",
          impact: "Avoids 42% APR interest trap",
          potentialMonthlySavings: totalCcDebt > 0 ? Math.round(totalCcDebt * 0.035) : 1500,
          timeline: "Next 14 Days",
        },
      ],
    });
  };

  // Sync / fetch advice whenever relevant financial data or profile salary updates
  const stateFingerprint = JSON.stringify({
    salary: monthlySalary,
    expCount: expenses.length,
    expSum: expenses.reduce((s, e) => s + e.amount, 0),
    incCount: incomes.length,
    incSum: incomes.reduce((s, i) => s + i.amount, 0),
    budgetCount: budgetItems.length,
    budgetSum: budgetItems.reduce((s, b) => s + b.actual + b.estimated, 0),
    loanCount: loans.length,
    loanSum: loans.reduce((s, l) => s + l.outstandingBalance, 0),
    cardCount: cards.length,
    cardSum: cards.reduce((s, c) => s + c.currentBalance, 0),
    currency,
  });

  useEffect(() => {
    fetchAdvice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateFingerprint]);

  const handleFocusChange = (focus: "comprehensive" | "cutbacks" | "debt_relief" | "runway_booster") => {
    setSelectedFocus(focus);
    fetchAdvice(focus);
  };

  const toggleStepCompleted = (priority: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [priority]: !prev[priority],
    }));
  };

  // Filter categories
  const filteredCategories = (advice?.categoryDiagnostics || []).filter((d) => {
    if (activeTabFilter === "overspent") return d.status === "Critical Overspend" || d.status === "Warning Near Cap";
    if (activeTabFilter === "healthy") return d.status === "Healthy" || d.status === "Under Budget";
    return true;
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500 stroke-emerald-500 bg-emerald-500/10 border-emerald-500/30";
    if (score >= 65) return "text-blue-500 stroke-blue-500 bg-blue-500/10 border-blue-500/30";
    if (score >= 45) return "text-amber-500 stroke-amber-500 bg-amber-500/10 border-amber-500/30";
    return "text-rose-500 stroke-rose-500 bg-rose-500/10 border-rose-500/30";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Critical Overspend":
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Critical Overspend</span>;
      case "Warning Near Cap":
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200 flex items-center gap-1"><Clock className="w-3 h-3" /> Near Cap (85%+)</span>;
      case "Under Budget":
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Under Budget</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200 flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> On Track</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* ========================================================= */}
      {/* HERO BANNER & FOCUS STRIP */}
      {/* ========================================================= */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 relative overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20"></div>

        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 animate-pulse" />
                  Live Fiduciary Intelligence
                </span>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping"></span>
                  {advice?.engineUsed || "Google Gemini 3.8 Flash"}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold font-display text-white tracking-tight">
                Personalized Expense & Cash-Flow Advisor
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Multi-dimensional fiduciary diagnosis synthesized directly from your real-time expenses, income sources, loan EMIs, and category-wise spending limits.
              </p>
            </div>

            {/* Action Cluster */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                id="refresh-personalized-advice-btn"
                onClick={() => fetchAdvice(selectedFocus)}
                disabled={isLoading}
                className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs flex items-center gap-2 border border-white/15 transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
                <span>{isLoading ? "Analyzing Data..." : "Re-Analyze Portfolio"}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAiAdvisorDrawer?.("Can you break down my category-wise expenses and explain where I am overspending?")}
                className="px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Ask AI Advisor</span>
              </button>
            </div>
          </div>

          {/* Focus Selector Pill Bar */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              <span>Advisory Focus:</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/60 p-1 rounded-2xl border border-slate-800">
              {[
                { id: "comprehensive", label: "🎯 Comprehensive Audit" },
                { id: "cutbacks", label: "✂️ Aggressive Cutbacks" },
                { id: "debt_relief", label: "🛡️ Loan & Debt Freedom" },
                { id: "runway_booster", label: "⚡ Cash-Flow Booster" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleFocusChange(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedFocus === tab.id
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* EXECUTIVE SCORE & 4 VITAL RATIOS */}
      {/* ========================================================= */}
      {advice && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Overall Health Score Card */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Expense Discipline Score
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${getScoreColor(advice.overallScore)}`}>
                  {advice.overallRating}
                </span>
              </div>

              {/* Score Display */}
              <div className="flex items-baseline gap-2 my-2">
                <span className="text-5xl font-extrabold font-display text-slate-900 tracking-tight">
                  {advice.overallScore}
                </span>
                <span className="text-base font-bold text-slate-400">/ 100</span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden my-3">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    advice.overallScore >= 80
                      ? "bg-emerald-500"
                      : advice.overallScore >= 65
                      ? "bg-blue-500"
                      : advice.overallScore >= 45
                      ? "bg-amber-500"
                      : "bg-rose-500"
                  }`}
                  style={{ width: `${advice.overallScore}%` }}
                ></div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mt-3">
                {advice.summary.split("\n\n")[0]?.replace(/\*\*/g, "")}
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Updated: {new Date(advice.generatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
              <span className="text-indigo-600 font-bold">{advice.engineUsed.split("(")[0]}</span>
            </div>
          </div>

          {/* 4 Diagnostic Ratio Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Metric 1: Expense-to-Income */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Expense Ratio</span>
                  <div className="w-7 h-7 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <PieChart className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold font-display text-slate-900">
                  {advice.executiveDiagnosis.expenseToIncomeRatio}%
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Expenses: {isVaultUnlocked ? formatCurrency(advice.executiveDiagnosis.totalExpenses, currency) : "••••"} of {isVaultUnlocked ? formatCurrency(advice.executiveDiagnosis.monthlyIncome, currency) : "••••"}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100">
                <span className={`text-[11px] font-bold ${advice.executiveDiagnosis.expenseToIncomeRatio > 70 ? "text-rose-600" : "text-emerald-600"}`}>
                  {advice.executiveDiagnosis.expenseToIncomeRatio > 70 ? "⚠️ Above 70% threshold (Tight)" : "✓ Healthy allocation (<70%)"}
                </span>
              </div>
            </div>

            {/* Metric 2: Debt Service / DTI */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Debt Burden (DTI)</span>
                  <div className="w-7 h-7 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                    <Landmark className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold font-display text-slate-900">
                  {advice.executiveDiagnosis.debtToIncomeRatio}%
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Monthly EMIs: {isVaultUnlocked ? formatCurrency(advice.executiveDiagnosis.totalLoanEmis, currency) : "••••"}/mo
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100">
                <span className={`text-[11px] font-bold ${advice.executiveDiagnosis.debtToIncomeRatio > 35 ? "text-rose-600" : "text-emerald-600"}`}>
                  {advice.executiveDiagnosis.debtToIncomeRatio > 35 ? "⚠️ High debt strain (>35% DTI)" : "✓ Manageable loan service (<35%)"}
                </span>
              </div>
            </div>

            {/* Metric 3: Discretionary Free Cash Flow */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Free Cash Flow</span>
                  <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </div>
                </div>
                <div className={`text-2xl font-extrabold font-display ${advice.executiveDiagnosis.discretionaryFreeCashFlow >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {isVaultUnlocked ? formatCurrency(advice.executiveDiagnosis.discretionaryFreeCashFlow, currency) : "••••"}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Daily Safe Limit: {isVaultUnlocked ? formatCurrency(advice.executiveDiagnosis.safeDailySpend, currency) : "••••"}/day
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-600">
                  Net surplus remaining after all outflows
                </span>
              </div>
            </div>

            {/* Metric 4: Projected Annual Cutback Savings */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Annual Cutback Upside</span>
                  <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold font-display text-slate-900">
                  {isVaultUnlocked ? formatCurrency(advice.executiveDiagnosis.projectedAnnualSavings, currency) : "••••"}
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  +{isVaultUnlocked ? formatCurrency(advice.executiveDiagnosis.projectedMonthlySavings, currency) : "••••"} additional savings per month
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-indigo-600">
                  Compoundable into investments
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* CATEGORY-WISE EXPENSE AUDIT & LEAKS */}
      {/* ========================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 font-display">
                Category-Wise Expense Breakdown & Diagnostics
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Exact mathematical analysis showing category burn rates, variance against limits, and targeted cutback levers.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 shrink-0">
            {[
              { id: "all", label: "All Categories" },
              { id: "overspent", label: "⚠️ Overspent / Near Cap" },
              { id: "healthy", label: "✓ Healthy" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveTabFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTabFilter === f.id
                    ? "bg-white text-indigo-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Categories Grid */}
        {filteredCategories.length === 0 ? (
          <div className="p-8 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">No Category Diagnostics Recorded</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Configure budget category estimates in Budget Planner or log daily expenses to see automated diagnostics, burn rates, and AI cutback suggestions.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCategories.map((item, idx) => {
              const isOver = item.status === "Critical Overspend";
              const isWarning = item.status === "Warning Near Cap";
              const percentUsed = item.budgetLimit > 0 ? Math.round((item.actualSpent / item.budgetLimit) * 100) : 100;

              return (
                <div
                  key={idx}
                  className={`p-5 rounded-2xl border transition-all ${
                    isOver
                      ? "bg-rose-50/40 border-rose-200"
                      : isWarning
                      ? "bg-amber-50/30 border-amber-200"
                      : "bg-slate-50/50 border-slate-200/80"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 font-display">
                        {item.category}
                      </span>
                      {getStatusBadge(item.status)}
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      {item.percentageOfIncome}% of income
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-slate-200/80 overflow-hidden my-2.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver ? "bg-rose-500" : isWarning ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${Math.min(100, Math.max(3, percentUsed))}%` }}
                    ></div>
                  </div>

                  {/* Metrics strip */}
                  <div className="flex items-center justify-between text-xs font-semibold mb-3">
                    <span className="text-slate-700">
                      Spent: <strong>{isVaultUnlocked ? formatCurrency(item.actualSpent, currency) : "••••"}</strong>
                    </span>
                    <span className="text-slate-500">
                      Limit: {isVaultUnlocked ? formatCurrency(item.budgetLimit, currency) : "••••"}
                    </span>
                    <span className={item.variance >= 0 ? "text-emerald-600 font-bold" : "text-rose-600 font-bold"}>
                      {item.variance >= 0
                        ? `Surplus: +${formatCurrency(item.variance, currency)}`
                        : `Over by: ${formatCurrency(Math.abs(item.variance), currency)}`}
                    </span>
                  </div>

                  {/* AI Diagnostic text */}
                  <div className="p-3 bg-white rounded-xl border border-slate-100 text-xs text-slate-600 leading-relaxed mb-3">
                    <p className="font-medium text-slate-800 mb-1">{item.diagnosticReason}</p>
                    <p className="text-slate-600">{item.actionableRecommendation}</p>
                  </div>

                  {/* Cutback suggestion action button */}
                  <div className="flex items-center justify-between pt-1">
                    {item.recommendedCutbackAmount > 0 ? (
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-rose-100 text-rose-800 border border-rose-200">
                        Cutback Target: -{formatCurrency(item.recommendedCutbackAmount, currency)}/mo
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        ✓ Optimum Discipline
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onOpenAiAdvisorDrawer?.(
                          `How can I reduce my ${item.category} expenses? Currently I am spending ${currency}${item.actualSpent} against a budget of ${currency}${item.budgetLimit}. Give me 3 concrete daily changes.`
                        )
                      }
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Ask AI</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* SPENDING LEAKS & ANOMALIES */}
      {/* ========================================================= */}
      {advice && advice.spendingLeaks && advice.spendingLeaks.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 font-display">
                Top Spending Leaks Detected
              </h2>
              <p className="text-xs text-slate-500">
                Recurring patterns and cash-flow drains detected in your financial history
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {advice.spendingLeaks.map((leak, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-rose-100 bg-gradient-to-b from-rose-50/40 to-white flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-700">
                      {leak.category}
                    </span>
                    <span className="text-xs font-bold text-rose-600">
                      Drain: ~{formatCurrency(leak.estimatedMonthlyDrain, currency)}/mo
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">{leak.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">{leak.description}</p>
                </div>

                <div className="pt-2 border-t border-rose-100/60">
                  <div className="text-[11px] font-bold text-slate-700 mb-1">Recommended Fix:</div>
                  <p className="text-[11px] text-slate-600 leading-snug">{leak.fixAction}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* BANK LOANS & DEBT FREEDOM STRATEGY */}
      {/* ========================================================= */}
      {advice && advice.loanDebtImpact && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Landmark className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 font-display">
                  Debt & Loan Cash-Flow Impact
                </h2>
                <p className="text-xs text-slate-500">
                  How active bank loans and EMIs interact with your monthly spending capacity
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800 border border-amber-200">
              Strategy: {advice.loanDebtImpact.payoffStrategy}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active Monthly EMIs</span>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {isVaultUnlocked ? formatCurrency(advice.loanDebtImpact.totalMonthlyEmi, currency) : "••••"}/mo
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {advice.loanDebtImpact.emiToIncomePercentage}% of monthly income committed
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Principal Debt</span>
              <div className="text-xl font-extrabold text-slate-900 mt-1">
                {isVaultUnlocked ? formatCurrency(advice.loanDebtImpact.totalOutstandingDebt, currency) : "••••"}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Across {loans.filter((l) => l.status !== "Paid Off").length} active loan accounts
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Cash Flow Unlock</span>
              <div className="text-xl font-extrabold text-emerald-600 mt-1">
                +{isVaultUnlocked ? formatCurrency(advice.loanDebtImpact.monthlyCashFlowFreeUpOpportunity, currency) : "••••"}/mo
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Freed once debt obligations are amortized
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 leading-relaxed">
            <div className="font-bold mb-1 flex items-center gap-1.5 text-indigo-900">
              <ShieldAlert className="w-4 h-4 text-indigo-600" />
              <span>Fiduciary Debt Guidance:</span>
            </div>
            <p>{advice.loanDebtImpact.strategicAdvice}</p>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 30-DAY STEP-BY-STEP ACTION PLAN */}
      {/* ========================================================= */}
      {advice && advice.actionPlan && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Target className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 font-display">
                  Next 30 Days Action Plan
                </h2>
                <p className="text-xs text-slate-500">
                  Prioritized fiduciary steps to optimize expenses and protect savings
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-slate-500">
              {Object.values(completedSteps).filter(Boolean).length} / {advice.actionPlan.length} Done
            </span>
          </div>

          <div className="space-y-3">
            {advice.actionPlan.map((step, idx) => {
              const isDone = !!completedSteps[step.priority];
              return (
                <div
                  key={idx}
                  onClick={() => toggleStepCompleted(step.priority)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    isDone
                      ? "bg-emerald-50/50 border-emerald-200 opacity-75"
                      : "bg-slate-50/60 hover:bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                        isDone ? "bg-emerald-500 text-white" : "border-2 border-slate-300 bg-white"
                      }`}
                    >
                      {isDone && <CheckCircle2 className="w-4 h-4" />}
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold ${isDone ? "line-through text-slate-400" : "text-slate-900"}`}>
                          Priority {step.priority}: {step.action}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                          {step.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{step.impact}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-indigo-600 block">{step.timeline}</span>
                    {step.potentialMonthlySavings > 0 && (
                      <span className="text-[11px] text-emerald-600 font-semibold">
                        +{formatCurrency(step.potentialMonthlySavings, currency)}/mo
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
