import React, { useState } from "react";
import { Calculator, CheckCircle2, TrendingUp, Shield, Plane, User, Home, ArrowRight } from "lucide-react";
import { formatCurrency } from "../utils/finance";
import { BudgetItem } from "../types";

interface SalaryAllocationRuleProps {
  currentSalary: number;
  currency: string;
  budgetItems: BudgetItem[];
  isVaultUnlocked: boolean;
}

export const SalaryAllocationRule: React.FC<SalaryAllocationRuleProps> = ({
  currentSalary,
  currency,
  budgetItems,
  isVaultUnlocked,
}) => {
  const [simulationSalary, setSimulationSalary] = useState(currentSalary);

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
    <div id="salary-allocation-rule-card" className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold font-display text-slate-900 tracking-tight">
              Optimal 35/25/15/15/10 Salary Breakdown
            </h3>
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 rounded-full">
              Ideal Financial Model
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Comparing your actual monthly spending against the recommended 5-pillar allocation strategy.
          </p>
        </div>

        {/* Salary Input / Quick Toggle */}
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 p-2 rounded-xl">
          <label className="text-xs font-semibold text-slate-600">Monthly Salary:</label>
          <div className="relative">
            <span className="absolute left-2.5 top-1.5 text-xs text-slate-400 font-bold">{currency}</span>
            <input
              type="number"
              value={simulationSalary}
              onChange={(e) => setSimulationSalary(Number(e.target.value) || 0)}
              className="w-28 pl-6 pr-2 py-1 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            onClick={() => setSimulationSalary(currentSalary)}
            className="text-[11px] text-emerald-600 hover:text-emerald-700 font-semibold underline"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Grid of 5 Allocation Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-6">
        {rules.map((rule, idx) => {
          const Icon = rule.icon;
          const targetAmount = Math.round((simulationSalary * rule.percentage) / 100);
          const variance = rule.actualAmount - targetAmount;
          const isOver = variance > 0;

          return (
            <div
              key={rule.id}
              className={`p-4 rounded-xl border ${rule.borderColor} ${rule.bgColor} flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-400">{idx + 1}.</span>
                  <div className={`p-1.5 rounded-lg ${rule.color} text-white`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="font-bold text-xs text-slate-900">{rule.title}</h4>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-xs text-slate-500 font-mono">
                    {simulationSalary} × {rule.factor} =
                  </span>
                  <span className={`text-sm font-extrabold font-display ${rule.textColor}`}>
                    {isVaultUnlocked ? formatCurrency(targetAmount, currency) : "••••"}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">{rule.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/60 text-[11px]">
                <div className="flex justify-between items-center text-slate-600">
                  <span>Actual:</span>
                  <span className="font-bold">
                    {isVaultUnlocked ? formatCurrency(rule.actualAmount, currency) : "••••"}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-slate-500">Status:</span>
                  <span
                    className={`font-semibold text-[10px] ${
                      isOver && rule.id === "personal"
                        ? "text-rose-600 font-bold"
                        : "text-emerald-700"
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
