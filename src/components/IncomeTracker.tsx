import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  DollarSign,
  Plus,
  Calendar,
  Briefcase,
  Laptop,
  Building,
  PiggyBank,
  Gift,
  MoreVertical,
  CheckCircle2,
  Trash2,
  Landmark,
  ArrowUpRight,
  Sparkles,
  Repeat,
  Layers,
  X,
  Clock,
} from "lucide-react";
import {
  IncomeRecord,
  IncomeCategory,
  IncomeFrequency,
  BankAccount,
} from "../types";
import { formatCurrency } from "../utils/finance";

interface IncomeTrackerProps {
  incomes: IncomeRecord[];
  accounts: BankAccount[];
  currency: string;
  isVaultUnlocked: boolean;
  onAddIncome: (income: Omit<IncomeRecord, "id">, creditAccountId?: string) => void;
  onDeleteIncome: (incomeId: string) => void;
  onReceiveIncomeAgain?: (income: IncomeRecord, amount: number, targetAccountId: string) => void;
  onNavigateToRecurring?: () => void;
}

const CATEGORY_ICONS: Record<IncomeCategory, React.ComponentType<{ className?: string }>> = {
  Salary: Briefcase,
  Freelance: Laptop,
  Business: Building,
  Investments: TrendingUp,
  Rental: Landmark,
  "Side Hustle": Sparkles,
  Gifts: Gift,
  Other: DollarSign,
};

