import React from "react";
import {
  ShieldCheck,
  TrendingUp,
  Percent,
  CreditCard,
  Building2,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Info,
} from "lucide-react";
import { FinancialHealthMetrics } from "../types";
import { formatCurrency } from "../utils/finance";

interface FinancialHealthScoreProps {
  metrics: FinancialHealthMetrics;
  currency: string;
  cardCount: number;
  accountCount: number;
  isVaultUnlocked: boolean;
  onOpenAdvisor: () => void;
  onOpenCardsAccounts: () => void;
}

export const FinancialHealthScore: React.FC<FinancialHealthScoreProps> = ({
  metrics,
  currency,
  cardCount,
  accountCount,
  isVaultUnlocked,
  onOpenAdvisor,
  onOpenCardsAccounts,
}) => {
  const {
    monthlyIncome,
    monthlyExpenses,
    monthlySavings,
    totalDebtPayments,
    savingsRatio,
    debtToIncomeRatio,
    emergencyFundRunwayMonths,
    healthScore,
    scoreRating,
  } = metrics;

  // Determine score color and gradients
  const scoreColor =
    healthScore >= 75
      ? "text-emerald-600"
      : healthScore >= 60
      ? "text-amber-500"
      : "text-rose-500";

  const gradientStart =
    healthScore >= 75 ? "#10b981" : healthScore >= 60 ? "#f59e0b" : "#f43f5e";
  const gradientEnd =
    healthScore >= 75 ? "#06b6d4" : healthScore >= 60 ? "#f97316" : "#e11d48";

  // SVG circular gauge math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (healthScore / 100) * circumference;

  // Dynamic diagnostic advice based on weakest financial health pillar
  const getDynamicRecommendation = () => {
    if (healthScore >= 80) {
      return "Optimal wealth trajectory: disciplined debt and strong savings.";
    }
    if (debtToIncomeRatio > 30) {
      return `Pay down high-interest card debt (${debtToIncomeRatio}% DTI) to elevate score.`;
    }
    if (emergencyFundRunwayMonths < 3) {
      return `Build emergency reserves (${emergencyFundRunwayMonths} mos active, target 3-6 mos).`;
    }
    if (savingsRatio < 25) {
      return `Boost monthly investments to 25%+ to hit fiduciary target.`;
    }
    return "Trim non-essential discretionary expenses to reach 80+.";
  };

  return (
    <div
      id="financial-health-card"
      className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 p-6 sm:p-7 mb-6"
    >
      {/* Header Deck */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-100/90">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-extrabold font-display text-slate-900 tracking-tight">
              Executive Health & Automatic Ratios
            </h2>
            <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100/80">
              Real-time
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5 max-w-xl leading-relaxed">
            Continuous autonomous analysis of your savings rate, debt-to-income (DTI) ratio, liquid runway, and asset allocations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            onClick={onOpenCardsAccounts}
            className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-slate-100/90 hover:bg-slate-200/80 text-slate-800 text-xs font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 border border-slate-200/80 min-h-[38px]"
          >
            <CreditCard className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span className="truncate">{cardCount} Cards & {accountCount} Accs</span>
          </button>
          <button
            onClick={onOpenAdvisor}
            className="flex-1 sm:flex-initial px-3 sm:px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl shadow-sm shadow-emerald-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 min-h-[38px]"
          >
            <TrendingUp className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Optimize With AI</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 pt-6 items-stretch">
        {/* Metric 1: Financial Health Score Gauge */}
        <div className="flex items-center gap-3 sm:gap-4 bg-white hover:bg-slate-50/60 p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs transition-all min-w-0">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              <defs>
                <linearGradient id="scoreGaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={gradientStart} />
                  <stop offset="100%" stopColor={gradientEnd} />
                </linearGradient>
              </defs>
              <circle
                cx="60"
                cy="60"
                r={radius}
                className="text-slate-200/80"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                stroke="url(#scoreGaugeGradient)"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className={`text-xl sm:text-2xl font-black font-display tracking-tight ${scoreColor}`}>
                {healthScore}
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">/ 100</span>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Health Index</span>
            <h3 className="text-sm font-extrabold text-slate-900 mt-0.5 truncate">{scoreRating} Standing</h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug line-clamp-2">
              {getDynamicRecommendation()}
            </p>
          </div>
        </div>

        {/* Metric 2: Savings Ratio */}
        <div className="bg-white hover:bg-slate-50/60 p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs flex flex-col justify-between transition-all min-w-0">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Savings Ratio</span>
              <div className="p-1.5 bg-emerald-100/80 text-emerald-700 rounded-xl shrink-0">
                <Percent className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black font-display text-emerald-700">{savingsRatio}%</span>
              <span className="text-[11px] text-slate-400 font-medium">Target: 35%</span>
            </div>
          </div>

          <div className="mt-3">
            {/* Progress Bar */}
            <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, (savingsRatio / 35) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 mt-2 gap-2">
              <span className="truncate">Saved: {isVaultUnlocked ? formatCurrency(monthlySavings, currency) : "••••"}</span>
              <span className="font-bold text-emerald-600 shrink-0">25% Inv + 10% Emg</span>
            </div>
          </div>
        </div>

        {/* Metric 3: Debt-to-Income (DTI) Ratio */}
        <div className="bg-white hover:bg-slate-50/60 p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs flex flex-col justify-between transition-all min-w-0">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Debt-to-Income (DTI)</span>
              <div
                className={`p-1.5 rounded-xl shrink-0 ${
                  debtToIncomeRatio <= 20
                    ? "bg-emerald-100/80 text-emerald-700"
                    : "bg-amber-100/80 text-amber-700"
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`text-2xl font-black font-display ${
                  debtToIncomeRatio <= 20 ? "text-emerald-700" : "text-amber-600"
                }`}
              >
                {debtToIncomeRatio}%
              </span>
              <span className="text-[11px] text-slate-400 font-medium truncate">
                {debtToIncomeRatio <= 20 ? "Healthy (<20%)" : "Moderate (20-35%)"}
              </span>
            </div>
          </div>

          <div className="mt-3">
            {/* Progress Bar */}
            <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  debtToIncomeRatio <= 20
                    ? "bg-emerald-500"
                    : debtToIncomeRatio <= 35
                    ? "bg-amber-500"
                    : "bg-rose-500"
                }`}
                style={{ width: `${Math.min(100, (debtToIncomeRatio / 50) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 mt-2 gap-2">
              <span className="truncate">Debt Due: {isVaultUnlocked ? formatCurrency(totalDebtPayments, currency) : "••••"}</span>
              <span className="text-slate-400 shrink-0">No overdue fines</span>
            </div>
          </div>
        </div>

        {/* Metric 4: Emergency Liquid Runway */}
        <div className="bg-white hover:bg-slate-50/60 p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-xs flex flex-col justify-between transition-all min-w-0">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Emergency Runway</span>
              <div className="p-1.5 bg-blue-100/80 text-blue-700 rounded-xl shrink-0">
                <Building2 className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-black font-display text-blue-700">
                {emergencyFundRunwayMonths}
              </span>
              <span className="text-sm font-semibold text-slate-600">Months</span>
              <span className="text-[11px] text-slate-400 font-medium ml-auto truncate">Target: 3-6 Mos</span>
            </div>
          </div>

          <div className="mt-3">
            {/* Progress Bar */}
            <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, (emergencyFundRunwayMonths / 6) * 100)}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-500 mt-2 gap-2">
              <span className="truncate">Income: {isVaultUnlocked ? formatCurrency(monthlyIncome, currency) : "••••"}</span>
              <span className="text-indigo-600 font-bold shrink-0">
                {cardCount} Cards • {accountCount} Accs
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
