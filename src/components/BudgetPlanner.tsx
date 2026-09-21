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
} from "lucide-react";
import { BudgetItem, BudgetCategory } from "../types";
import { formatCurrency } from "../utils/finance";

interface BudgetPlannerProps {
  budgetItems: BudgetItem[];
  salary: number;
  currency: string;
  isVaultUnlocked: boolean;
  onUpdateBudgetItem: (item: BudgetItem) => void;
  onAddBudgetItem: (item: Omit<BudgetItem, "id">) => void;
  onDeleteBudgetItem: (id: string) => void;
}

export const BudgetPlanner: React.FC<BudgetPlannerProps> = ({
  budgetItems,
  salary,
  currency,
  isVaultUnlocked,
  onUpdateBudgetItem,
  onAddBudgetItem,
  onDeleteBudgetItem,
}) => {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editEstimated, setEditEstimated] = useState<number>(0);
  const [editActual, setEditActual] = useState<number>(0);

  // New item modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState<BudgetCategory>("Shopping");
  const [newEstimated, setNewEstimated] = useState<number>(2000);
  const [newActual, setNewActual] = useState<number>(0);

  const totalEstimated = budgetItems.reduce((acc, item) => acc + item.estimated, 0);
  const totalActual = budgetItems.reduce((acc, item) => acc + item.actual, 0);
  const totalDifference = totalEstimated - totalActual;
  const netMonthlySavingsSurplus = salary - totalActual;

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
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
            Reconstructed from your Monthly Budget Planner sheet with instant overspending alerts.
          </p>
        </div>

        {/* Salary Banner & Add Category */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Salary / Net Income
            </span>
            <span className="text-base font-extrabold font-display text-slate-900">
              {isVaultUnlocked ? formatCurrency(salary, currency) : "••••••••"}
            </span>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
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

      {/* Spreadsheet Budget Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-xs">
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
                  {Math.round((totalActual / totalEstimated) * 100)}% Overall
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl border border-slate-200">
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
    </div>
  );
};
