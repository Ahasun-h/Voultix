import React, { useState, useMemo } from "react";
import {
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  Calendar,
  Info,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Search,
  Filter,
  SlidersHorizontal,
  Home,
  Zap,
  ShoppingBag,
  Utensils,
  Plane,
  PiggyBank,
  Shirt,
  Film,
  ShieldAlert,
  HeartPulse,
  ChevronDown,
  Check,
  X,
  LayoutGrid,
  ListFilter,
  Target,
  ArrowUpRight,
  ShieldCheck,
  Scale,
} from "lucide-react";
import { BudgetItem, BudgetCategory, ExpenseRecord } from "../types";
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
  onNavigateToBudget?: () => void;
}

export const VisualAnalytics: React.FC<VisualAnalyticsProps> = ({
  budgetItems,
  expenses,
  currency,
  isVaultUnlocked,
  monthlySalary = 0,
  userTier = "free",
  onApplyDistribution,
  onNavigateToBudget,
}) => {
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<{ day: string; amount: number } | null>(null);
  const [isRebalanceModalOpen, setIsRebalanceModalOpen] = useState(false);
  const [rebalanceCategory, setRebalanceCategory] = useState<BudgetCategory | undefined>(undefined);

  // Filters, search & view mode for "Estimated vs. Actual"
  const [filterStatus, setFilterStatus] = useState<"all" | "over" | "warning" | "safe">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"burn" | "spend" | "target" | "variance" | "name">("burn");
  const [viewMode, setViewMode] = useState<"chart" | "cards" | "compact">("chart");
  const [chartSubtype, setChartSubtype] = useState<"grouped" | "burn_waterfall">("grouped");
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // Category Icons & Badges
  const categoryIconMap: Record<string, { icon: React.ReactNode; bg: string; text: string }> = {
    "House Rent": {
      icon: <Home className="w-4 h-4" />,
      bg: "bg-indigo-50 border-indigo-200/70 text-indigo-600",
      text: "text-indigo-600",
    },
    "Electricity & Bills": {
      icon: <Zap className="w-4 h-4" />,
      bg: "bg-amber-50 border-amber-200/70 text-amber-600",
      text: "text-amber-600",
    },
    Groceries: {
      icon: <ShoppingBag className="w-4 h-4" />,
      bg: "bg-emerald-50 border-emerald-200/70 text-emerald-600",
      text: "text-emerald-600",
    },
    "Food & Dining": {
      icon: <Utensils className="w-4 h-4" />,
      bg: "bg-rose-50 border-rose-200/70 text-rose-600",
      text: "text-rose-600",
    },
    Travel: {
      icon: <Plane className="w-4 h-4" />,
      bg: "bg-sky-50 border-sky-200/70 text-sky-600",
      text: "text-sky-600",
    },
    Savings: {
      icon: <PiggyBank className="w-4 h-4" />,
      bg: "bg-teal-50 border-teal-200/70 text-teal-600",
      text: "text-teal-600",
    },
    Investments: {
      icon: <TrendingUp className="w-4 h-4" />,
      bg: "bg-purple-50 border-purple-200/70 text-purple-600",
      text: "text-purple-600",
    },
    Shopping: {
      icon: <Shirt className="w-4 h-4" />,
      bg: "bg-pink-50 border-pink-200/70 text-pink-600",
      text: "text-pink-600",
    },
    Entertainment: {
      icon: <Film className="w-4 h-4" />,
      bg: "bg-violet-50 border-violet-200/70 text-violet-600",
      text: "text-violet-600",
    },
    "Emergency Fund": {
      icon: <ShieldAlert className="w-4 h-4" />,
      bg: "bg-emerald-50 border-emerald-300/70 text-emerald-700",
      text: "text-emerald-700",
    },
    Healthcare: {
      icon: <HeartPulse className="w-4 h-4" />,
      bg: "bg-red-50 border-red-200/70 text-red-600",
      text: "text-red-600",
    },
    Other: {
      icon: <Layers className="w-4 h-4" />,
      bg: "bg-slate-100 border-slate-200 text-slate-600",
      text: "text-slate-600",
    },
  };

  // Aggregated KPIs for Estimated vs Actual Execution
  const totalEstimated = useMemo(
    () => budgetItems.reduce((acc, item) => acc + item.estimated, 0),
    [budgetItems]
  );
  const totalActual = useMemo(
    () => budgetItems.reduce((acc, item) => acc + item.actual, 0),
    [budgetItems]
  );
  const totalVariance = totalEstimated - totalActual;
  const overallExecutionRate = totalEstimated > 0 ? (totalActual / totalEstimated) * 100 : 0;

  const { overCount, warningCount, safeCount } = useMemo(() => {
    let over = 0;
    let warning = 0;
    let safe = 0;
    budgetItems.forEach((b) => {
      if (b.actual > b.estimated) {
        over++;
      } else if (b.actual >= b.estimated * 0.85) {
        warning++;
      } else {
        safe++;
      }
    });
    return { overCount: over, warningCount: warning, safeCount: safe };
  }, [budgetItems]);

  const filteredAndSortedItems = useMemo(() => {
    return budgetItems
      .filter((item) => {
        if (filterStatus === "over" && item.actual <= item.estimated) return false;
        if (
          filterStatus === "warning" &&
          (item.actual > item.estimated || item.actual < item.estimated * 0.85)
        )
          return false;
        if (filterStatus === "safe" && item.actual >= item.estimated * 0.85) return false;

        if (
          searchQuery.trim() &&
          !item.category.toLowerCase().includes(searchQuery.toLowerCase().trim())
        ) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const aBurn = a.estimated > 0 ? (a.actual / a.estimated) * 100 : 0;
        const bBurn = b.estimated > 0 ? (b.actual / b.estimated) * 100 : 0;
        const aVariance = a.actual - a.estimated;
        const bVariance = b.actual - b.estimated;

        if (sortBy === "burn") return bBurn - aBurn;
        if (sortBy === "spend") return b.actual - a.actual;
        if (sortBy === "target") return b.estimated - a.estimated;
        if (sortBy === "variance") return bVariance - aVariance;
        if (sortBy === "name") return a.category.localeCompare(b.category);
        return 0;
      });
  }, [budgetItems, filterStatus, searchQuery, sortBy]);

  const handleOpenRebalanceForCategory = (cat: BudgetCategory) => {
    setRebalanceCategory(cat);
    setIsRebalanceModalOpen(true);
  };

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
  const today = new Date();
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

  const maxDaily = Math.max(...dailyEntries.map((d) => d.amount), 1);
  const busiestDay = Math.max(...dailyEntries.map((d) => d.amount), 0);
  const highSpendThreshold = Math.max(1, Math.round(busiestDay * 0.6));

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
                  ) : donutSlices.length === 0 ? (
                    <span className="text-[9px] font-bold text-slate-400 mt-0.5 max-w-[110px]">
                      Add budget categories to see your spending split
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
            <div className="h-44 w-full flex items-end gap-1.5 sm:gap-2 pt-4 pb-2 border-b border-slate-100 relative overflow-x-auto no-scrollbar">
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
                        day.amount > highSpendThreshold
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
              <span className="w-2 h-2 rounded-full bg-rose-500" /> High Spending (&gt;{formatCurrency(highSpendThreshold, currency)})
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

      {/* SECTION 2: Modernized Estimated vs Actual Budget Execution Dashboard */}
      <div id="estimated-vs-actual-section" className="bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 p-6 sm:p-7 space-y-6">
        {/* Executive Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <div className="p-2 bg-gradient-to-br from-indigo-500/10 to-indigo-600/20 text-indigo-700 rounded-xl border border-indigo-200/60 shadow-2xs">
                <Scale className="w-5 h-5 text-indigo-600" />
              </div>
              <h3 className="font-extrabold text-lg sm:text-xl font-display text-slate-900 tracking-tight">
                Estimated vs. Actual Spending
              </h3>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Live
              </span>
            </div>
            <p className="text-xs text-slate-500 max-w-2xl">
              Compare what you planned to spend against what you actually spent in each category.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
            {/* View Mode Toggle: Chart, Cards, Compact */}
            <div className="grid grid-cols-3 sm:flex items-center p-1 bg-slate-100/90 rounded-xl border border-slate-200/70 text-xs w-full sm:w-auto">
              <button
                type="button"
                id="view-mode-chart-btn"
                onClick={() => setViewMode("chart")}
                className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  viewMode === "chart"
                    ? "bg-white text-indigo-700 shadow-xs border border-slate-200/50"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>Chart</span>
              </button>
              <button
                type="button"
                id="view-mode-cards-btn"
                onClick={() => setViewMode("cards")}
                className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-white text-slate-900 shadow-xs border border-slate-200/50"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                id="view-mode-compact-btn"
                onClick={() => setViewMode("compact")}
                className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  viewMode === "compact"
                    ? "bg-white text-slate-900 shadow-xs border border-slate-200/50"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <ListFilter className="w-3.5 h-3.5 shrink-0" />
                <span>Compact</span>
              </button>
            </div>

            {/* AI Spending Balancer Launcher */}
            <button
              type="button"
              id="rebalance-spending-btn"
              onClick={() => {
                setRebalanceCategory(undefined);
                setIsRebalanceModalOpen(true);
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 hover:from-indigo-500 hover:to-indigo-700 text-white text-xs font-bold rounded-xl transition-all active:scale-95 shadow-sm shadow-indigo-600/20 cursor-pointer min-h-[36px]"
              title="Launch autonomous 50/30/20 rebalancing engine"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 animate-pulse shrink-0" />
              <span>AI Auto-Balancer</span>
            </button>
          </div>
        </div>

        {/* Executive KPI Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: Target Budget */}
          <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Planned Target</span>
              <div className="p-1 bg-white rounded-lg border border-slate-200/60 text-slate-600">
                <Target className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-xl font-black font-display text-slate-900">
              {isVaultUnlocked ? formatCurrency(totalEstimated, currency) : "••••"}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <span>Monthly target ceiling</span>
            </div>
          </div>

          {/* Card 2: Realized Spending */}
          <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Realized Spend</span>
              <div className="p-1 bg-white rounded-lg border border-slate-200/60 text-indigo-600">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-xl font-black font-display text-slate-900">
              {isVaultUnlocked ? formatCurrency(totalActual, currency) : "••••"}
            </div>
            <div className="mt-1">
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold mb-1">
                <span>Execution Rate</span>
                <span className={overallExecutionRate > 100 ? "text-rose-600" : "text-emerald-700"}>
                  {overallExecutionRate.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    overallExecutionRate > 100
                      ? "bg-rose-500"
                      : overallExecutionRate >= 85
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                  }`}
                  style={{ width: `${Math.min(100, overallExecutionRate)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Card 3: Net Variance */}
          <div className={`rounded-2xl p-4 border flex flex-col justify-between ${
            totalVariance >= 0
              ? "bg-emerald-50/40 border-emerald-200/70"
              : "bg-rose-50/40 border-rose-200/70"
          }`}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className={`font-semibold uppercase tracking-wider text-[10px] ${
                totalVariance >= 0 ? "text-emerald-800" : "text-rose-800"
              }`}>
                Net Variance
              </span>
              <div className={`p-1 bg-white rounded-lg border ${
                totalVariance >= 0 ? "border-emerald-200 text-emerald-700" : "border-rose-200 text-rose-700"
              }`}>
                {totalVariance >= 0 ? (
                  <ShieldCheck className="w-3.5 h-3.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5" />
                )}
              </div>
            </div>
            <div className={`text-xl font-black font-display ${
              totalVariance >= 0 ? "text-emerald-700" : "text-rose-600"
            }`}>
              {isVaultUnlocked
                ? totalVariance >= 0
                  ? `+${formatCurrency(totalVariance, currency)}`
                  : `-${formatCurrency(Math.abs(totalVariance), currency)}`
                : "••••"}
            </div>
            <div className="text-[11px] font-medium mt-1">
              {totalVariance >= 0 ? (
                <span className="text-emerald-700">Surplus liquid buffer</span>
              ) : (
                <span className="text-rose-600">Net monthly budget deficit</span>
              )}
            </div>
          </div>

          {/* Card 4: Category Health Breakdown */}
          <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200/70 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span className="font-semibold uppercase tracking-wider text-[10px]">Health Audit</span>
              <span className="text-[10px] text-slate-400 font-mono">{budgetItems.length} total</span>
            </div>
            <div className="flex flex-wrap gap-1.5 my-1">
              <button
                type="button"
                onClick={() => setFilterStatus(filterStatus === "safe" ? "all" : "safe")}
                className={`text-[11px] px-2 py-0.5 rounded-md font-bold transition-all cursor-pointer ${
                  filterStatus === "safe"
                    ? "bg-emerald-600 text-white"
                    : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                }`}
                title="Filter safe categories"
              >
                🟢 {safeCount} Safe
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus(filterStatus === "warning" ? "all" : "warning")}
                className={`text-[11px] px-2 py-0.5 rounded-md font-bold transition-all cursor-pointer ${
                  filterStatus === "warning"
                    ? "bg-amber-600 text-white"
                    : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                }`}
                title="Filter categories near limit"
              >
                🟡 {warningCount} Near Cap
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus(filterStatus === "over" ? "all" : "over")}
                className={`text-[11px] px-2 py-0.5 rounded-md font-bold transition-all cursor-pointer ${
                  filterStatus === "over"
                    ? "bg-rose-600 text-white"
                    : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                }`}
                title="Filter over-budget categories"
              >
                🔴 {overCount} Exceeded
              </button>
            </div>
            <div className="text-[10px] text-slate-400">
              Click status chip to filter categories
            </div>
          </div>
        </div>

        {/* Interactive Filter, Search & Sort Control Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-50/90 p-3 rounded-2xl border border-slate-200/60">
          {/* Left: Search & Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative min-w-[180px] sm:min-w-[210px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search category..."
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-white rounded-xl border border-slate-200/80 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 placeholder-slate-400 font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Filter Segmented Buttons */}
            <div className="flex items-center flex-wrap gap-1 bg-white p-1 rounded-xl border border-slate-200/70 text-xs">
              <button
                type="button"
                onClick={() => setFilterStatus("all")}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                  filterStatus === "all"
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                All ({budgetItems.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("over")}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                  filterStatus === "over"
                    ? "bg-rose-600 text-white shadow-2xs"
                    : "text-rose-700 hover:bg-rose-50"
                }`}
              >
                Over ({overCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("warning")}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                  filterStatus === "warning"
                    ? "bg-amber-600 text-white shadow-2xs"
                    : "text-amber-700 hover:bg-amber-50"
                }`}
              >
                Near Cap ({warningCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("safe")}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                  filterStatus === "safe"
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : "text-emerald-700 hover:bg-emerald-50"
                }`}
              >
                Safe ({safeCount})
              </button>
            </div>
          </div>

          {/* Right: Sort Dropdown */}
          <div className="flex items-center gap-2 self-end md:self-auto text-xs">
            <span className="text-slate-500 font-semibold text-[11px] hidden sm:inline">Sort:</span>
            <div className="relative">
              <select
                id="budget-execution-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none bg-white pl-3 pr-8 py-1.5 rounded-xl border border-slate-200/80 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer shadow-2xs"
              >
                <option value="burn">Highest Burn %</option>
                <option value="spend">Actual Spend (High to Low)</option>
                <option value="target">Target Budget (High to Low)</option>
                <option value="variance">Deficit / Variance</option>
                <option value="name">Category Name (A - Z)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Empty State when no items match filters */}
        {filteredAndSortedItems.length === 0 && (
          <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
              <CheckCircle2 className="w-6 h-6 text-indigo-500" />
            </div>
            {budgetItems.length === 0 ? (
              <>
                <h4 className="text-sm font-bold text-slate-800">No budget categories yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                  Create your first budget categories to unlock estimated vs. actual tracking and analytics.
                </p>
                {onNavigateToBudget && (
                  <button
                    type="button"
                    onClick={onNavigateToBudget}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    Go to Budget Planner
                  </button>
                )}
              </>
            ) : (
              <>
                <h4 className="text-sm font-bold text-slate-800">No matching categories found</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                  {searchQuery
                    ? `No budget categories matching "${searchQuery}".`
                    : "No categories currently match the selected health filter."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilterStatus("all");
                    setSearchQuery("");
                  }}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
                >
                  Reset Filters & Search
                </button>
              </>
            )}
          </div>
        )}

        {/* VIEW 0: Interactive Comparative Chart Visualization */}
        {viewMode === "chart" && filteredAndSortedItems.length > 0 && (
          <div className="bg-slate-50/70 rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-6 shadow-2xs">
            {/* Chart Toolbar & Legend */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/70">
              {/* Legend */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Legend:
                </span>
                <span className="flex items-center gap-1.5 text-slate-700">
                  <span className="w-3 h-3 rounded-md bg-indigo-600 shadow-2xs" />
                  <span>Planned Target</span>
                </span>
                <span className="flex items-center gap-1.5 text-slate-700">
                  <span className="w-3 h-3 rounded-md bg-emerald-500 shadow-2xs" />
                  <span>Safe (&le;85%)</span>
                </span>
                <span className="flex items-center gap-1.5 text-slate-700">
                  <span className="w-3 h-3 rounded-md bg-amber-500 shadow-2xs" />
                  <span>Near Cap (85-100%)</span>
                </span>
                <span className="flex items-center gap-1.5 text-slate-700">
                  <span className="w-3 h-3 rounded-md bg-rose-500 shadow-2xs" />
                  <span>Exceeded (&gt;100%)</span>
                </span>
              </div>

              {/* Chart Subtype Selector */}
              <div className="flex items-center p-1 bg-white rounded-xl border border-slate-200 text-xs self-start sm:self-auto shadow-2xs">
                <button
                  type="button"
                  id="chart-subtype-grouped-btn"
                  onClick={() => setChartSubtype("grouped")}
                  className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                    chartSubtype === "grouped"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Grouped Dual-Bars
                </button>
                <button
                  type="button"
                  id="chart-subtype-waterfall-btn"
                  onClick={() => setChartSubtype("burn_waterfall")}
                  className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer text-[11px] ${
                    chartSubtype === "burn_waterfall"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Burn &amp; Threshold Gauge
                </button>
              </div>
            </div>

            {/* Sub-view A: Grouped Dual-Bars (Side-by-side Planned vs Realized) */}
            {chartSubtype === "grouped" && (
              <div className="space-y-4">
                {(() => {
                  const maxAmount = Math.max(
                    ...filteredAndSortedItems.map((item) => Math.max(item.estimated, item.actual)),
                    1
                  );

                  return (
                    <div className="space-y-3.5">
                      {filteredAndSortedItems.map((item) => {
                        const estWidthPct = (item.estimated / maxAmount) * 100;
                        const actWidthPct = (item.actual / maxAmount) * 100;
                        const burnPercent = item.estimated > 0 ? (item.actual / item.estimated) * 100 : 0;
                        const isOver = item.actual > item.estimated;
                        const isWarning = !isOver && item.actual >= item.estimated * 0.85;
                        const variance = item.estimated - item.actual;
                        const isHovered = hoveredCategory === item.category;

                        const categoryMeta = categoryIconMap[item.category] || {
                          icon: <Layers className="w-4 h-4" />,
                          bg: "bg-slate-100 border-slate-200 text-slate-600",
                          text: "text-slate-600",
                        };

                        const actualBarColor = isOver
                          ? "from-rose-500 to-rose-600"
                          : isWarning
                          ? "from-amber-500 to-amber-600"
                          : "from-emerald-500 to-teal-500";

                        return (
                          <div
                            key={item.id}
                            onMouseEnter={() => setHoveredCategory(item.category)}
                            onMouseLeave={() => setHoveredCategory(null)}
                            className={`p-3.5 sm:p-4 rounded-2xl border transition-all duration-200 ${
                              isHovered
                                ? "bg-white border-indigo-300 shadow-md scale-[1.008]"
                                : "bg-white/95 border-slate-200/80 hover:border-slate-300 hover:bg-white"
                            }`}
                          >
                            {/* Row Header: Category & Metrics */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                              <div className="flex items-center gap-2.5">
                                <div className={`p-2 rounded-xl border shrink-0 ${categoryMeta.bg}`}>
                                  {categoryMeta.icon}
                                </div>
                                <div>
                                  <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 font-display">
                                    {item.category}
                                  </h4>
                                  <span className="text-[10px] text-slate-400 font-medium">
                                    {isOver
                                      ? "Deficit: exceeded monthly cap"
                                      : isWarning
                                      ? "Warning: reached 85% safety cap"
                                      : "Disciplined execution"}
                                  </span>
                                </div>
                              </div>

                              {/* Right status badges */}
                              <div className="flex items-center gap-2 self-start sm:self-auto">
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                                    isOver
                                      ? "bg-rose-50 text-rose-700 border-rose-200"
                                      : isWarning
                                      ? "bg-amber-50 text-amber-700 border-amber-200"
                                      : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  }`}
                                >
                                  {burnPercent.toFixed(1)}% Executed
                                </span>

                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                    isOver
                                      ? "bg-rose-100/80 text-rose-800"
                                      : "bg-emerald-100/80 text-emerald-800"
                                  }`}
                                >
                                  {isOver
                                    ? `-${formatCurrency(Math.abs(variance), currency)} Deficit`
                                    : `+${formatCurrency(variance, currency)} Surplus`}
                                </span>

                                <button
                                  type="button"
                                  onClick={() => handleOpenRebalanceForCategory(item.category)}
                                  className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                                  title={`Rebalance ${item.category} with AI`}
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Dual Grouped Bars Visualization */}
                            <div className="space-y-1.5 pl-0 sm:pl-10">
                              {/* 1. Planned Budget Bar (Indigo) */}
                              <div className="flex items-center gap-3">
                                <span className="text-[10px] font-bold text-slate-400 w-16 sm:w-20 shrink-0 uppercase tracking-tight">
                                  Target
                                </span>
                                <div className="flex-1 bg-slate-100 h-4 rounded-lg overflow-hidden p-0.5 relative">
                                  <div
                                    className="h-full rounded-md bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-500 flex items-center justify-end pr-2"
                                    style={{ width: `${Math.max(6, estWidthPct)}%` }}
                                  >
                                    {estWidthPct > 18 && (
                                      <span className="text-[9px] font-extrabold text-white font-mono leading-none">
                                        {isVaultUnlocked ? formatCurrency(item.estimated, currency) : "••••"}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <span className="text-[11px] font-bold text-slate-700 w-20 text-right font-mono shrink-0">
                                  {isVaultUnlocked ? formatCurrency(item.estimated, currency) : "••••"}
                                </span>
                              </div>

                              {/* 2. Realized Actual Bar (Color-coded) */}
                              <div className="flex items-center gap-3">
                                <span className="text-[10px] font-bold text-slate-400 w-16 sm:w-20 shrink-0 uppercase tracking-tight">
                                  Realized
                                </span>
                                <div className="flex-1 bg-slate-100 h-4 rounded-lg overflow-hidden p-0.5 relative">
                                  <div
                                    className={`h-full rounded-md bg-gradient-to-r ${actualBarColor} transition-all duration-500 flex items-center justify-end pr-2 ${
                                      isOver ? "animate-pulse shadow-sm shadow-rose-500/30" : ""
                                    }`}
                                    style={{ width: `${Math.max(6, actWidthPct)}%` }}
                                  >
                                    {actWidthPct > 18 && (
                                      <span className="text-[9px] font-extrabold text-white font-mono leading-none">
                                        {isVaultUnlocked ? formatCurrency(item.actual, currency) : "••••"}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <span
                                  className={`text-[11px] font-bold w-20 text-right font-mono shrink-0 ${
                                    isOver ? "text-rose-600 font-black" : "text-slate-900"
                                  }`}
                                >
                                  {isVaultUnlocked ? formatCurrency(item.actual, currency) : "••••"}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Sub-view B: Burn & Threshold Waterfall Gauge */}
            {chartSubtype === "burn_waterfall" && (
              <div className="space-y-4">
                {/* 100% Benchmark Header Line */}
                <div className="relative pt-6 pb-2">
                  <div className="absolute top-0 right-[25%] -translate-x-1/2 flex flex-col items-center">
                    <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full shadow-2xs">
                      100% Target Limit
                    </span>
                    <div className="w-0.5 h-3 bg-indigo-400" />
                  </div>

                  <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    <span>0% Start</span>
                    <span>50% Mid-Month</span>
                    <span className="text-indigo-600 font-extrabold mr-[22%]">100% Planned Limit</span>
                    <span>130%+ Over</span>
                  </div>

                  {/* Benchmark Grid Guide Lines */}
                  <div className="space-y-3.5">
                    {filteredAndSortedItems.map((item) => {
                      const burnPercent = item.estimated > 0 ? (item.actual / item.estimated) * 100 : 0;
                      const isOver = item.actual > item.estimated;
                      const isWarning = !isOver && item.actual >= item.estimated * 0.85;
                      const variance = item.estimated - item.actual;

                      const categoryMeta = categoryIconMap[item.category] || {
                        icon: <Layers className="w-4 h-4" />,
                        bg: "bg-slate-100 border-slate-200 text-slate-600",
                        text: "text-slate-600",
                      };

                      // Normalize to chart width where 100% is at 75% width of track
                      const chartTrackWidthPct = Math.min(100, (burnPercent / 133.3) * 100);

                      return (
                        <div
                          key={item.id}
                          className="bg-white p-3.5 rounded-2xl border border-slate-200/80 hover:border-indigo-300 transition-all shadow-2xs"
                        >
                          <div className="flex items-center justify-between text-xs mb-2">
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-lg border ${categoryMeta.bg}`}>
                                {categoryMeta.icon}
                              </div>
                              <span className="font-bold text-slate-900 text-xs">{item.category}</span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="font-mono text-slate-500 text-[11px]">
                                {isVaultUnlocked ? formatCurrency(item.actual, currency) : "••••"} /{" "}
                                {isVaultUnlocked ? formatCurrency(item.estimated, currency) : "••••"}
                              </span>
                              <span
                                className={`text-[11px] font-black px-2 py-0.5 rounded-md ${
                                  isOver
                                    ? "bg-rose-100 text-rose-700"
                                    : isWarning
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-emerald-100 text-emerald-800"
                                }`}
                              >
                                {burnPercent.toFixed(1)}%
                              </span>
                            </div>
                          </div>

                          {/* Gauge Track with 100% Vertical Guideline */}
                          <div className="relative w-full bg-slate-100 h-3.5 rounded-full overflow-hidden border border-slate-200/70 p-0.5">
                            {/* 100% marker line inside track */}
                            <div className="absolute top-0 bottom-0 left-[75%] w-0.5 bg-indigo-500/80 z-10" />

                            {/* Actual Fill */}
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isOver
                                  ? "bg-gradient-to-r from-rose-500 via-rose-600 to-rose-700 shadow-xs shadow-rose-500/25"
                                  : isWarning
                                  ? "bg-gradient-to-r from-amber-500 to-amber-600 shadow-xs shadow-amber-500/25"
                                  : "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-xs shadow-emerald-500/25"
                              }`}
                              style={{ width: `${Math.max(4, chartTrackWidthPct)}%` }}
                            />
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
                            <span>
                              {isOver
                                ? `Overspent by ${formatCurrency(Math.abs(variance), currency)}`
                                : `${formatCurrency(variance, currency)} cushion remaining`}
                            </span>
                            <span className={isOver ? "text-rose-600 font-bold" : "text-emerald-700 font-semibold"}>
                              {isOver ? "⚠️ Above 100% Cap" : "✓ Within Safe Bound"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW 1: Rich Interactive Card Grid */}
        {viewMode === "cards" && filteredAndSortedItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAndSortedItems.map((item) => {
              const maxVal = Math.max(item.estimated, item.actual, 1);
              const burnPercent = item.estimated > 0 ? (item.actual / item.estimated) * 100 : 0;
              const isOver = item.actual > item.estimated;
              const isWarning = !isOver && item.actual >= item.estimated * 0.85;
              const remaining = item.estimated - item.actual;
              const normalizedActualWidth = Math.min(100, (item.actual / (isOver ? item.actual : item.estimated)) * 100);

              const categoryMeta = categoryIconMap[item.category] || {
                icon: <Layers className="w-4 h-4" />,
                bg: "bg-slate-100 border-slate-200 text-slate-600",
                text: "text-slate-600",
              };

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all duration-200 group flex flex-col justify-between relative overflow-hidden"
                >
                  {/* Subtle top indicator bar */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-1 ${
                      isOver
                        ? "bg-rose-500"
                        : isWarning
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                  />

                  {/* Card Header */}
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl border shrink-0 ${categoryMeta.bg}`}>
                          {categoryMeta.icon}
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                            {item.category}
                          </h4>
                          <span className="text-[11px] text-slate-400 font-medium">
                            {isOver ? "Overspending limit" : isWarning ? "Near threshold cap" : "Disciplined execution"}
                          </span>
                        </div>
                      </div>

                      {/* Status Pill Badge */}
                      <div>
                        {isOver ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200/80 px-2.5 py-1 rounded-full shadow-2xs">
                            <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
                            <span>+{isVaultUnlocked ? formatCurrency(item.actual - item.estimated, currency) : "••••"} Over</span>
                          </span>
                        ) : isWarning ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-full shadow-2xs">
                            <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                            <span>{Math.round(burnPercent)}% Used</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full shadow-2xs">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{Math.round(burnPercent)}% Safe</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Numeric Comparison Metrics Grid */}
                    <div className="grid grid-cols-3 gap-2 py-3 px-3.5 bg-slate-50/90 rounded-xl border border-slate-100 text-center my-3">
                      <div className="text-left">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Target</div>
                        <div className="text-xs font-bold text-slate-700">
                          {isVaultUnlocked ? formatCurrency(item.estimated, currency) : "••••"}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Realized</div>
                        <div className={`text-xs font-bold ${isOver ? "text-rose-600" : "text-slate-900"}`}>
                          {isVaultUnlocked ? formatCurrency(item.actual, currency) : "••••"}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          {isOver ? "Deficit" : "Remaining"}
                        </div>
                        <div className={`text-xs font-bold ${isOver ? "text-rose-600" : "text-emerald-700"}`}>
                          {isVaultUnlocked
                            ? isOver
                              ? `-${formatCurrency(Math.abs(remaining), currency)}`
                              : `${formatCurrency(remaining, currency)}`
                            : "••••"}
                        </div>
                      </div>
                    </div>

                    {/* Dual-Track Visual Progress Gauge */}
                    <div className="space-y-1.5 my-2">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                        <span>Burn Gauge</span>
                        <span className={`font-mono ${isOver ? "text-rose-600 font-black" : "text-slate-700"}`}>
                          {burnPercent.toFixed(1)}%
                        </span>
                      </div>

                      {/* Bar Track Container with Target Marker */}
                      <div className="relative w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60 p-0.5">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isOver
                              ? "bg-gradient-to-r from-rose-500 to-rose-600 shadow-xs shadow-rose-500/20"
                              : isWarning
                              ? "bg-gradient-to-r from-amber-500 to-amber-600 shadow-xs shadow-amber-500/20"
                              : "bg-gradient-to-r from-emerald-500 to-teal-500 shadow-xs shadow-emerald-500/20"
                          }`}
                          style={{ width: `${Math.min(100, burnPercent)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs mt-2">
                    <span className="text-[11px] text-slate-500">
                      {isOver ? (
                        <span className="text-rose-600 font-bold">Action advised to rebalance</span>
                      ) : (
                        <span>On track for monthly goal</span>
                      )}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleOpenRebalanceForCategory(item.category)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      title={`Adjust ${item.category} budget with AI Balancer`}
                    >
                      <Sparkles className="w-3 h-3 text-indigo-500" />
                      <span>Adjust with AI</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* VIEW 2: High-Density Compact List */}
        {viewMode === "compact" && filteredAndSortedItems.length > 0 && (
          <div className="space-y-2">
            {filteredAndSortedItems.map((item) => {
              const burnPercent = item.estimated > 0 ? (item.actual / item.estimated) * 100 : 0;
              const isOver = item.actual > item.estimated;
              const isWarning = !isOver && item.actual >= item.estimated * 0.85;
              const remaining = item.estimated - item.actual;

              const categoryMeta = categoryIconMap[item.category] || {
                icon: <Layers className="w-4 h-4" />,
                bg: "bg-slate-100 border-slate-200 text-slate-600",
                text: "text-slate-600",
              };

              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-300 hover:shadow-xs transition-all"
                >
                  {/* Category identity */}
                  <div className="flex items-center gap-3 min-w-[200px]">
                    <div className={`p-2 rounded-xl border shrink-0 ${categoryMeta.bg}`}>
                      {categoryMeta.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">{item.category}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Target: {isVaultUnlocked ? formatCurrency(item.estimated, currency) : "••••"}
                      </span>
                    </div>
                  </div>

                  {/* Centered Dual-Track Bar */}
                  <div className="flex-1 max-w-md w-full px-2">
                    <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold mb-1">
                      <span>Spent: {isVaultUnlocked ? formatCurrency(item.actual, currency) : "••••"}</span>
                      <span className={isOver ? "text-rose-600 font-black" : isWarning ? "text-amber-600" : "text-emerald-700"}>
                        {burnPercent.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200/60 p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOver
                            ? "bg-gradient-to-r from-rose-500 to-rose-600"
                            : isWarning
                            ? "bg-gradient-to-r from-amber-500 to-amber-600"
                            : "bg-gradient-to-r from-emerald-500 to-teal-500"
                        }`}
                        style={{ width: `${Math.min(100, burnPercent)}%` }}
                      />
                    </div>
                  </div>

                  {/* Right: Variance & Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 min-w-[170px]">
                    <div className="text-right">
                      <div className={`text-xs font-bold ${isOver ? "text-rose-600" : "text-emerald-700"}`}>
                        {isVaultUnlocked
                          ? isOver
                            ? `+${formatCurrency(item.actual - item.estimated, currency)} Over`
                            : `${formatCurrency(remaining, currency)} left`
                          : "••••"}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {isOver ? "Limit exceeded" : "Remaining buffer"}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenRebalanceForCategory(item.category)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                      title={`Rebalance ${item.category} with AI`}
                    >
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Section Footer Helper */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center gap-4 text-[11px]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Safe (&lt;85%)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>Near Limit (85%–100%)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <span>Exceeded (&gt;100%)</span>
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-indigo-600 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Click &quot;Adjust with AI&quot; on any category to mathematically rebalance</span>
          </div>
        </div>
      </div>

      {/* AI Spending Distribution Balancer Modal */}
      {isRebalanceModalOpen && (
        <AiSpendingDistributionModal
          isOpen={isRebalanceModalOpen}
          onClose={() => {
            setIsRebalanceModalOpen(false);
            setRebalanceCategory(undefined);
          }}
          currency={currency}
          monthlySalary={monthlySalary}
          budgetItems={budgetItems}
          userTier={userTier}
          initialCategory={rebalanceCategory}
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

