import React, { useState } from "react";
import {
  PieChart,
  Plus,
  AlertTriangle,
  AlertOctagon,
  CheckCircle2,
  Edit2,
  Trash2,
  TrendingDown,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRightLeft,
  Sparkles,
  PiggyBank,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Scale,
} from "lucide-react";
import { BudgetItem, BudgetCategory } from "../types";
import { formatCurrency, recommendBestCategoryToTakeFrom } from "../utils/finance";

interface BudgetPlannerProps {
  budgetItems: BudgetItem[];
  salary: number;
  currency: string;
  isVaultUnlocked: boolean;
  onUpdateBudgetItem: (item: BudgetItem) => void;
  onAddBudgetItem: (item: Omit<BudgetItem, "id">) => void;
  onDeleteBudgetItem: (id: string) => void;
  onTransferCategoryFunds?: (
    sourceCategory: BudgetCategory,
    destinationCategory: BudgetCategory,
    amount: number
  ) => void;
  onOpenMonthEndSweep?: () => void;
}

export const BudgetPlanner: React.FC<BudgetPlannerProps> = ({
  budgetItems,
  salary,
  currency,
  isVaultUnlocked,
  onUpdateBudgetItem,
  onAddBudgetItem,
  onDeleteBudgetItem,
  onTransferCategoryFunds,
  onOpenMonthEndSweep,
}) => {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editEstimated, setEditEstimated] = useState<number>(0);
  const [editActual, setEditActual] = useState<number>(0);

  // New item modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState<BudgetCategory>("Shopping");
  const [newEstimated, setNewEstimated] = useState<number>(2000);
  const [newActual, setNewActual] = useState<number>(0);

  // Category-to-Category Transfer & AI Recommendation Modal State
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferDestCategory, setTransferDestCategory] = useState<BudgetCategory>("Food & Dining");
  const [transferSourceCategory, setTransferSourceCategory] = useState<BudgetCategory>("Entertainment");
  const [transferAmount, setTransferAmount] = useState<number>(500);
  const [aiAdvice, setAiAdvice] = useState<{
    bestCategory: BudgetCategory;
    availableSurplus: number;
    utilizationPercent: number;
    rationale: string;
  } | null>(null);
  const [transferSuccess, setTransferSuccess] = useState<string | null>(null);
  const [transferError, setTransferError] = useState<string | null>(null);

  const totalEstimated = budgetItems.reduce((acc, item) => acc + item.estimated, 0);
  const totalActual = budgetItems.reduce((acc, item) => acc + item.actual, 0);
  const totalDifference = totalEstimated - totalActual;
  const netMonthlySavingsSurplus = salary - totalActual;

  const handleOpenTransferFor = (destCat?: BudgetCategory) => {
    setTransferError(null);
    setTransferSuccess(null);
    setAiAdvice(null);
    if (destCat) {
      setTransferDestCategory(destCat);
      const destItem = budgetItems.find((b) => b.category === destCat);
      const needed = destItem && destItem.actual > destItem.estimated
        ? destItem.actual - destItem.estimated
        : 1000;
      const rec = recommendBestCategoryToTakeFrom(budgetItems, needed, destCat);
      if (rec) {
        setAiAdvice(rec);
        setTransferSourceCategory(rec.bestCategory);
        setTransferAmount(Math.min(rec.availableSurplus, needed > 0 ? needed : 1000));
      }
    }
    setShowTransferModal(true);
  };

  const handleAskAiRecommendation = () => {
    setTransferError(null);
    const destItem = budgetItems.find((b) => b.category === transferDestCategory);
    const needed = destItem && destItem.actual > destItem.estimated
      ? destItem.actual - destItem.estimated
      : 1000;
    const rec = recommendBestCategoryToTakeFrom(budgetItems, needed, transferDestCategory);
    if (rec) {
      setAiAdvice(rec);
      setTransferSourceCategory(rec.bestCategory);
      setTransferAmount(Math.min(rec.availableSurplus, needed > 0 ? needed : 1000));
    } else {
      setTransferError("All categories are near or above capacity. No significant surplus available to reallocate.");
    }
  };

  const handleExecuteTransfer = () => {
    setTransferError(null);
    if (transferSourceCategory === transferDestCategory) {
      setTransferError("Source and Destination categories must be different.");
      return;
    }
    const sourceItem = budgetItems.find((b) => b.category === transferSourceCategory);
    if (!sourceItem) return;
    if (transferAmount <= 0) {
      setTransferError("Transfer amount must be greater than 0.");
      return;
    }
    if (sourceItem.estimated < transferAmount) {
      setTransferError(`Cannot transfer ${formatCurrency(transferAmount, currency)}. "${sourceItem.category}" only has ${formatCurrency(sourceItem.estimated, currency)} total estimated budget.`);
      return;
    }

    if (onTransferCategoryFunds) {
      onTransferCategoryFunds(transferSourceCategory, transferDestCategory, transferAmount);
      setTransferSuccess(`Successfully transferred ${formatCurrency(transferAmount, currency)} from ${transferSourceCategory} to ${transferDestCategory}!`);
      setTimeout(() => {
        setShowTransferModal(false);
        setTransferSuccess(null);
        setAiAdvice(null);
      }, 1600);
    }
  };

  const startEdit = (item: BudgetItem) => {
    setEditingItemId(item.id);
    setEditEstimated(item.estimated);
    setEditActual(item.actual);
  };

  const saveEdit = (item: BudgetItem) => {
    onUpdateBudgetItem({
      ...item,
      estimated: editEstimated,
      actual: editActual,
    });
    setEditingItemId(null);
  };

  const handleAddNew = () => {
    onAddBudgetItem({
      category: newCategory,
      estimated: newEstimated,
      actual: newActual,
      iconName: "Tag",
      color: "#6366f1",
      notes: "Custom category",
    });
    setShowAddModal(false);
  };

  return (
    <div id="monthly-budget-planner-card" className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 mb-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold font-display text-slate-900 tracking-tight">
              Monthly Budget Planner & Category Spending
            </h2>
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 rounded-full">
              Real-Time Tracking
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Set category budgets, track spending live, and move surplus where it's needed.
          </p>
        </div>

        {/* Salary Banner, Month-End Sweep, Transfer Funds & Add Category */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Salary / Net Income
            </span>
            <span className="text-sm font-extrabold font-display text-slate-900">
              {isVaultUnlocked ? formatCurrency(salary, currency) : "••••••••"}
            </span>
          </div>

          {onOpenMonthEndSweep && (
            <button
              type="button"
              id="budget-month-end-sweep-btn"
              onClick={onOpenMonthEndSweep}
              className="px-3 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Sweep unused monthly money to Savings or Debt"
            >
              <PiggyBank className="w-3.5 h-3.5" />
              <span>Month-End Sweep</span>
            </button>
          )}

          <button
            type="button"
            id="budget-transfer-funds-btn"
            onClick={() => handleOpenTransferFor()}
            className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border border-indigo-200/80 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            title="Reallocate funds from one category to another"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-600" />
            <span>Transfer Funds</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-5">
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
          <span className="text-[10px] font-bold uppercase text-slate-400">Total Estimated</span>
          <p className="text-lg font-bold font-display text-slate-800 mt-0.5">
            {isVaultUnlocked ? formatCurrency(totalEstimated, currency) : "••••"}
          </p>
        </div>
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
          <span className="text-[10px] font-bold uppercase text-slate-400">Total Actual Spent</span>
          <p className="text-lg font-bold font-display text-slate-900 mt-0.5">
            {isVaultUnlocked ? formatCurrency(totalActual, currency) : "••••"}
          </p>
        </div>
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
          <span className="text-[10px] font-bold uppercase text-slate-400">Budget Difference</span>
          <p
            className={`text-lg font-bold font-display mt-0.5 flex items-center gap-1 ${
              totalDifference >= 0 ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {totalDifference >= 0 ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
            {isVaultUnlocked ? formatCurrency(Math.abs(totalDifference), currency) : "••••"}
            <span className="text-xs font-normal text-slate-400">
              {totalDifference >= 0 ? "Under" : "Over"}
            </span>
          </p>
        </div>
        <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-100">
          <span className="text-[10px] font-bold uppercase text-emerald-700">Net Monthly Surplus</span>
          <p className="text-lg font-bold font-display text-emerald-800 mt-0.5">
            {isVaultUnlocked ? formatCurrency(netMonthlySavingsSurplus, currency) : "••••"}
          </p>
        </div>
      </div>

      {/* Mobile Responsive Cards View (< md) */}
      <div className="md:hidden space-y-3">
        {budgetItems.map((item) => {
          const isEditing = editingItemId === item.id;
          const difference = item.estimated - item.actual;
          const utilization = item.estimated > 0 ? (item.actual / item.estimated) * 100 : 0;
          const isOverBudget = item.actual > item.estimated;
          const isNearCap = utilization >= 85 && !isOverBudget;

          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition-all bg-white ${
                isOverBudget ? "border-rose-300 bg-rose-50/20" : "border-slate-200/90"
              }`}
            >
              {/* Header: Category and Status */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color || "#10b981" }}
                  />
                  <span className="font-extrabold text-sm text-slate-900 truncate">{item.category}</span>
                </div>
                {isOverBudget ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 shrink-0">
                    <AlertOctagon className="w-3 h-3 text-rose-600" />
                    Over by {formatCurrency(Math.abs(difference), currency)}
                  </span>
                ) : isNearCap ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 shrink-0">
                    <AlertTriangle className="w-3 h-3 text-amber-600" />
                    Near Cap
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    On Track
                  </span>
                )}
              </div>

              {/* Progress Bar & Amounts */}
              <div className="space-y-1.5 my-2.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 font-medium">Spent: <strong className="text-slate-900 font-mono">{isVaultUnlocked ? formatCurrency(item.actual, currency) : "••••"}</strong></span>
                  <span className="text-slate-500 font-medium">Target: <strong className="text-slate-800 font-mono">{isVaultUnlocked ? formatCurrency(item.estimated, currency) : "••••"}</strong></span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isOverBudget ? "bg-rose-500" : isNearCap ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.min(100, utilization)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>{Math.round(utilization)}% used</span>
                  <span className={difference >= 0 ? "text-emerald-600 font-semibold" : "text-rose-600 font-bold"}>
                    {difference >= 0 ? `${formatCurrency(difference, currency)} left` : `${formatCurrency(Math.abs(difference), currency)} over`}
                  </span>
                </div>
              </div>

              {/* Editing or Action Bar */}
              {isEditing ? (
                <div className="p-3 bg-slate-50 rounded-xl space-y-2 mt-2 border border-slate-200">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-1">Estimated ({currency})</label>
                      <input
                        type="number"
                        value={editEstimated}
                        onChange={(e) => setEditEstimated(Number(e.target.value))}
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 block mb-1">Actual ({currency})</label>
                      <input
                        type="number"
                        value={editActual}
                        onChange={(e) => setEditActual(Number(e.target.value))}
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      onClick={() => setEditingItemId(null)}
                      className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => saveEdit(item)}
                      className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-2">
                  <button
                    type="button"
                    onClick={() => handleOpenTransferFor(item.category)}
                    className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-semibold py-1 px-2 rounded-lg hover:bg-indigo-50 transition-colors cursor-pointer"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Transfer</span>
                  </button>
                  <div className="flex items-center gap-1 text-slate-400">
                    <button
                      onClick={() => startEdit(item)}
                      className="p-1.5 hover:text-slate-700 hover:bg-slate-100 rounded-lg text-xs flex items-center gap-1 font-medium cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => onDeleteBudgetItem(item.id)}
                      className="p-1.5 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="Delete category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Spreadsheet Budget Table (Tablet & Desktop md+) */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-slate-100/80 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="py-3 px-4">Budget Category</th>
              <th className="py-3 px-4">Estimated ({currency})</th>
              <th className="py-3 px-4">Actual Spent ({currency})</th>
              <th className="py-3 px-4">Difference</th>
              <th className="py-3 px-4">Budget Utilization</th>
              <th className="py-3 px-4">Real-Time Alert Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-800">
            {budgetItems.map((item) => {
              const isEditing = editingItemId === item.id;
              const difference = item.estimated - item.actual;
              const utilization = item.estimated > 0 ? (item.actual / item.estimated) * 100 : 0;
              const isOverBudget = item.actual > item.estimated;
              const isNearCap = utilization >= 85 && !isOverBudget;

              return (
                <tr
                  key={item.id}
                  id={`budget-row-${item.id}`}
                  className={`hover:bg-slate-50/80 transition-colors ${
                    isOverBudget ? "bg-rose-50/30" : ""
                  }`}
                >
                  {/* Category Name */}
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: item.color || "#10b981" }}
                      />
                      <span>{item.category}</span>
                    </div>
                  </td>

                  {/* Estimated Amount */}
                  <td className="py-3 px-4 font-medium">
                    {isEditing ? (
                      <input
                        type="number"
                        value={editEstimated}
                        onChange={(e) => setEditEstimated(Number(e.target.value))}
                        className="w-24 px-2 py-1 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                      />
                    ) : (
                      <span>{isVaultUnlocked ? formatCurrency(item.estimated, currency) : "••••"}</span>
                    )}
                  </td>

                  {/* Actual Amount */}
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {isEditing ? (
                      <input
                        type="number"
                        value={editActual}
                        onChange={(e) => setEditActual(Number(e.target.value))}
                        className="w-24 px-2 py-1 bg-white border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                      />
                    ) : (
                      <span>{isVaultUnlocked ? formatCurrency(item.actual, currency) : "••••"}</span>
                    )}
                  </td>

                  {/* Difference */}
                  <td className="py-3 px-4 font-semibold">
                    {isVaultUnlocked ? (
                      <span
                        className={`inline-flex items-center gap-1 ${
                          difference >= 0 ? "text-emerald-600" : "text-rose-600 font-bold"
                        }`}
                      >
                        {difference >= 0 ? "+" : "-"}
                        {formatCurrency(Math.abs(difference), currency)}
                      </span>
                    ) : (
                      "••••"
                    )}
                  </td>

                  {/* Utilization Bar */}
                  <td className="py-3 px-4 w-40">
                    <div className="flex items-center gap-2">
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isOverBudget
                              ? "bg-rose-500"
                              : isNearCap
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                          }`}
                          style={{ width: `${Math.min(100, utilization)}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 font-semibold w-10 text-right">
                        {Math.round(utilization)}%
                      </span>
                    </div>
                  </td>

                  {/* Status Badge */}
                  <td className="py-3 px-4">
                    {isOverBudget ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                        <AlertOctagon className="w-3 h-3 text-rose-600" />
                        Exceeded By {formatCurrency(Math.abs(difference), currency)}
                      </span>
                    ) : isNearCap ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        85%+ Near Cap
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        On Track
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    {isEditing ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => saveEdit(item)}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingItemId(null)}
                          className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-[10px]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-1 text-slate-400">
                        <button
                          type="button"
                          onClick={() => handleOpenTransferFor(item.category)}
                          className="p-1 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                          title={`Transfer / cover funds for ${item.category}`}
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => startEdit(item)}
                          className="p-1 hover:text-slate-700 hover:bg-slate-100 rounded"
                          title="Edit limits"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteBudgetItem(item.id)}
                          className="p-1 hover:text-rose-600 hover:bg-rose-50 rounded"
                          title="Delete category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>

          {/* Grand Totals Table Footer */}
          <tfoot className="bg-slate-100 font-extrabold text-slate-900 border-t-2 border-slate-200">
            <tr>
              <td className="py-3 px-4 uppercase tracking-wider text-xs">TOTAL BUDGET</td>
              <td className="py-3 px-4 text-sm font-display">
                {isVaultUnlocked ? formatCurrency(totalEstimated, currency) : "••••"}
              </td>
              <td className="py-3 px-4 text-sm font-display">
                {isVaultUnlocked ? formatCurrency(totalActual, currency) : "••••"}
              </td>
              <td
                className={`py-3 px-4 text-sm font-display ${
                  totalDifference >= 0 ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {isVaultUnlocked
                  ? `${totalDifference >= 0 ? "+" : "-"}${formatCurrency(Math.abs(totalDifference), currency)}`
                  : "••••"}
              </td>
              <td className="py-3 px-4">
                <span className="text-xs font-mono font-bold text-slate-700">
                  {totalEstimated > 0 ? Math.round((totalActual / totalEstimated) * 100) : 0}% Overall
                </span>
              </td>
              <td className="py-3 px-4" colSpan={2}>
                <span className="text-[11px] text-emerald-700 font-semibold">
                  Remaining Salary Buffer: {isVaultUnlocked ? formatCurrency(netMonthlySavingsSurplus, currency) : "••••"}
                </span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl border border-slate-200 max-h-[90dvh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900 mb-4 font-display">Add New Budget Category</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Category Name</label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as BudgetCategory)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Estimated Budget ({currency})</label>
                <input
                  type="number"
                  value={newEstimated}
                  onChange={(e) => setNewEstimated(Number(e.target.value))}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Initial Actual Spent ({currency})</label>
                <input
                  type="number"
                  value={newActual}
                  onChange={(e) => setNewActual(Number(e.target.value))}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleAddNew}
                className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700"
              >
                Add Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reallocate / Transfer Category Funds & AI Advisor Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-2xl p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[90dvh] flex flex-col animate-fadeIn">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                  <ArrowRightLeft className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-display">Transfer Category Budget</h3>
                  <p className="text-[11px] text-slate-500">Rebalance money between categories dynamically.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowTransferModal(false);
                  setTransferError(null);
                  setTransferSuccess(null);
                  setAiAdvice(null);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4 text-xs">
              {transferError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-medium animate-fadeIn">
                  ⚠️ {transferError}
                </div>
              )}
              {transferSuccess && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{transferSuccess}</span>
                </div>
              )}

              {/* AI Best Category Recommendation Box */}
              <div className="p-3.5 rounded-xl bg-gradient-to-br from-indigo-50/90 to-purple-50/70 border border-indigo-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-indigo-900 font-bold">
                    <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
                    <span>AI Rebalance Advisor</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAskAiRecommendation}
                    className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[11px] font-bold shadow-2xs active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Suggest Best Source</span>
                  </button>
                </div>

                {aiAdvice ? (
                  <div className="text-[11px] text-slate-700 space-y-1.5 pt-1">
                    <div className="flex items-center gap-2 font-semibold">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 font-bold">
                        Take from: {aiAdvice.bestCategory}
                      </span>
                      <span className="text-emerald-700 font-mono">
                        +{formatCurrency(aiAdvice.availableSurplus, currency)} surplus
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed bg-white/70 p-2 rounded-lg border border-indigo-100">
                      {aiAdvice.rationale}
                    </p>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Click "Suggest Best Source" and AI will evaluate your spending across all categories to recommend the safest discretionary surplus to pull from.
                  </p>
                )}
              </div>

              {/* Category Selectors & Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Source Category */}
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Take Money From (Source)</label>
                  <select
                    value={transferSourceCategory}
                    onChange={(e) => setTransferSourceCategory(e.target.value as BudgetCategory)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-900"
                  >
                    {budgetItems.map((item) => {
                      const surplus = item.estimated - item.actual;
                      return (
                        <option key={item.id} value={item.category}>
                          {item.category} ({surplus >= 0 ? `+${formatCurrency(surplus, currency)} surplus` : `over by ${formatCurrency(Math.abs(surplus), currency)}`})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Destination Category */}
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Add Money To (Destination)</label>
                  <select
                    value={transferDestCategory}
                    onChange={(e) => setTransferDestCategory(e.target.value as BudgetCategory)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-900"
                  >
                    {budgetItems.map((item) => (
                      <option key={item.id} value={item.category}>
                        {item.category} (Est: {formatCurrency(item.estimated, currency)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Transfer Amount */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Transfer Amount ({currency})</label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold text-slate-900 text-sm"
                  />
                  <div className="flex gap-1.5 mt-1.5">
                    {[200, 500, 1000, 2000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setTransferAmount(preset)}
                        className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold transition-colors"
                      >
                        +{formatCurrency(preset, currency)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Impact Preview */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5">
                <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wide">
                  Live Rebalance Impact
                </span>
                <div className="flex items-center justify-between text-slate-600">
                  <span>{transferSourceCategory} Budget:</span>
                  <span className="font-mono font-bold text-rose-600">
                    -{formatCurrency(transferAmount, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>{transferDestCategory} Budget:</span>
                  <span className="font-mono font-bold text-emerald-600">
                    +{formatCurrency(transferAmount, currency)}
                  </span>
                </div>
                <div className="pt-1 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Overall Monthly Budget:</span>
                  <span className="font-semibold text-slate-900">Unchanged ({formatCurrency(totalEstimated, currency)})</span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowTransferModal(false)}
                className="px-3.5 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteTransfer}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-xs active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Confirm Transfer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