const CATEGORY_COLORS: Record<IncomeCategory, { bg: string; text: string; border: string }> = {
  Salary: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  Freelance: { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200" },
  Business: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  Investments: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
  Rental: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  "Side Hustle": { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200" },
  Gifts: { bg: "bg-pink-50", text: "text-pink-700", border: "border-pink-200" },
  Other: { bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200" },
};

export const IncomeTracker: React.FC<IncomeTrackerProps> = ({
  incomes,
  accounts,
  currency,
  isVaultUnlocked,
  onAddIncome,
  onDeleteIncome,
  onReceiveIncomeAgain,
  onNavigateToRecurring,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [sourceName, setSourceName] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [category, setCategory] = useState<IncomeCategory>("Salary");
  const [frequency, setFrequency] = useState<IncomeFrequency>("Monthly");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [destinationAccountId, setDestinationAccountId] = useState<string>(accounts[0]?.id || "");
  const [isRecurring, setIsRecurring] = useState(true);
  const [notes, setNotes] = useState("");
  const [creditAccountNow, setCreditAccountNow] = useState(true);

  // Receive Income Again Modal
  const [receivingIncome, setReceivingIncome] = useState<IncomeRecord | null>(null);
  const [receiveAmount, setReceiveAmount] = useState<number | "">("");
  const [receiveDestAccId, setReceiveDestAccId] = useState<string>(accounts[0]?.id || "");

  // Sync destination account if accounts change
  useEffect(() => {
    if (!destinationAccountId && accounts.length > 0) {
      setDestinationAccountId(accounts[0].id);
    }
  }, [accounts, destinationAccountId]);

  // Calculations
  const totalMonthlyInflow = incomes.reduce((acc, inc) => {
    // Normalize to monthly equivalent
    let mult = 1;
    if (inc.frequency === "Bi-Weekly") mult = 2.16;
    else if (inc.frequency === "Weekly") mult = 4.33;
    else if (inc.frequency === "Quarterly") mult = 0.33;
    else if (inc.frequency === "Annual") mult = 1 / 12;
    else if (inc.frequency === "One-Time") mult = 1;
    return acc + inc.amount * mult;
  }, 0);

  const recurringInflow = incomes
    .filter((i) => i.isRecurring)
    .reduce((acc, inc) => acc + inc.amount, 0);

  const irregularInflow = totalMonthlyInflow - recurringInflow;
  const activeStreamsCount = incomes.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceName.trim() || !amount || Number(amount) <= 0) return;

    onAddIncome(
      {
        sourceName: sourceName.trim(),
        amount: Number(amount),
        date,
        frequency,
        category,
        destinationAccountId: destinationAccountId || undefined,
        isRecurring,
        notes: notes.trim() || undefined,
        receivedDate: creditAccountNow ? date : undefined,
      },
      creditAccountNow ? destinationAccountId : undefined
    );

    // Reset Form
    setSourceName("");
    setAmount("");
    setNotes("");
    setShowAddModal(false);
  };

  const handleReceiveAgainSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingIncome || !receiveAmount || Number(receiveAmount) <= 0 || !receiveDestAccId) return;

    onReceiveIncomeAgain?.(receivingIncome, Number(receiveAmount), receiveDestAccId);
    setReceivingIncome(null);
    setReceiveAmount("");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner & Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-emerald-800/40 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                Income
              </span>
              <span className="text-xs text-slate-300 font-medium">
                {activeStreamsCount} Active Streams
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
              Income
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
              Track corporate salary, freelancing, investments, and side ventures. Every deposit can automatically replenish your linked bank accounts.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
            {onNavigateToRecurring && (
              <button
                type="button"
                onClick={onNavigateToRecurring}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all active:scale-95 cursor-pointer"
                title="Automated monthly and weekly salary or recurring deposit rules"
              >
                <Repeat className="w-4 h-4 text-emerald-300" />
                <span>Recurring Rules</span>
              </button>
            )}

            <button
              type="button"
              id="add-income-stream-btn"
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Add Income Stream</span>
            </button>
          </div>
        </div>

        {/* Inflow Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-6 pt-6 border-t border-emerald-800/60">
          <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Est. Monthly Inflow
            </span>
            <div className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white mt-1">
              {isVaultUnlocked ? formatCurrency(totalMonthlyInflow, currency) : "••••••••"}
            </div>
            <span className="text-[10px] text-emerald-200/80">
              Average per month
            </span>
          </div>

          <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Recurring Monthly
            </span>
            <div className="text-xl sm:text-2xl font-black font-display tracking-tight text-white mt-1">
              {isVaultUnlocked ? formatCurrency(recurringInflow, currency) : "••••••••"}
            </div>
            <span className="text-[10px] text-slate-300">
              Salary & contracted retainers
            </span>
          </div>

          <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Variable / Irregular
            </span>
            <div className="text-xl sm:text-2xl font-black font-display tracking-tight text-white mt-1">
              {isVaultUnlocked ? formatCurrency(Math.max(0, irregularInflow), currency) : "••••••••"}
            </div>
            <span className="text-[10px] text-amber-200/80">
              Dividends, bonuses & gigs
            </span>
          </div>
        </div>
      </div>

      {/* Main Income Streams Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-display">
              Active Income Streams
            </h2>
            <p className="text-xs text-slate-500">
              Manage your inflows and configure which bank account receives the deposit
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
            {incomes.length} Streams
          </span>
        </div>

        {incomes.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-7 h-7" />
            </div>
            <h3 className="font-bold text-slate-800 text-base">No Income Sources Added Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
              Add your corporate salary, freelancing gigs, side businesses, or investment dividends to unlock comprehensive life budgeting.
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
            >
              Add First Income Stream
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {incomes.map((inc) => {
              const Icon = CATEGORY_ICONS[inc.category] || DollarSign;
              const color = CATEGORY_COLORS[inc.category] || CATEGORY_COLORS.Other;
              const targetAcc = accounts.find((a) => a.id === inc.destinationAccountId);

              return (
                <div
                  key={inc.id}
                  className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all duration-200 relative group flex flex-col justify-between"
                >
                  <div>
                    {/* Header: Category Badge & Actions */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-9 h-9 rounded-xl ${color.bg} ${color.text} flex items-center justify-center border ${color.border}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${color.bg} ${color.text} ${color.border}`}>
                            {inc.category}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {inc.isRecurring && (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full" title="Recurring Stream">
                            <Repeat className="w-2.5 h-2.5" />
                            {inc.frequency}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteIncome(inc.id)}
                          className="opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                          title="Delete Stream"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Source Name & Amount */}
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 font-display">
                        {inc.sourceName}
                      </h3>
                      <div className="text-2xl font-black text-emerald-600 font-display mt-1">
                        {isVaultUnlocked ? formatCurrency(inc.amount, currency) : "••••••••"}
                        <span className="text-xs font-semibold text-slate-400 ml-1">
                          /{inc.frequency.toLowerCase()}
                        </span>
                      </div>
                    </div>

                    {/* Notes */}
                    {inc.notes && (
                      <p className="text-xs text-slate-500 mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                        "{inc.notes}"
                      </p>
                    )}
                  </div>

                  {/* Destination Bank Account Footer */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Landmark className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span className="truncate max-w-[150px]">
                        {targetAcc ? targetAcc.name : "Unlinked Account"}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-slate-400 text-[11px]">
                      <Calendar className="w-3 h-3" />
                      <span>{inc.date}</span>
                    </div>
                  </div>

                  {/* Receive Again Action */}
                  {onReceiveIncomeAgain && (
                    accounts.length === 0 ? (
                      <p className="mt-3 text-[10px] text-slate-400 text-center bg-slate-50 border border-slate-100 rounded-xl py-1.5">
                        Add a bank account to record this income being received again
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setReceivingIncome(inc);
                          setReceiveAmount(inc.amount);
                          setReceiveDestAccId(inc.destinationAccountId || accounts[0]?.id || "");
                        }}
                        className="mt-3 w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Receive Now</span>
                      </button>
                    )
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Income Stream Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 max-w-lg w-full shadow-2xl space-y-4 sm:space-y-5 animate-in zoom-in-95 duration-200 max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 font-display">
                    Add Income Source
                  </h3>
                  <p className="text-xs text-slate-500">Record an inflow stream to fund your life budget</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Source / Employer Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Corp Tech Salary, Stripe Freelance, Airbnb Rental"
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Amount ({currency}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    placeholder="32,300"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-bold text-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Frequency
                  </label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as IncomeFrequency)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Bi-Weekly">Bi-Weekly</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Annual">Annual</option>
                    <option value="One-Time">One-Time Inflow</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as IncomeCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                  >
                    <option value="Salary">Salary (Primary Job)</option>
                    <option value="Freelance">Freelance Consulting</option>
                    <option value="Business">Business Venture</option>
                    <option value="Investments">Investments & Dividends</option>
                    <option value="Rental">Rental Property</option>
                    <option value="Side Hustle">Side Hustle / Gig</option>
                    <option value="Gifts">Gifts / Bonus</option>
                    <option value="Other">Other Inflow</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Date Received
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Deposit Destination Bank Account
                </label>
                <select
                  value={destinationAccountId}
                  onChange={(e) => setDestinationAccountId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                >
                  <option value="">-- No Account Linked --</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.institution}) - Bal: {formatCurrency(a.balance, currency)}
                    </option>
                  ))}
                </select>
              </div>

              {destinationAccountId && (
                <div className="p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-emerald-950">
                      Credit Bank Account Immediately?
                    </div>
                    <div className="text-[11px] text-emerald-700">
                      {amount && Number(amount) > 0
                        ? `Automatically add ${formatCurrency(Number(amount), currency)} to your linked account balance`
                        : "Deposit this income into your linked account balance upon saving"}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={creditAccountNow}
                    onChange={(e) => setCreditAccountNow(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="recurring-checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
                <label htmlFor="recurring-checkbox" className="text-xs font-semibold text-slate-700">
                  This is a recurring continuous stream
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Contract ends Dec 2026, 10% TDS withheld at source"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20"
                >
                  Save Income Stream
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Receive Income Again Modal */}
      {receivingIncome && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setReceivingIncome(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 max-w-md w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 font-display">
                    Receive Income
                  </h3>
                  <p className="text-xs text-slate-500">{receivingIncome.sourceName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceivingIncome(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReceiveAgainSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Amount Received ({currency})
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={receiveAmount}
                  onChange={(e) => setReceiveAmount(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-bold text-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Credit To Bank Account *
                </label>
                <select
                  required
                  value={receiveDestAccId}
                  onChange={(e) => setReceiveDestAccId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.institution}) - Bal: {formatCurrency(a.balance, currency)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 text-xs text-emerald-900">
                <span className="font-bold">What will happen:</span>
                <ul className="list-disc list-inside mt-1 space-y-0.5 text-[11px] text-emerald-800">
                  <li>{formatCurrency(Number(receiveAmount) || 0, currency)} will be credited to your bank balance</li>
                  <li>A dated income record will be logged for {receivingIncome.sourceName}</li>
                </ul>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setReceivingIncome(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20"
                >
                  Confirm Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
