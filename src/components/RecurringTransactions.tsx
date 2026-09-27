import React, { useState, useMemo } from "react";
import {
  RecurringTransactionRule,
  RecurringExecutionRecord,
  RecurringFrequency,
  RecurringRuleType,
  BudgetCategory,
  IncomeCategory,
  BankAccount,
  PaymentCard,
  ExpenseRecord,
  IncomeRecord,
} from "../types";
import { formatCurrency } from "../utils/finance";
import {
  formatDate,
  formatRecurringSchedule,
  formatDueStatus,
  getMonthlyEquivalentAmount,
  computeNextDueDate,
  PRESET_RECURRING_TEMPLATES,
  RecurringPresetTemplate,
  DAY_OF_WEEK_NAMES,
  DAY_OF_WEEK_SHORT,
  getDaysUntilDue,
} from "../utils/recurring";
import {
  Repeat,
  Plus,
  Play,
  Pause,
  Trash2,
  Edit3,
  Calendar,
  CalendarClock,
  Clock,
  CheckCircle2,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  Zap,
  Filter,
  Search,
  Building2,
  CreditCard,
  Wallet,
  X,
  Check,
  History,
  AlertTriangle,
  RotateCcw,
  Sliders,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Info,
} from "lucide-react";

interface RecurringTransactionsProps {
  recurringRules: RecurringTransactionRule[];
  executionLogs?: RecurringExecutionRecord[];
  currency: string;
  isVaultUnlocked: boolean;
  categories: BudgetCategory[];
  incomeCategories: IncomeCategory[];
  accounts: BankAccount[];
  cards: PaymentCard[];
  onAddRule: (rule: Omit<RecurringTransactionRule, "id" | "createdAt" | "totalLoggedCount">) => void;
  onUpdateRule: (rule: RecurringTransactionRule) => void;
  onDeleteRule: (ruleId: string) => void;
  onToggleRuleActive: (ruleId: string) => void;
  onManualExecuteRule: (rule: RecurringTransactionRule) => void;
  onProcessDueNow: () => void;
  isProcessingDue?: boolean;
}

