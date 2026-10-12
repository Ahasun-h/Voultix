import React, { useState } from "react";
import {
  Sparkles,
  X,
  Lock,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  HelpCircle,
  Scale,
} from "lucide-react";
import { BudgetItem, BudgetCategory, RebalanceCategoryResult } from "../types";
import { formatCurrency } from "../utils/finance";

interface AiSpendingDistributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  monthlySalary: number;
  budgetItems: BudgetItem[];
  userTier?: "free" | "pro";
  initialCategory?: BudgetCategory;
  onApplyDistribution: (newBudgetItems: BudgetItem[]) => Promise<void> | void;
}

export const AiSpendingDistributionModal: React.FC<AiSpendingDistributionModalProps> = ({
  isOpen,
  onClose,
  currency,
  monthlySalary,
  budgetItems,
  userTier = "free",
  initialCategory,
  onApplyDistribution,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<BudgetCategory>(
    initialCategory || (budgetItems[0]?.category as BudgetCategory) || "Travel"
  );

  const initialTargetItem = budgetItems.find((b) => b.category === (initialCategory || selectedCategory));
  const [updatedAmount, setUpdatedAmount] = useState<number>(
    initialTargetItem ? initialTargetItem.estimated : 3500
  );
  const [totalIncome, setTotalIncome] = useState<number>(monthlySalary || 0);

  // Sync when initialCategory changes or modal opens
  React.useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
      const item = budgetItems.find((b) => b.category === initialCategory);
      if (item) {
        setUpdatedAmount(item.estimated);
      }
      setRebalanceResults(null);
      setApplySuccess(false);
    }
  }, [initialCategory, isOpen]);

  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [rebalanceResults, setRebalanceResults] = useState<RebalanceCategoryResult[] | null>(null);
  const [aiSummary, setAiSummary] = useState<string>("");
  const [fiduciaryRule, setFiduciaryRule] = useState<string>("");
  const [applySuccess, setApplySuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  // When selected category changes, update current amount default
  const handleCategoryChange = (cat: BudgetCategory) => {
    setSelectedCategory(cat);
    const item = budgetItems.find((b) => b.category === cat);
    if (item) {
      setUpdatedAmount(item.estimated);
    }
    setRebalanceResults(null);
    setApplySuccess(false);
  };

  const handleAiDecideOthers = async () => {
    setIsLoadingAi(true);
    setErrorMessage(null);
    setApplySuccess(false);

    try {
      const response = await fetch("/api/rebalance-spending-distribution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: selectedCategory,
          updatedAmount: Number(updatedAmount),
          totalSalary: Number(totalIncome),
          currency,
          userTier,
          currentCategories: budgetItems.map((b) => ({
            category: b.category,
            estimated: b.estimated,
            actual: b.actual,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to calculate AI rebalance.");
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.updatedCategories)) {
        setRebalanceResults(data.updatedCategories);
        setAiSummary(data.aiStrategySummary || "");
        setFiduciaryRule(data.fiduciaryRuleApplied || "Adaptive Fiduciary Balancing");
      } else {
        throw new Error("Invalid response format from AI balancer.");
      }
    } catch (err: any) {
      console.error("AI rebalance error:", err);
      // Fallback calculation directly on client to guarantee 100% resilience
      runClientFallbackRebalance();
    } finally {
      setIsLoadingAi(false);
    }
  };

  const runClientFallbackRebalance = () => {
    const diff = updatedAmount - (initialTargetItem?.estimated || 3500);
    const results: RebalanceCategoryResult[] = [];

    // Lock user's target
    results.push({
      category: selectedCategory,
      oldEstimated: initialTargetItem?.estimated || 3500,
      newEstimated: updatedAmount,
      difference: diff,
      isUserLocked: true,
      rationale: `Locked to your requested amount of ${currency}${updatedAmount.toLocaleString()}.`,
    });

    const others = budgetItems.filter((b) => b.category !== selectedCategory);
    const sumOthers = others.reduce((acc, b) => acc + b.estimated, 0);

    others.forEach((b) => {
      const isDiscretionary = ["Food & Dining", "Shopping", "Entertainment", "Travel"].includes(b.category);
      const isEssential = ["House Rent", "Electricity & Bills", "Groceries", "Healthcare"].includes(b.category);
      
      let factor = 1.0;
      if (isDiscretionary) factor = 1.5;
      if (isEssential) factor = 0.4;

      const share = sumOthers > 0 ? (b.estimated / sumOthers) * factor : 0.1;
      const reduction = Math.round(diff * share);
      const newEst = Math.max(500, b.estimated - reduction);

      results.push({
        category: b.category,
        oldEstimated: b.estimated,
        newEstimated: newEst,
        difference: newEst - b.estimated,
        isUserLocked: false,
        rationale:
          diff > 0
            ? isDiscretionary
              ? `Trimmed to absorb the ${currency}${diff.toLocaleString()} increase in ${selectedCategory}.`
              : `Protected essential baseline with minimal adjustment.`
            : `Allocated surplus towards financial stability.`,
      });
    });

    setRebalanceResults(results);
    setAiSummary(
      diff > 0
        ? `AI absorbed the ${currency}${diff.toLocaleString()} increase in ${selectedCategory} by re-optimizing discretionary spending while protecting your housing baseline.`
        : `AI captured the savings in ${selectedCategory} to preserve your emergency reserves and investments.`
    );
    setFiduciaryRule("Client Adaptive Fiduciary Engine");
  };

  const handleApplyToBudget = async () => {
    if (!rebalanceResults) return;
    setIsLoadingAi(true);

    try {
      const updatedItems: BudgetItem[] = budgetItems.map((orig) => {
        const match = rebalanceResults.find((r) => r.category === orig.category);
        if (match) {
          return {
            ...orig,
            estimated: match.newEstimated,
          };
        }
        return orig;
      });

      await onApplyDistribution(updatedItems);
      setApplySuccess(true);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (e) {
      console.error("Failed to apply distribution:", e);
      setErrorMessage("Could not save new budget allocations. Please retry.");
    } finally {
      setIsLoadingAi(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden relative max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Top Header */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-950 to-slate-900 text-white p-4 sm:p-6 relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 p-1.5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 bg-emerald-400/20 text-emerald-300 rounded-xl border border-emerald-400/30">
              <Scale className="w-5 h-5 text-emerald-400" />
            </span>
            <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
              AI Spending Distribution Engine
            </span>
          </div>

          <h2 className="text-lg sm:text-2xl font-black font-display text-white pr-6">
            Update Spending Amount & Let AI Decide the Rest
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            Choose any budget category to increase or decrease. Voultix AI will instantly calculate balanced allocations for all other categories to keep you financially secure.
          </p>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 sm:space-y-6 flex-1 text-slate-800">
          {/* STEP 1: Select Category & Set New Amount */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <span>Step 1: Update an Allocation Amount</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Category Dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Category to Adjust
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value as BudgetCategory)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {budgetItems.map((b) => (
                    <option key={b.id} value={b.category}>
                      {b.category} (Current: {formatCurrency(b.estimated, currency)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Updated Amount Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  New Desired Amount ({currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400 font-bold text-xs">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={updatedAmount}
                    onChange={(e) => setUpdatedAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. 15000"
                  />
                </div>
              </div>

              {/* Monthly Income / Target Budget */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Total Monthly Budget Envelope
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400 font-bold text-xs">
                    {currency}
                  </span>
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    value={totalIncome}
                    onChange={(e) => setTotalIncome(Math.max(1000, Number(e.target.value)))}
                    className="w-full pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            {/* AI Calculation Trigger Button */}
            <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200">
              <div className="text-xs text-slate-500">
                AI will lock <strong>{selectedCategory}</strong> at <strong>{formatCurrency(updatedAmount, currency)}</strong> and dynamically redistribute the remaining <strong>{formatCurrency(Math.max(0, totalIncome - updatedAmount), currency)}</strong>.
              </div>
              <button
                type="button"
                onClick={handleAiDecideOthers}
                disabled={isLoadingAi}
                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 shrink-0"
              >
                {isLoadingAi ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>AI Calculating Balanced Plan...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-emerald-200 animate-pulse" />
                    <span>AI Decide Other Expenses</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* STEP 2: AI Rebalance Results Display */}
          {rebalanceResults && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* AI Strategy Summary Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 text-xs">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="p-1 bg-emerald-600 text-white rounded-md">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-bold text-emerald-950">AI Fiduciary Strategy</span>
                  <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-semibold">
                    {fiduciaryRule}
                  </span>
                </div>
                <p className="text-emerald-900 leading-relaxed font-medium">{aiSummary}</p>
              </div>

              {/* Category Comparison Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="bg-slate-100 px-4 py-2.5 text-[11px] font-bold text-slate-600 grid grid-cols-12 gap-2 uppercase tracking-wider">
                  <span className="col-span-4">Category</span>
                  <span className="col-span-2 text-right">Previous</span>
                  <span className="col-span-2 text-right">AI Proposed</span>
                  <span className="col-span-4">AI Fiduciary Rationale</span>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  {rebalanceResults.map((item) => {
                    const isDiffPositive = item.difference > 0;
                    const isDiffNegative = item.difference < 0;

                    return (
                      <div
                        key={item.category}
                        className={`px-4 py-2.5 grid grid-cols-12 gap-2 items-center transition-colors ${
                          item.isUserLocked ? "bg-emerald-50/50 font-semibold" : "hover:bg-slate-50"
                        }`}
                      >
                        {/* Category Name & Lock */}
                        <div className="col-span-4 flex items-center gap-2 truncate">
                          {item.isUserLocked ? (
                            <span
                              className="p-1 bg-emerald-600 text-white rounded-md shrink-0"
                              title="Locked by user"
                            >
                              <Lock className="w-3 h-3" />
                            </span>
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
                          )}
                          <span className="truncate text-slate-900">{item.category}</span>
                        </div>

                        {/* Old Amount */}
                        <div className="col-span-2 text-right text-slate-500 font-mono">
                          {formatCurrency(item.oldEstimated, currency)}
                        </div>

                        {/* New AI Amount */}
                        <div className="col-span-2 text-right font-bold text-slate-900 font-mono">
                          {formatCurrency(item.newEstimated, currency)}
                          {item.difference !== 0 && (
                            <span
                              className={`block text-[10px] font-bold ${
                                isDiffPositive ? "text-emerald-700" : "text-rose-600"
                              }`}
                            >
                              {isDiffPositive ? "+" : ""}
                              {formatCurrency(item.difference, currency)}
                            </span>
                          )}
                        </div>

                        {/* AI Rationale */}
                        <div className="col-span-4 text-[11px] text-slate-600 leading-snug line-clamp-2">
                          {item.rationale}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {applySuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span className="font-bold">
                Monthly Spending Distribution successfully updated and synced across Voultix!
              </span>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl transition-colors"
          >
            Cancel
          </button>

          {rebalanceResults && (
            <button
              type="button"
              onClick={handleApplyToBudget}
              disabled={isLoadingAi || applySuccess}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-2 ${
                applySuccess
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-900 hover:bg-slate-800 text-white"
              }`}
            >
              {applySuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Applied to Real Budget!</span>
                </>
              ) : (
                <>
                  <span>Apply AI Rebalanced Budget</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
