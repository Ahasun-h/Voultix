import React, { useState } from "react";
import {
  Calendar,
  Receipt,
  Plus,
  Search,
  Filter,
  Trash2,
  Eye,
  CreditCard,
  Tag,
  ArrowDownCircle,
  X,
} from "lucide-react";
import { ExpenseRecord, BudgetCategory } from "../types";
import { formatCurrency } from "../utils/finance";
import { AdMobBanner } from "./AdMobBanner";

interface DailyExpensesLogProps {
  expenses: ExpenseRecord[];
  currency: string;
  isVaultUnlocked: boolean;
  onDeleteExpense: (id: string) => void;
  onAddManualExpense: (expense: Omit<ExpenseRecord, "id">) => void;
  onOpenOcrScanner: () => void;
  categories: BudgetCategory[];
  userTier?: "free" | "pro";
}

export const DailyExpensesLog: React.FC<DailyExpensesLogProps> = ({
  expenses,
  currency,
  isVaultUnlocked,
  onDeleteExpense,
  onAddManualExpense,
  onOpenOcrScanner,
  categories,
  userTier = "free",
}) => {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewReceiptModal, setViewReceiptModal] = useState<ExpenseRecord | null>(null);

  // Manual Add Modal
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [manualMerchant, setManualMerchant] = useState("");
  const [manualAmount, setManualAmount] = useState<number>(0);
  const [manualCategory, setManualCategory] = useState<BudgetCategory>("Groceries");
  const [manualDate, setManualDate] = useState(new Date().toISOString().split("T")[0]);
  const [manualMethod, setManualMethod] = useState<
    "Credit Card" | "Debit Card" | "Cash" | "UPI / Digital Wallet" | "Net Banking"
  >("UPI / Digital Wallet");

  // Filtering
  const filteredExpenses = expenses.filter((exp) => {
    const matchesDate = !selectedDate || exp.date === selectedDate;
    const matchesCategory = selectedCategory === "all" || exp.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      exp.merchantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDate && matchesCategory && matchesSearch;
  });

  // Calculate daily total for selectedDate or overall
  const totalFiltered = filteredExpenses.reduce((acc, exp) => acc + exp.amount, 0);

  // Group by Date for clean timeline view
  const groupedByDate: Record<string, ExpenseRecord[]> = {};
  filteredExpenses.forEach((exp) => {
    if (!groupedByDate[exp.date]) {
      groupedByDate[exp.date] = [];
    }
    groupedByDate[exp.date].push(exp);
  });

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  const handleCreateManual = () => {
    if (!manualMerchant || manualAmount <= 0) return;
    onAddManualExpense({
      merchantName: manualMerchant,
      amount: manualAmount,
      category: manualCategory,
      date: manualDate,
      paymentMethod: manualMethod,
      notes: "Manual entry",
    });
    setShowManualAdd(false);
    setManualMerchant("");
    setManualAmount(0);
  };

  return (
    <div id="daily-expenses-section" className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 mb-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold font-display text-slate-900 tracking-tight">
              Daily Expenses Log & Receipt Archives
            </h2>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-teal-50 text-teal-700 border border-teal-100">
              {expenses.length} Records Logged
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Browse expenses calculated from scanned receipts and direct payments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="open-scanner-from-log-btn"
            onClick={onOpenOcrScanner}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Receipt className="w-4 h-4" />
            <span>Scan Receipt</span>
          </button>
          <button
            onClick={() => setShowManualAdd(true)}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Manual Entry</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-4 border-b border-slate-100 items-center">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search merchant or item..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* Date Filter */}
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full py-1.5 px-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          {selectedDate && (
            <button
              onClick={() => setSelectedDate("")}
              className="text-[10px] font-bold text-slate-400 hover:text-slate-600 underline"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full py-1.5 px-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Total Filtered Callout */}
      <div className="flex justify-between items-center py-3 px-4 bg-slate-50/70 rounded-xl my-4 text-xs">
        <span className="font-semibold text-slate-600">
          Showing {filteredExpenses.length} transactions {selectedDate ? `for ${selectedDate}` : "this month"}
        </span>
        <span className="font-bold text-slate-900 text-sm">
          Total: {isVaultUnlocked ? formatCurrency(totalFiltered, currency) : "••••"}
        </span>
      </div>

      {/* Expenses Timeline */}
      <div className="space-y-6">
        {sortedDates.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Receipt className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-sm text-slate-600">No Expenses Found</p>
            <p className="text-xs text-slate-400 mt-1">Try clearing your search or scan a new receipt.</p>
          </div>
        ) : (
          sortedDates.map((dateStr, dateIndex) => {
            const dayExpenses = groupedByDate[dateStr];
            const dayTotal = dayExpenses.reduce((acc, e) => acc + e.amount, 0);

            return (
              <div key={dateStr} className="space-y-2">
                {/* Date Header Pill */}
                <div className="flex justify-between items-center pb-1 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-xs font-bold text-slate-700">{dateStr}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-600">
                    Daily Total: {isVaultUnlocked ? formatCurrency(dayTotal, currency) : "••••"}
                  </span>
                </div>

                {/* Day's Expense Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {dayExpenses.map((exp) => (
                    <div
                      key={exp.id}
                      id={`expense-item-${exp.id}`}
                      className="p-3.5 rounded-xl border border-slate-200/90 bg-white hover:border-emerald-300 hover:shadow-xs transition-all flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                          <Receipt className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">{exp.merchantName}</h4>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-slate-500">
                            <span className="px-2 py-0.5 bg-slate-100 rounded-md font-semibold text-slate-700">
                              {exp.category}
                            </span>
                            <span>•</span>
                            <span>{exp.paymentMethod}</span>
                          </div>

                          {exp.items && exp.items.length > 0 && (
                            <p className="text-[10px] text-slate-400 mt-1.5 line-clamp-1">
                              {exp.items.map((i) => i.name).join(", ")}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Amount & Actions */}
                      <div className="text-right shrink-0">
                        <span className="font-extrabold text-sm text-slate-900 font-display block">
                          {isVaultUnlocked ? formatCurrency(exp.amount, currency) : "••••"}
                        </span>
                        <div className="flex items-center justify-end gap-1 mt-2">
                          {exp.receiptImage && (
                            <button
                              onClick={() => setViewReceiptModal(exp)}
                              className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                              title="View scanned receipt"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteExpense(exp.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                            title="Delete expense"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Native In-Feed AdMob Banner for Free Users */}
                {dateIndex === 0 && userTier !== "pro" && (
                  <div className="pt-2">
                    <AdMobBanner format="in-feed" userTier={userTier} />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* View Scanned Receipt Modal */}
      {viewReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setViewReceiptModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-sm text-slate-900 mb-1 font-display">
              {viewReceiptModal.merchantName} - Receipt
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Date: {viewReceiptModal.date} • Total: {formatCurrency(viewReceiptModal.amount, currency)}
            </p>

            <div className="max-h-96 overflow-y-auto rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center p-2">
              {viewReceiptModal.receiptImage ? (
                <img
                  src={viewReceiptModal.receiptImage}
                  alt="Scanned receipt"
                  className="max-h-80 w-auto rounded-lg object-contain shadow-xs"
                />
              ) : (
                <p className="text-xs text-slate-400 py-8">No image attached</p>
              )}
            </div>

            {viewReceiptModal.items && viewReceiptModal.items.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-3">
                <span className="text-[11px] font-bold text-slate-500 block mb-1">Extracted Line Items:</span>
                <div className="space-y-1 text-xs">
                  {viewReceiptModal.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-slate-700">
                      <span>
                        {it.name} {it.quantity > 1 ? `(${it.quantity}x)` : ""}
                      </span>
                      <span className="font-mono font-semibold">{formatCurrency(it.price, currency)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Manual Add Expense Modal */}
      {showManualAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 font-display">Add Manual Expense</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Merchant / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Coffee Cafe"
                  value={manualMerchant}
                  onChange={(e) => setManualMerchant(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Amount ({currency})</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={manualAmount || ""}
                  onChange={(e) => setManualAmount(Number(e.target.value))}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Category</label>
                <select
                  value={manualCategory}
                  onChange={(e) => setManualCategory(e.target.value as BudgetCategory)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Date</label>
                <input
                  type="date"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Payment Method</label>
                <select
                  value={manualMethod}
                  onChange={(e) => setManualMethod(e.target.value as any)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="UPI / Digital Wallet">UPI / Digital Wallet</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="Cash">Cash</option>
                  <option value="Net Banking">Net Banking</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setShowManualAdd(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateManual}
                className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700"
              >
                Record Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