export const RecurringTransactions: React.FC<RecurringTransactionsProps> = ({
  recurringRules,
  executionLogs = [],
  currency,
  isVaultUnlocked,
  categories,
  incomeCategories,
  accounts,
  cards,
  onAddRule,
  onUpdateRule,
  onDeleteRule,
  onToggleRuleActive,
  onManualExecuteRule,
  onProcessDueNow,
  isProcessingDue = false,
}) => {
  // UI States
  const [filterType, setFilterType] = useState<"all" | "expense" | "income" | "due_soon" | "paused">("all");
  const [frequencyFilter, setFrequencyFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showAddEditModal, setShowAddEditModal] = useState<boolean>(false);
  const [editingRule, setEditingRule] = useState<RecurringTransactionRule | null>(null);
  const [showAuditHistoryModal, setShowAuditHistoryModal] = useState<boolean>(false);
  const [lastExecutedSuccessMsg, setLastExecutedSuccessMsg] = useState<string | null>(null);

  // Form State for Add / Edit
  const [formName, setFormName] = useState<string>("");
  const [formType, setFormType] = useState<RecurringRuleType>("expense");
  const [formAmount, setFormAmount] = useState<string>("");
  const [formCategory, setFormCategory] = useState<string>(categories[0] || "House Rent");
  const [formFrequency, setFormFrequency] = useState<RecurringFrequency>("monthly");
  const [formDayOfMonth, setFormDayOfMonth] = useState<number>(1);
  const [formDayOfWeek, setFormDayOfWeek] = useState<number>(1); // Monday default
  const [formStartDate, setFormStartDate] = useState<string>(formatDate(new Date()));
  const [formEndDate, setFormEndDate] = useState<string>("");
  const [formPaymentMethod, setFormPaymentMethod] = useState<string>("Net Banking");
  const [formAccountId, setFormAccountId] = useState<string>("");
  const [formCardId, setFormCardId] = useState<string>("");
  const [formAutoLog, setFormAutoLog] = useState<boolean>(true);
  const [formNotes, setFormNotes] = useState<string>("");

  const todayStr = useMemo(() => formatDate(new Date()), []);

  // Summary Metrics
  const activeRules = useMemo(() => recurringRules.filter((r) => r.isActive), [recurringRules]);
  const activeExpenseRules = useMemo(() => activeRules.filter((r) => r.type === "expense"), [activeRules]);
  const activeIncomeRules = useMemo(() => activeRules.filter((r) => r.type === "income"), [activeRules]);

  const projectedMonthlyIncome = useMemo(
    () => activeIncomeRules.reduce((sum, r) => sum + getMonthlyEquivalentAmount(r.amount, r.frequency), 0),
    [activeIncomeRules]
  );

  const projectedMonthlyExpenses = useMemo(
    () => activeExpenseRules.reduce((sum, r) => sum + getMonthlyEquivalentAmount(r.amount, r.frequency), 0),
    [activeExpenseRules]
  );

  const netMonthlyRecurringFlow = projectedMonthlyIncome - projectedMonthlyExpenses;

  // Next Upcoming Due Rule
  const nextDueRule = useMemo(() => {
    if (activeRules.length === 0) return null;
    const sorted = [...activeRules].sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
    return sorted[0];
  }, [activeRules]);

  // Due Today / Overdue Count
  const dueCount = useMemo(() => {
    return activeRules.filter((r) => r.nextDueDate <= todayStr).length;
  }, [activeRules, todayStr]);

  // Filtered Rules
  const filteredRules = useMemo(() => {
    return recurringRules.filter((rule) => {
      // Type filter
      if (filterType === "expense" && rule.type !== "expense") return false;
      if (filterType === "income" && rule.type !== "income") return false;
      if (filterType === "paused" && rule.isActive) return false;
      if (filterType === "due_soon") {
        const days = getDaysUntilDue(rule.nextDueDate, todayStr);
        if (days > 7 || !rule.isActive) return false;
      }

      // Frequency filter
      if (frequencyFilter !== "all" && rule.frequency !== frequencyFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = rule.name.toLowerCase().includes(q);
        const matchesCategory = String(rule.category).toLowerCase().includes(q);
        const matchesNotes = (rule.notes || "").toLowerCase().includes(q);
        return matchesName || matchesCategory || matchesNotes;
      }

      return true;
    });
  }, [recurringRules, filterType, frequencyFilter, searchQuery, todayStr]);

  // Open Modal for New Rule
  const handleOpenAddModal = (preset?: RecurringPresetTemplate) => {
    setEditingRule(null);
    if (preset) {
      setFormName(preset.name);
      setFormType(preset.type);
      setFormAmount(preset.defaultAmount.toString());
      setFormCategory(preset.category);
      setFormFrequency(preset.frequency);
      setFormDayOfMonth(preset.dayOfMonth || 1);
      setFormDayOfWeek(preset.dayOfWeek ?? 1);
      setFormPaymentMethod(preset.suggestedPaymentMethod);
      setFormNotes(preset.description);
    } else {
      setFormName("");
      setFormType("expense");
      setFormAmount("");
      setFormCategory(categories[0] || "House Rent");
      setFormFrequency("monthly");
      setFormDayOfMonth(1);
      setFormDayOfWeek(1);
      setFormPaymentMethod("Net Banking");
      setFormNotes("");
    }
    setFormStartDate(formatDate(new Date()));
    setFormEndDate("");
    setFormAccountId(accounts.length > 0 ? accounts[0].id : "");
    setFormCardId(cards.length > 0 ? cards[0].id : "");
    setFormAutoLog(true);
    setShowAddEditModal(true);
  };

  // Open Modal for Edit Rule
  const handleOpenEditModal = (rule: RecurringTransactionRule) => {
    setEditingRule(rule);
    setFormName(rule.name);
    setFormType(rule.type);
    setFormAmount(rule.amount.toString());
    setFormCategory(rule.category);
    setFormFrequency(rule.frequency);
    setFormDayOfMonth(rule.dayOfMonth || 1);
    setFormDayOfWeek(rule.dayOfWeek ?? 1);
    setFormStartDate(rule.startDate);
    setFormEndDate(rule.endDate || "");
    setFormPaymentMethod(rule.paymentMethod || "Net Banking");
    setFormAccountId(rule.accountId || "");
    setFormCardId(rule.cardId || "");
    setFormAutoLog(rule.autoLog);
    setFormNotes(rule.notes || "");
    setShowAddEditModal(true);
  };

  // Save Rule (Add or Edit)
  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(formAmount);
    if (!formName.trim() || isNaN(amountNum) || amountNum <= 0) {
      alert("Please provide a valid rule name and positive amount.");
      return;
    }

    const calculatedNextDue = computeNextDueDate({
      frequency: formFrequency,
      startDate: formStartDate,
      dayOfMonth: formDayOfMonth,
      dayOfWeek: formDayOfWeek,
      afterDate: editingRule?.lastLoggedDate || undefined,
    });

    if (editingRule) {
      // Update
      const updated: RecurringTransactionRule = {
        ...editingRule,
        name: formName.trim(),
        type: formType,
        amount: amountNum,
        category: formCategory,
        frequency: formFrequency,
        dayOfMonth: formFrequency === "monthly" ? formDayOfMonth : undefined,
        dayOfWeek: formFrequency === "weekly" ? formDayOfWeek : undefined,
        startDate: formStartDate,
        endDate: formEndDate.trim() || undefined,
        paymentMethod: formPaymentMethod as any,
        accountId: formAccountId || undefined,
        cardId: formCardId || undefined,
        autoLog: formAutoLog,
        notes: formNotes.trim() || undefined,
        nextDueDate: calculatedNextDue,
      };
      onUpdateRule(updated);
    } else {
      // Add new
      onAddRule({
        name: formName.trim(),
        type: formType,
        amount: amountNum,
        category: formCategory,
        frequency: formFrequency,
        dayOfMonth: formFrequency === "monthly" ? formDayOfMonth : undefined,
        dayOfWeek: formFrequency === "weekly" ? formDayOfWeek : undefined,
        startDate: formStartDate,
        endDate: formEndDate.trim() || undefined,
        paymentMethod: formPaymentMethod as any,
        accountId: formAccountId || undefined,
        cardId: formCardId || undefined,
        isActive: true,
        autoLog: formAutoLog,
        nextDueDate: calculatedNextDue,
        notes: formNotes.trim() || undefined,
      });
    }

    setShowAddEditModal(false);
  };

  const handleManualExecuteWithNotice = (rule: RecurringTransactionRule) => {
    onManualExecuteRule(rule);
    setLastExecutedSuccessMsg(`Logged "${rule.name}" (${formatCurrency(rule.amount, currency)}) directly to the ledger!`);
    setTimeout(() => {
      setLastExecutedSuccessMsg(null);
    }, 4500);
  };

  return (
    <div className="space-y-6">
      {/* Success execution banner */}
      {lastExecutedSuccessMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-200 animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="font-semibold">{lastExecutedSuccessMsg}</span>
          </div>
          <button
            onClick={() => setLastExecutedSuccessMsg(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer text-xs font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Hero Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-5 sm:p-7 border border-indigo-900/40 shadow-xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold mb-2.5">
              <Repeat className="w-3.5 h-3.5 text-indigo-400" />
              <span>Automated Schedule Engine</span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight font-display">
              Recurring Transactions
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Define automated monthly or weekly income & expense rules. The engine evaluates calendar dates and automatically records due transactions directly in your ledger.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap shrink-0">
            {/* Process Due Rules Now button */}
            <button
              type="button"
              id="process-due-recurring-btn"
              onClick={onProcessDueNow}
              disabled={isProcessingDue}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-md active:scale-95 cursor-pointer ${
                dueCount > 0
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold animate-pulse"
                  : "bg-slate-800/90 hover:bg-slate-700/90 text-slate-200 border border-slate-700/80"
              }`}
              title="Check today's date and log all due recurring transactions"
            >
              <Zap className={`w-4 h-4 ${isProcessingDue ? "animate-spin text-amber-300" : "text-amber-400"}`} />
              <span>
                {isProcessingDue
                  ? "Processing..."
                  : dueCount > 0
                  ? `⚡ Log ${dueCount} Due Rules Now`
                  : "Check Due Rules"}
              </span>
            </button>

            {/* Audit History button */}
            <button
              type="button"
              id="view-recurring-audit-btn"
              onClick={() => setShowAuditHistoryModal(true)}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-slate-300 hover:text-white border border-slate-700/80 font-bold text-xs transition-all active:scale-95 cursor-pointer"
              title="View Automated Execution Log Audit"
            >
              <History className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Execution Log</span>
            </button>

            {/* Add Rule Button */}
            <button
              type="button"
              id="add-new-recurring-rule-btn"
              onClick={() => handleOpenAddModal()}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer text-xs"
            >
              <Plus className="w-4 h-4" />
              <span>+ New Rule</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Active Rules */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Rules</span>
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sliders className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 font-display">
              {activeRules.length}{" "}
              <span className="text-xs font-normal text-slate-400">/ {recurringRules.length} rules</span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
              <span className="text-emerald-600 font-bold">+{activeIncomeRules.length} Inflow</span>
              <span>•</span>
              <span className="text-rose-600 font-bold">-{activeExpenseRules.length} Outflow</span>
            </div>
          </div>
        </div>

        {/* Card 2: Projected Monthly Inflows */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Monthly Recurring Inflow</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-emerald-600 font-display">
              {isVaultUnlocked ? formatCurrency(projectedMonthlyIncome, currency) : "••••••••"}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Salary & automated credits</p>
          </div>
        </div>

        {/* Card 3: Projected Monthly Outflows */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Monthly Recurring Outflow</span>
            <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-rose-600 font-display">
              {isVaultUnlocked ? formatCurrency(projectedMonthlyExpenses, currency) : "••••••••"}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Rent, bills & subscriptions</p>
          </div>
        </div>

        {/* Card 4: Net Flow or Next Due Spotlight */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Next Scheduled Run</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <CalendarClock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            {nextDueRule ? (
              <>
                <div className="font-bold text-sm sm:text-base text-slate-900 truncate">
                  {nextDueRule.name}
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                      nextDueRule.nextDueDate <= todayStr
                        ? "bg-amber-100 text-amber-800 border border-amber-300"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {formatDueStatus(nextDueRule.nextDueDate, todayStr).label}
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    {formatCurrency(nextDueRule.amount, currency)}
                  </span>
                </div>
              </>
            ) : (
              <div className="text-xs text-slate-400 font-medium">No active schedules</div>
            )}
          </div>
        </div>
      </div>

      {/* Preset Rules Quick-Bar */}
      <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-3.5 sm:p-4">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Popular Presets (1-Tap Setup)</span>
          </div>
          <span className="text-[11px] text-slate-400 hidden sm:inline">Click to prefill and customize</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {PRESET_RECURRING_TEMPLATES.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleOpenAddModal(preset)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50/80 border border-slate-200/90 hover:border-indigo-300 text-xs font-semibold text-slate-800 hover:text-indigo-950 flex items-center gap-1.5 shrink-0 transition-all active:scale-95 shadow-2xs cursor-pointer"
            >
              {preset.type === "income" ? (
                <ArrowDownLeft className="w-3 h-3 text-emerald-600 shrink-0" />
              ) : (
                <ArrowUpRight className="w-3 h-3 text-rose-600 shrink-0" />
              )}
              <span>{preset.name}</span>
              <span className="text-[10px] text-slate-400 font-mono">
                {formatCurrency(preset.defaultAmount, currency)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Filters & Search Control Bar */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Tab Filters */}
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setFilterType("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              filterType === "all"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            All Rules ({recurringRules.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType("expense")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              filterType === "expense"
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            Expenses ({recurringRules.filter((r) => r.type === "expense").length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType("income")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              filterType === "income"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            Incomes ({recurringRules.filter((r) => r.type === "income").length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType("due_soon")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              filterType === "due_soon"
                ? "bg-amber-500 text-slate-950 shadow-xs font-extrabold"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            Due Soon ({activeRules.filter((r) => getDaysUntilDue(r.nextDueDate, todayStr) <= 7).length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType("paused")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              filterType === "paused"
                ? "bg-slate-700 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            Paused ({recurringRules.filter((r) => !r.isActive).length})
          </button>
        </div>

        {/* Right Search & Frequency Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <select
            value={frequencyFilter}
            onChange={(e) => setFrequencyFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All Frequencies</option>
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
            <option value="bi-weekly">Bi-Weekly</option>
            <option value="daily">Daily</option>
            <option value="yearly">Yearly</option>
          </select>

          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search rules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Rules Grid */}
      {filteredRules.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
            <Repeat className="w-7 h-7" />
          </div>
          <h3 className="font-extrabold text-slate-900 text-base font-display">No Recurring Rules Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery || filterType !== "all" || frequencyFilter !== "all"
              ? "No recurring rules match the selected filter criteria. Try adjusting your search."
              : "Automate your monthly salary, rent, groceries, and bills so the app automatically logs them in your ledger on schedule."}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenAddModal()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer active:scale-95"
            >
              + Create First Recurring Rule
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRules.map((rule) => {
            const dueStatus = formatDueStatus(rule.nextDueDate, todayStr);
            const isExpense = rule.type === "expense";
            const linkedAcc = accounts.find((a) => a.id === rule.accountId);
            const linkedCrd = cards.find((c) => c.id === rule.cardId);

            return (
              <div
                key={rule.id}
                className={`bg-white rounded-2xl border transition-all shadow-xs hover:shadow-md flex flex-col justify-between ${
                  !rule.isActive
                    ? "opacity-60 border-slate-200 bg-slate-50/50"
                    : isExpense
                    ? "border-slate-200/90 hover:border-rose-300"
                    : "border-slate-200/90 hover:border-emerald-300"
                }`}
              >
                {/* Card Top */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    {/* Category Badge & Type Indicator */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          isExpense ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {isExpense ? (
                          <ArrowUpRight className="w-2.5 h-2.5" />
                        ) : (
                          <ArrowDownLeft className="w-2.5 h-2.5" />
                        )}
                        <span>{rule.type}</span>
                      </span>

                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {rule.category}
                      </span>
                    </div>

                    {/* Due Status Badge */}
                    {rule.isActive && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap ${
                          dueStatus.color === "rose"
                            ? "bg-rose-100 text-rose-700 border border-rose-300 animate-pulse"
                            : dueStatus.color === "amber"
                            ? "bg-amber-100 text-amber-800 border border-amber-300 font-black"
                            : dueStatus.color === "blue"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {dueStatus.label}
                      </span>
                    )}

                    {!rule.isActive && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-slate-200 text-slate-600">
                        Paused
                      </span>
                    )}
                  </div>

                  {/* Title & Amount */}
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <h3 className="font-extrabold text-slate-900 text-base font-display truncate" title={rule.name}>
                      {rule.name}
                    </h3>
                    <div
                      className={`text-lg font-black font-display shrink-0 ${
                        isExpense ? "text-slate-900" : "text-emerald-600"
                      }`}
                    >
                      {isExpense ? "-" : "+"}
                      {isVaultUnlocked ? formatCurrency(rule.amount, currency) : "••••"}
                    </div>
                  </div>

                  {/* Schedule Details */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-3">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="font-semibold">{formatRecurringSchedule(rule)}</span>
                  </div>

                  {/* Notes & Linked Account */}
                  <div className="space-y-1.5 text-[11px] text-slate-500">
                    {/* Linked account or payment method */}
                    <div className="flex items-center gap-1.5 truncate">
                      {linkedAcc ? (
                        <>
                          <Building2 className="w-3 h-3 text-teal-600 shrink-0" />
                          <span className="truncate">
                            {linkedAcc.institution} • {linkedAcc.name}
                          </span>
                        </>
                      ) : linkedCrd ? (
                        <>
                          <CreditCard className="w-3 h-3 text-indigo-600 shrink-0" />
                          <span className="truncate">
                            {linkedCrd.name} ({linkedCrd.cardMask})
                          </span>
                        </>
                      ) : (
                        <>
                          <Wallet className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{rule.paymentMethod || "Default Method"}</span>
                        </>
                      )}
                    </div>

                    {rule.notes && (
                      <p className="text-[11px] text-slate-500 italic line-clamp-1">{rule.notes}</p>
                    )}

                    {/* Auto-Log indicator */}
                    <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100 text-[10px]">
                      {rule.autoLog ? (
                        <div className="flex items-center gap-1 text-emerald-700 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>🤖 Auto-logs to ledger on due date</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-slate-400 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                          <span>✋ Manual confirmation required</span>
                        </div>
                      )}
                    </div>

                    {/* Executed stats */}
                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                      <span>Logged: <strong>{rule.totalLoggedCount || 0}</strong> times</span>
                      {rule.lastLoggedDate && <span>Last: {rule.lastLoggedDate}</span>}
                    </div>
                  </div>
                </div>

                {/* Card Actions Bottom Bar */}
                <div className="px-4 py-2.5 bg-slate-50/80 border-t border-slate-100 rounded-b-2xl flex items-center justify-between gap-1">
                  {/* Toggle Active / Pause */}
                  <button
                    type="button"
                    onClick={() => onToggleRuleActive(rule.id)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      rule.isActive
                        ? "text-slate-600 hover:text-slate-900 bg-white border border-slate-200"
                        : "text-emerald-700 bg-emerald-100 hover:bg-emerald-200 font-extrabold"
                    }`}
                    title={rule.isActive ? "Pause this rule" : "Resume this rule"}
                  >
                    {rule.isActive ? (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1">
                    {/* Log Now Button */}
                    <button
                      type="button"
                      onClick={() => handleManualExecuteWithNotice(rule)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition-all active:scale-95 cursor-pointer"
                      title="Post one occurrence of this transaction directly to your ledger right now"
                    >
                      <Zap className="w-3 h-3 text-indigo-600" />
                      <span>Log Now</span>
                    </button>

                    {/* Edit Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(rule)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
                      title="Edit rule settings"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete the recurring rule "${rule.name}"?`)) {
                          onDeleteRule(rule.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete rule"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Recurring Rule Modal */}
      {showAddEditModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Repeat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 font-display">
                    {editingRule ? "Edit Recurring Rule" : "Create Recurring Rule"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Automate regular payments & income schedules
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddEditModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-800 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4 text-xs">
              {/* Type Switcher: Income vs Expense */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Transaction Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormType("expense");
                      if (!categories.includes(formCategory as any)) {
                        setFormCategory(categories[0] || "House Rent");
                      }
                    }}
                    className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      formType === "expense"
                        ? "bg-rose-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Expense (Outflow)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormType("income");
                      if (!incomeCategories.includes(formCategory as any)) {
                        setFormCategory(incomeCategories[0] || "Salary");
                      }
                    }}
                    className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      formType === "income"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <ArrowDownLeft className="w-4 h-4" />
                    <span>Income (Inflow)</span>
                  </button>
                </div>
              </div>

              {/* Rule Name */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Rule Name / Description *
                </label>
                <input
                  type="text"
                  required
                  placeholder={formType === "expense" ? "e.g. Apartment House Rent" : "e.g. Monthly Salary"}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-slate-900 font-medium"
                />
              </div>

              {/* Amount & Category Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Amount ({currency}) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    min="1"
                    placeholder="e.g. 7500"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-slate-900 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Category *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-slate-900 font-semibold"
                  >
                    {formType === "expense"
                      ? categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))
                      : incomeCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                  </select>
                </div>
              </div>

              {/* Frequency Selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Recurrence Schedule *
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {(["monthly", "weekly", "bi-weekly", "daily", "yearly"] as RecurringFrequency[]).map((freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setFormFrequency(freq)}
                      className={`py-1.5 px-2 rounded-xl text-center capitalize font-bold text-xs transition-all cursor-pointer ${
                        formFrequency === freq
                          ? "bg-indigo-600 text-white shadow-2xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {freq}
                    </button>
                  ))}
                </div>
              </div>

              {/* Specific Frequency Settings */}
              {formFrequency === "monthly" && (
                <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-2xl space-y-1.5">
                  <label className="block text-[11px] font-bold text-indigo-950">
                    Day of the Month
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min="1"
                      max="31"
                      value={formDayOfMonth}
                      onChange={(e) => setFormDayOfMonth(parseInt(e.target.value) || 1)}
                      className="w-20 px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-xl font-bold text-slate-900 text-center"
                    />
                    <span className="text-[11px] text-indigo-900/80">
                      Executes on the {formDayOfMonth}
                      {formDayOfMonth === 1 ? "st" : formDayOfMonth === 2 ? "nd" : formDayOfMonth === 3 ? "rd" : "th"} of every month
                    </span>
                  </div>
                </div>
              )}

              {formFrequency === "weekly" && (
                <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-2xl space-y-2">
                  <label className="block text-[11px] font-bold text-indigo-950">
                    Day of the Week
                  </label>
                  <div className="grid grid-cols-7 gap-1">
                    {DAY_OF_WEEK_SHORT.map((name, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormDayOfWeek(idx)}
                        className={`py-1.5 text-center font-bold text-xs rounded-xl cursor-pointer transition-all ${
                          formDayOfWeek === idx
                            ? "bg-indigo-600 text-white shadow-xs font-black"
                            : "bg-white text-slate-700 hover:bg-indigo-100/70 border border-indigo-100"
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                  <div className="text-[10px] text-indigo-900/80 font-medium">
                    Runs every week on {DAY_OF_WEEK_NAMES[formDayOfWeek]}
                  </div>
                </div>
              )}

              {/* Start Date & End Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={formEndDate}
                    onChange={(e) => setFormEndDate(e.target.value)}
                    placeholder="No end date"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>
              </div>

              {/* Payment Method & Linked Account */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={formPaymentMethod}
                    onChange={(e) => setFormPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold"
                  >
                    <option value="Net Banking">Net Banking</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                    <option value="UPI / Digital Wallet">UPI / Digital Wallet</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {formType === "income" ? "Deposit Account" : "Linked Bank / Card"}
                  </label>
                  <select
                    value={formAccountId || formCardId}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.startsWith("card-")) {
                        setFormCardId(val);
                        setFormAccountId("");
                      } else {
                        setFormAccountId(val);
                        setFormCardId("");
                      }
                    }}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold"
                  >
                    <option value="">-- No Account Linked --</option>
                    <optgroup label="Bank Accounts">
                      {accounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.institution} - {acc.name}
                        </option>
                      ))}
                    </optgroup>
                    {formType === "expense" && cards.length > 0 && (
                      <optgroup label="Payment Cards">
                        {cards.map((card) => (
                          <option key={card.id} value={card.id}>
                            {card.name} ({card.cardMask})
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>
              </div>

              {/* Automated Logging Toggle Switch */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    <span>Auto-Log in Ledger on Date</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    When active, the app will automatically record the expense or income when the due date arrives.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={formAutoLog}
                    onChange={(e) => setFormAutoLog(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-10 h-5 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600" />
                </label>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Rent agreement terms, invoice ref, or account details"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              {/* Modal Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddEditModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold shadow-sm active:scale-95 cursor-pointer"
                >
                  {editingRule ? "Save Changes" : "Create Schedule Rule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Execution Audit History Modal */}
      {showAuditHistoryModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-xl w-full p-5 sm:p-6 shadow-2xl space-y-4 my-8 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 font-display">
                    Automated Ledger Execution Audit
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Live log of all automated transactions generated by recurring rules
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAuditHistoryModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-800 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {executionLogs.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="font-semibold text-slate-600">No automated executions recorded yet.</p>
                  <p className="text-[11px] mt-1 text-slate-400">
                    When rules become due, the app automatically writes records here and directly into your ledger.
                  </p>
                </div>
              ) : (
                executionLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                          log.type === "income" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {log.type === "income" ? (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{log.ruleName}</div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                          <span>{log.category}</span>
                          <span>•</span>
                          <span>Ledger Date: <strong>{log.executedDate}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className={`font-black font-display ${
                          log.type === "income" ? "text-emerald-600" : "text-slate-900"
                        }`}
                      >
                        {log.type === "income" ? "+" : "-"}
                        {formatCurrency(log.amount, currency)}
                      </div>
                      <span className="inline-block px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">
                        Auto-logged
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 text-right shrink-0">
              <button
                type="button"
                onClick={() => setShowAuditHistoryModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
