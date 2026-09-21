import React, { useState } from "react";
import { BarChart3, PieChart, TrendingUp, Calendar, Info, Layers, Sparkles } from "lucide-react";
import { BudgetItem, ExpenseRecord } from "../types";
import { formatCurrency } from "../utils/finance";
import { AiSpendingDistributionModal } from "./AiSpendingDistributionModal";

interface VisualAnalyticsProps {
  budgetItems: BudgetItem[];
  expenses: ExpenseRecord[];
  currency: string;
  isVaultUnlocked: boolean;
  monthlySalary?: number;
  userTier?: "free" | "pro";
  onApplyDistribution?: (newItems: BudgetItem[]) => Promise<void> | void;
  onOpenSubscriptionModal?: () => void;
}

export const VisualAnalytics: React.FC<VisualAnalyticsProps> = ({
  budgetItems,
  expenses,
  currency,
  isVaultUnlocked,
  monthlySalary = 32300,
  userTier = "free",
  onApplyDistribution,
  onOpenSubscriptionModal,
}) => {
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<{ day: string; amount: number } | null>(null);
  const [isRebalanceModalOpen, setIsRebalanceModalOpen] = useState(false);

  // 1. Prepare Donut Chart Data (Monthly Category Spending)
  const totalActualSpending = budgetItems.reduce((acc, item) => acc + item.actual, 0);

  const categoryColors: Record<string, string> = {
    "House Rent": "#6366f1",
    "Electricity & Bills": "#f59e0b",
    Groceries: "#10b981",
    "Food & Dining": "#f43f5e",
    Travel: "#0ea5e9",
    Savings: "#14b8a6",
    Investments: "#8b5cf6",
    Shopping: "#ec4899",
    Entertainment: "#a855f7",
    "Emergency Fund": "#059669",
    Healthcare: "#ef4444",
    Other: "#64748b",
  };

  // Compute angles for Donut SVG
  let cumulativeAngle = 0;
  const donutSlices = budgetItems.map((item) => {
    const percentage = totalActualSpending > 0 ? (item.actual / totalActualSpending) * 100 : 0;
    const angle = (percentage / 100) * 360;
    const startAngle = cumulativeAngle;
    cumulativeAngle += angle;
    return {
      ...item,
      percentage: Number(percentage.toFixed(1)),
      startAngle,
      angle,
      color: categoryColors[item.category] || "#6366f1",
    };
  });

  // Helper for SVG donut slice path
  const createDonutPath = (cx: number, cy: number, rInner: number, rOuter: number, startDeg: number, angleDeg: number) => {
    if (angleDeg >= 359.9) {
      angleDeg = 359.99;
    }
    const rad = Math.PI / 180;
    const endDeg = startDeg + angleDeg;

    const x1 = cx + rOuter * Math.cos(startDeg * rad);
    const y1 = cy + rOuter * Math.sin(startDeg * rad);
    const x2 = cx + rOuter * Math.cos(endDeg * rad);
    const y2 = cy + rOuter * Math.sin(endDeg * rad);

    const x3 = cx + rInner * Math.cos(endDeg * rad);
    const y3 = cy + rInner * Math.sin(endDeg * rad);
    const x4 = cx + rInner * Math.cos(startDeg * rad);
    const y4 = cy + rInner * Math.sin(startDeg * rad);

    const largeArc = angleDeg > 180 ? 1 : 0;

    return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${largeArc} 0 ${x4} ${y4} Z`;
  };

  // 2. Prepare Daily Spending Timeline (Last 14 Days)
  const today = new Date("2026-09-20");
  const dailySpendingMap: Record<string, number> = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dStr = d.toISOString().split("T")[0];
    dailySpendingMap[dStr] = 0;
  }

  // Populate from expenses
  expenses.forEach((e) => {
    if (dailySpendingMap[e.date] !== undefined) {
      dailySpendingMap[e.date] += e.amount;
    }
  });

  const dailyEntries = Object.entries(dailySpendingMap).map(([date, amount]) => ({
    date,
    dayLabel: date.split("-")[2],
    amount,
  }));

  const maxDaily = Math.max(...dailyEntries.map((d) => d.amount), 3000);

  return (
    <div id="visual-analytics-section" className="space-y-6 mb-6">
      {/* SECTION 1: Category Breakdown & Daily Expenses Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Category Donut Chart */}
        <div className="lg:col-span-6 bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-5 border-b border-slate-100/90 mb-5">
              <div>
                <h3 className="font-extrabold text-base font-display text-slate-900 tracking-tight">
                  Monthly Spending Distribution
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Visual breakdown across active budget categories</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="update-spending-distribution-btn"
                  onClick={() => setIsRebalanceModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl transition-all active:scale-95 shadow-sm shadow-emerald-500/20"
                  title="Update category amount and let AI rebalance the rest"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-200 animate-pulse" />
                  <span>Update & AI Balance</span>
                </button>
                <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200/60">
                  <PieChart className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* SVG Donut */}
              <div
                className="relative w-48 h-48 shrink-0 flex items-center justify-center cursor-pointer group"
                onClick={() => setIsRebalanceModalOpen(true)}
                title="Click to update amount with AI Balancer"
              >
                <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
                  {donutSlices.map((slice) => {
                    const isHovered = hoveredSlice === slice.category;
                    const rInner = isHovered ? 52 : 55;
                    const rOuter = isHovered ? 92 : 88;

                    return (
                      <path
                        key={slice.id}
                        d={createDonutPath(100, 100, rInner, rOuter, slice.startAngle, slice.angle)}
                        fill={slice.color}
                        className="cursor-pointer transition-all duration-200 hover:opacity-90"
                        onMouseEnter={() => setHoveredSlice(slice.category)}
                        onMouseLeave={() => setHoveredSlice(null)}
                      />
                    );
                  })}
                </svg>

                {/* Center Total Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Spent</span>
                  <span className="text-base font-black font-display text-slate-900">
                    {isVaultUnlocked ? formatCurrency(totalActualSpending, currency) : "••••"}
                  </span>
                  {hoveredSlice ? (
                    <span className="text-[10px] font-bold text-emerald-700 mt-0.5 truncate max-w-[110px]">
                      {hoveredSlice}
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold text-emerald-600 mt-0.5 flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" /> AI Balancer
                    </span>
                  )}
                </div>
              </div>

              {/* Legend Slices */}
              <div className="flex-1 max-h-56 overflow-y-auto space-y-1.5 pr-1 text-xs no-scrollbar">
                {donutSlices.map((slice) => (
                  <div
                    key={slice.id}
                    onClick={() => setIsRebalanceModalOpen(true)}
                    onMouseEnter={() => setHoveredSlice(slice.category)}
                    onMouseLeave={() => setHoveredSlice(null)}
                    className={`flex items-center justify-between p-2 rounded-xl transition-all cursor-pointer ${
                      hoveredSlice === slice.category
                        ? "bg-slate-100/90 shadow-2xs font-semibold"
                        : "hover:bg-slate-50"
                    }`}
                    title={`Click to adjust ${slice.category} amount and let AI decide other expenses`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs" style={{ backgroundColor: slice.color }} />
                      <span className="text-slate-700 font-medium truncate max-w-[120px]">{slice.category}</span>
                    </div>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-mono text-slate-400 text-[11px] font-bold">{slice.percentage}%</span>
                      <span className="font-bold text-slate-900 font-display">
                        {isVaultUnlocked ? formatCurrency(slice.actual, currency) : "••••"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5 text-emerald-800 font-medium">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              Adjust any category amount & AI will auto-decide the others
            </span>
            <button
              type="button"
              onClick={() => setIsRebalanceModalOpen(true)}
              className="text-emerald-700 hover:text-emerald-800 font-bold hover:underline transition-colors"
            >
              Rebalance
            </button>
          </div>
        </div>

        {/* Right: Daily Expenses Bar Chart */}
        <div className="lg:col-span-6 bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-5 border-b border-slate-100/90 mb-5">
              <div>
                <h3 className="font-extrabold text-base font-display text-slate-900 tracking-tight">
                  Daily Expenses Trend (Last 14 Days)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Track daily burn rate to avoid month-end spikes</p>
              </div>
              <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-100">
                <BarChart3 className="w-4 h-4" />
              </div>
            </div>

            {/* Bar Chart Container */}
            <div className="h-44 w-full flex items-end gap-2 pt-4 pb-2 border-b border-slate-100 relative">
              {dailyEntries.map((day) => {
                const heightPercent = maxDaily > 0 ? (day.amount / maxDaily) * 100 : 0;
                const isHovered = hoveredDay?.day === day.date;

                return (
                  <div
                    key={day.date}
                    className="flex-1 h-full flex flex-col items-center justify-end relative group cursor-pointer"
                    onMouseEnter={() => setHoveredDay({ day: day.date, amount: day.amount })}
                    onMouseLeave={() => setHoveredDay(null)}
                  >
                    {/* Tooltip on hover */}
                    {isHovered && (
                      <div className="absolute -top-10 z-20 bg-slate-900/95 text-white text-[10px] font-bold px-2.5 py-1 rounded-xl shadow-xl whitespace-nowrap backdrop-blur-md border border-slate-700">
                        {day.date}: {formatCurrency(day.amount, currency)}
                      </div>
                    )}

                    {/* Bar */}
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        day.amount > 2000
                          ? "bg-gradient-to-t from-rose-600 to-rose-400 group-hover:brightness-110"
                          : day.amount > 0
                          ? "bg-gradient-to-t from-emerald-600 to-teal-400 group-hover:brightness-110"
                          : "bg-slate-100"
                      }`}
                      style={{ height: `${Math.max(8, heightPercent)}%` }}
                    />
                    <span className="text-[10px] font-mono text-slate-400 mt-2 font-medium">{day.dayLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap justify-between items-center text-xs text-slate-500 pt-4 gap-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Normal Day
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> High Spending (&gt;{currency}2,000)
            </span>
            <span className="font-semibold text-slate-800 ml-auto">
              {hoveredDay ? (
                <>Selected: {formatCurrency(hoveredDay.amount, currency)}</>
              ) : (
                "Hover bars to inspect"
              )}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 2: Estimated vs Actual Comparison Chart */}
      <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100/90 mb-6">
          <div>
            <h3 className="font-extrabold text-base font-display text-slate-900 tracking-tight">
              Estimated vs. Actual Budget Execution
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Side-by-side view comparing Planned Target Budget vs. Actual Realized Spending
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-slate-300" />
              <span className="font-semibold text-slate-600">Estimated Target</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-emerald-600" />
              <span className="font-semibold text-emerald-800">Actual Realized</span>
            </span>
          </div>
        </div>

        {/* Comparison Bars */}
        <div className="space-y-4">
          {budgetItems.map((item) => {
            const maxVal = Math.max(item.estimated, item.actual, 8000);
            const estPercent = (item.estimated / maxVal) * 100;
            const actPercent = (item.actual / maxVal) * 100;
            const isOver = item.actual > item.estimated;

            return (
              <div key={item.id} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800">{item.category}</span>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-slate-400 font-medium">
                      Est: {isVaultUnlocked ? formatCurrency(item.estimated, currency) : "••••"}
                    </span>
                    <span className={`font-bold ${isOver ? "text-rose-600" : "text-emerald-700"}`}>
                      Act: {isVaultUnlocked ? formatCurrency(item.actual, currency) : "••••"}
                    </span>
                    {isOver && (
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-100/80 px-2 py-0.5 rounded-md">
                        +{formatCurrency(item.actual - item.estimated, currency)} Over
                      </span>
                    )}
                  </div>
                </div>

                {/* Double Bar Gauge */}
                <div className="space-y-1.5 bg-slate-50/80 p-2.5 rounded-2xl border border-slate-100">
                  {/* Estimated Bar */}
                  <div className="w-full bg-slate-200/70 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-slate-400/80 h-full rounded-full"
                      style={{ width: `${estPercent}%` }}
                    />
                  </div>
                  {/* Actual Bar */}
                  <div className="w-full bg-slate-200/70 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver
                          ? "bg-gradient-to-r from-rose-500 to-rose-600"
                          : "bg-gradient-to-r from-emerald-500 to-teal-500"
                      }`}
                      style={{ width: `${actPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Spending Distribution Balancer Modal */}
      {isRebalanceModalOpen && (
        <AiSpendingDistributionModal
          isOpen={isRebalanceModalOpen}
          onClose={() => setIsRebalanceModalOpen(false)}
          currency={currency}
          monthlySalary={monthlySalary}
          budgetItems={budgetItems}
          userTier={userTier}
          onApplyDistribution={async (newItems) => {
            if (onApplyDistribution) {
              await onApplyDistribution(newItems);
            }
          }}
        />
      )}
    </div>
  );
};
