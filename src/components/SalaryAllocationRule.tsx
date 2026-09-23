import React, { useState, useEffect } from "react";
import { Calculator, CheckCircle2, TrendingUp, Shield, Plane, User, Home, ArrowRight } from "lucide-react";
import { formatCurrency } from "../utils/finance";
import { BudgetItem } from "../types";

interface SalaryAllocationRuleProps {
  currentSalary: number;
  currency: string;
  budgetItems: BudgetItem[];
  isVaultUnlocked: boolean;
  onUpdateSalary?: (newSalary: number) => void;
}

export const SalaryAllocationRule: React.FC<SalaryAllocationRuleProps> = ({
  currentSalary,
  currency,
  budgetItems,
  isVaultUnlocked,
  onUpdateSalary,
}) => {
  const [simulationSalary, setSimulationSalary] = useState(currentSalary);
  const [applySuccess, setApplySuccess] = useState(false);

  useEffect(() => {
    setSimulationSalary(currentSalary);
  }, [currentSalary]);

  // Allocation rule percentages from user's uploaded formula
  const rules = [
    {
      id: "household",
      title: "Household Expenses",
      percentage: 35,
      factor: "0.35",
      icon: Home,
      color: "bg-amber-500",
      textColor: "text-amber-700",
      bgColor: "bg-amber-50",
      borderColor: "border-amber-200",
      description: "Rent, Electricity, Water, Groceries, Domestic utilities",
      actualAmount: budgetItems
        .filter((b) => ["House Rent", "Electricity & Bills", "Groceries"].includes(b.category))
        .reduce((acc, b) => acc + b.actual, 0),
    },
    {
      id: "invest",
      title: "Investments",
      percentage: 25,
      factor: "0.25",
      icon: TrendingUp,
      color: "bg-purple-600",
      textColor: "text-purple-700",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      description: "Index Funds, Equity SIPs, Demat stocks, Mutual funds",
      actualAmount: budgetItems
        .filter((b) => b.category === "Investments")
        .reduce((acc, b) => acc + b.actual, 0),
    },
    {
      id: "travel",
      title: "Travel & Transit",
      percentage: 15,
      factor: "0.15",
      icon: Plane,
      color: "bg-sky-500",
      textColor: "text-sky-700",
      bgColor: "bg-sky-50",
      borderColor: "border-sky-200",
      description: "Metro, fuel, cabs, weekend getaways, flights",
      actualAmount: budgetItems
        .filter((b) => b.category === "Travel")
        .reduce((acc, b) => acc + b.actual, 0),
    },
    {
      id: "personal",
      title: "Personal & Lifestyle",
      percentage: 15,
      factor: "0.15",
      icon: User,
      color: "bg-rose-500",
      textColor: "text-rose-700",
      bgColor: "bg-rose-50",
      borderColor: "border-rose-200",
      description: "Dining out, shopping, entertainment, hobbies",
      actualAmount: budgetItems
        .filter((b) => ["Food & Dining", "Shopping", "Entertainment"].includes(b.category))
        .reduce((acc, b) => acc + b.actual, 0),
    },
    {
      id: "emergency",
      title: "Emergency Fund",
      percentage: 10,
      factor: "0.10",
      icon: Shield,
      color: "bg-emerald-600",
      textColor: "text-emerald-700",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-200",
      description: "Liquid reserve, high-yield fixed deposits, rainy-day fund",
      actualAmount: budgetItems
        .filter((b) => b.category === "Emergency Fund" || b.category === "Savings")
        .reduce((acc, b) => acc + b.actual, 0),
    },
  ];

  return (
    <div
      id="salary-allocation-rule-card"
      className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 p-6 sm:p-7 mb-6"
    >
      {/* Header Deck & Interactive Simulation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100/90">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600">
              <Calculator className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-extrabold font-display text-slate-900 tracking-tight">
              Optimal 35/25/15/15/10 Salary Architecture
            </h3>
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 rounded-full border border-purple-200/60 hidden sm:inline-block">
              Fiduciary Formula
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            Comparing your actual monthly spending against the recommended 5-pillar allocation strategy.
          </p>
        </div>

        {/* Salary Input / Quick Simulator */}
        <div className="flex items-center justify-between sm:justify-start gap-2.5 bg-slate-50/90 border border-slate-200/80 px-3 py-1.5 rounded-2xl w-full sm:w-auto">
          <label className="text-xs font-semibold text-slate-500 whitespace-nowrap">Monthly Base:</label>
          <div className="flex items-center bg-white border border-slate-300/80 rounded-xl overflow-hidden shadow-2xs focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500">
            <span className="px-2 py-1 text-xs text-slate-500 font-bold bg-slate-100/80 border-r border-slate-200 select-none">
              {currency}
            </span>
            <input
              type="number"
              value={simulationSalary}
              onChange={(e) => setSimulationSalary(Number(e.target.value) || 0)}
              className="w-24 px-2 py-1 text-xs font-bold bg-transparent border-0 focus:outline-none text-slate-900"
            />
          </div>
          {onUpdateSalary && simulationSalary !== currentSalary && (
            <button
              type="button"
              onClick={() => {
                onUpdateSalary(simulationSalary);
                setApplySuccess(true);
                setTimeout(() => setApplySuccess(false), 2500);
              }}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs active:scale-95 transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Apply to Budget</span>
            </button>
          )}

          {applySuccess && (
            <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 animate-fadeIn">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
            </span>
          )}

          <button
            type="button"
            onClick={() => setSimulationSalary(currentSalary)}
            className="text-[11px] text-slate-400 hover:text-slate-600 font-semibold hover:underline transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Visual Stacked Multi-Segment Allocation Bar */}
      <div className="pt-6 pb-2">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-2">
          <span>Ideal Portfolio Distribution (100% of Base)</span>
          <span className="font-mono text-slate-700">{formatCurrency(simulationSalary, currency)}</span>
        </div>
        <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-100 shadow-inner">
          <div style={{ width: "35%" }} className="bg-amber-500 h-full" title="Household 35%" />
          <div style={{ width: "25%" }} className="bg-purple-600 h-full" title="Investments 25%" />
          <div style={{ width: "15%" }} className="bg-sky-500 h-full" title="Travel & Transit 15%" />
          <div style={{ width: "15%" }} className="bg-rose-500 h-full" title="Personal 15%" />
          <div style={{ width: "10%" }} className="bg-emerald-600 h-full" title="Emergency 10%" />
        </div>
        <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1.5 font-medium px-1">
          <span className="text-amber-600 font-bold">35% Home</span>
          <span className="text-purple-600 font-bold">25% Inv</span>
          <span className="text-sky-600 font-bold">15% Travel</span>
          <span className="text-rose-600 font-bold">15% Life</span>
          <span className="text-emerald-600 font-bold">10% Emg</span>
        </div>
      </div>

      {/* Grid of 5 Allocation Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 pt-4">
        {rules.map((rule, idx) => {
          const Icon = rule.icon;
          const targetAmount = Math.round((simulationSalary * rule.percentage) / 100);
          const variance = rule.actualAmount - targetAmount;
          const isOver = variance > 0;
          const fillRatio = Math.min(100, Math.round((rule.actualAmount / Math.max(1, targetAmount)) * 100));

          return (
            <div
              key={rule.id}
              className={`p-4 rounded-2xl border ${rule.borderColor} bg-white hover:bg-slate-50/70 transition-all flex flex-col justify-between shadow-2xs`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-slate-400 font-mono">#{idx + 1}</span>
                  <div className={`p-1.5 rounded-xl ${rule.color} text-white shadow-2xs`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <h4 className="font-bold text-xs text-slate-900 leading-tight">{rule.title}</h4>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className={`text-base font-black font-display ${rule.textColor}`}>
                    {isVaultUnlocked ? formatCurrency(targetAmount, currency) : "••••"}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">({rule.percentage}%)</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1.5 leading-snug line-clamp-2">
                  {rule.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px]">
                {/* Micro progress meter */}
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isOver ? "bg-rose-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${fillRatio}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-slate-500 text-[10px]">
                  <span>Actual:</span>
                  <span className="font-bold text-slate-800">
                    {isVaultUnlocked ? formatCurrency(rule.actualAmount, currency) : "••••"}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-1 text-[10px]">
                  <span>Status:</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md font-bold text-[9px] uppercase tracking-wider ${
                      isOver && rule.id === "personal"
                        ? "bg-rose-100 text-rose-700"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {isOver && rule.id === "personal"
                      ? `+${formatCurrency(variance, currency)} Over`
                      : variance <= 0
                      ? "Within Plan"
                      : "Funded"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
