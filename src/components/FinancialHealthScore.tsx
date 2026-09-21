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

  // Determine score color
  const scoreColor =
    healthScore >= 75 ? "text-emerald-600" : healthScore >= 60 ? "text-amber-500" : "text-rose-500";
  const strokeColor =
    healthScore >= 75 ? "#059669" : healthScore >= 60 ? "#f59e0b" : "#e11d48";

  // SVG circular gauge math
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (healthScore / 100) * circumference;

  return (
    <div id="financial-health-card" className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 mb-6">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold font-display text-slate-900 tracking-tight">
              Financial Health & Automatic Ratios
            </h2>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
              Auto-Calculated
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Real-time calculation of your savings rate, debt-to-income (DTI) ratio, liquid runway, and card/account portfolio.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenCardsAccounts}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors flex items-center gap-2"
          >
            <CreditCard className="w-4 h-4 text-indigo-600" />
            <span>{cardCount} Cards & {accountCount} Accounts</span>
          </button>
          <button
            onClick={onOpenAdvisor}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors flex items-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Optimize With AI</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 items-center">
        {/* Metric 1: Financial Health Score Gauge */}
        <div className="flex items-center gap-4 bg-slate-50/70 p-4 rounded-xl border border-slate-100">
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                className="text-slate-200"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                stroke={strokeColor}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className={`text-2xl font-black font-display tracking-tighter ${scoreColor}`}>
                {healthScore}
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">/ 100</span>
            </div>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Health Index</span>
            <h3 className="text-sm font-bold text-slate-900 mt-0.5">{scoreRating} Standing</h3>
            <p className="text-[11px] text-slate-500 mt-1 leading-tight">
              {healthScore >= 75
                ? "Optimal savings and low debt burden."
                : "Reduce non-essential shopping to reach 80+."}
            </p>
          </div>
        </div>

        {/* Metric 2: Savings Ratio */}
        <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Savings Ratio</span>
            <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
              <Percent className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-display text-emerald-700">{savingsRatio}%</span>
            <span className="text-[11px] text-slate-400">Target: 35%</span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (savingsRatio / 35) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1.5">
            <span>Total Saved: {isVaultUnlocked ? formatCurrency(monthlySavings, currency) : "••••"}</span>
            <span className="font-semibold text-emerald-600">25% Inv + 10% Emg</span>
          </div>
        </div>

        {/* Metric 3: Debt-to-Income (DTI) Ratio */}
        <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Debt-to-Income (DTI)</span>
            <div className={`p-1.5 rounded-lg ${debtToIncomeRatio <= 20 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
              <CreditCard className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-black font-display ${debtToIncomeRatio <= 20 ? "text-emerald-700" : "text-amber-600"}`}>
              {debtToIncomeRatio}%
            </span>
            <span className="text-[11px] text-slate-400">
              {debtToIncomeRatio <= 20 ? "Healthy (<20%)" : "Moderate (20-35%)"}
            </span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${debtToIncomeRatio <= 20 ? "bg-emerald-500" : "bg-amber-500"}`}
              style={{ width: `${Math.min(100, (debtToIncomeRatio / 40) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1.5">
            <span>Debt Due: {isVaultUnlocked ? formatCurrency(totalDebtPayments, currency) : "••••"}</span>
            <span className="font-semibold text-slate-600">No overdue fines</span>
          </div>
        </div>

        {/* Metric 4: Emergency Fund Runway & Cards/Accounts */}
        <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Emergency Runway</span>
            <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black font-display text-indigo-700">
              {emergencyFundRunwayMonths} <span className="text-sm font-semibold">Months</span>
            </span>
            <span className="text-[11px] text-slate-400">Target: 3-6 Mos</span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-slate-200 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-indigo-500 h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (emergencyFundRunwayMonths / 6) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1.5">
            <span>Income: {isVaultUnlocked ? formatCurrency(monthlyIncome, currency) : "••••"}</span>
            <span className="font-semibold text-indigo-600">3 Cards • 4 Accounts</span>
          </div>
        </div>
      </div>
    </div>
  );
};
