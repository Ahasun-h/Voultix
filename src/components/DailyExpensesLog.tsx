import React, { useState, useEffect } from "react";
import {
  Calendar,
  Receipt,
  Plus,
  Search,
  Filter,
  Trash2,
  Eye,
  CreditCard,
  Landmark,
  ArrowDownCircle,
  X,
  Banknote,
  DollarSign,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  TrendingUp,
  Briefcase
} from "lucide-react";
import {
  ExpenseRecord,
  BudgetCategory,
  BankAccount,
  PaymentCard,
  TransactionType,
  IncomeRecord,
  IncomeCategory
} from "../types";
import { formatCurrency } from "../utils/finance";
import { AdMobBanner } from "./AdMobBanner";

interface DailyExpensesLogProps {
  expenses: ExpenseRecord[];
  incomes?: IncomeRecord[];
  currency: string;
  isVaultUnlocked: boolean;
  onDeleteExpense: (id: string) => void;
  onAddManualExpense: (expense: Omit<ExpenseRecord, "id">) => void;
  onAddIncome?: (income: Omit<IncomeRecord, "id">, creditAccountId?: string) => void;
  onDeleteIncome?: (id: string) => void;
  onOpenOcrScanner: () => void;
  categories: BudgetCategory[];
  bankAccounts?: BankAccount[];
  cards?: PaymentCard[];
  userTier?: "free" | "pro";
}

export const DailyExpensesLog: React.FC<DailyExpensesLogProps> = ({
  expenses,
  incomes = [],
  currency,
  isVaultUnlocked,
  onDeleteExpense,
  onAddManualExpense,
  onAddIncome,
  onDeleteIncome,
  onOpenOcrScanner,
  categories,
  bankAccounts = [],
  cards = [],
  userTier = "free",
}) => {
  // Navigation & View Mode: All Transactions, Expenses Only, or Incomes Only
  const [viewMode, setViewMode] = useState<"all" | "expenses" | "incomes">("all");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewReceiptModal, setViewReceiptModal] = useState<ExpenseRecord | null>(null);

  // Manual Add Modal State (Supports both Expense & Income)
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [modalMode, setModalMode] = useState<"expense" | "income">("expense");

  // Expense form state
  const [activeTransactionType, setActiveTransactionType] = useState<TransactionType>("expense");
  const [manualMerchant, setManualMerchant] = useState("");
  const [manualAmount, setManualAmount] = useState<number>(0);
  const [manualCategory, setManualCategory] = useState<BudgetCategory>("Groceries");
  const [manualDate, setManualDate] = useState(new Date().toISOString().split("T")[0]);
  const [manualMethod, setManualMethod] = useState<
    "Credit Card" | "Debit Card" | "Cash" | "UPI / Digital Wallet" | "Net Banking"
  >("UPI / Digital Wallet");
  const [selectedAccountId, setSelectedAccountId] = useState<string>(bankAccounts[0]?.id || "");
  const [selectedCardId, setSelectedCardId] = useState<string>(cards[0]?.id || "");
  const [selectedTargetCardId, setSelectedTargetCardId] = useState<string>(
    cards.find(c => c.cardType === 'Credit' || c.type === 'credit')?.id || ""
  );
  const [manualLoanName, setManualLoanName] = useState<string>("");

  // Income form state
  const [manualIncomeSource, setManualIncomeSource] = useState("");
  const [manualIncomeAmount, setManualIncomeAmount] = useState<number>(0);
  const [manualIncomeCategory, setManualIncomeCategory] = useState<IncomeCategory>("Salary");
  const [manualIncomeDate, setManualIncomeDate] = useState(new Date().toISOString().split("T")[0]);
  const [manualIncomeAccountId, setManualIncomeAccountId] = useState<string>(bankAccounts[0]?.id || "");
  const [manualIncomeNotes, setManualIncomeNotes] = useState("");

  // Sync selectors when accounts or cards change
  useEffect(() => {
    if (!selectedAccountId && bankAccounts.length > 0) {
      setSelectedAccountId(bankAccounts[0].id);
    }
    if (!manualIncomeAccountId && bankAccounts.length > 0) {
      setManualIncomeAccountId(bankAccounts[0].id);
    }
  }, [bankAccounts, selectedAccountId, manualIncomeAccountId]);

  useEffect(() => {
    if (!selectedCardId && cards.length > 0) {
      setSelectedCardId(cards[0].id);
    }
    const creditCard = cards.find((c) => c.cardType === "Credit" || c.type === "credit");
    if (!selectedTargetCardId && creditCard) {
      setSelectedTargetCardId(creditCard.id);
    }
  }, [cards, selectedCardId, selectedTargetCardId]);

  // Filtering Expenses
  const filteredExpenses = expenses.filter((exp) => {
    const matchesDate = !selectedDate || exp.date === selectedDate;
    const matchesCategory = selectedCategory === "all" || exp.category === selectedCategory;
    const expType = exp.transactionType || "expense";
    const matchesType = selectedType === "all" || expType === selectedType;
    const matchesSearch =
      !searchQuery ||
      exp.merchantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exp.loanName && exp.loanName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesDate && matchesCategory && matchesType && matchesSearch;
  });

  // Filtering Incomes
  const filteredIncomes = incomes.filter((inc) => {
    const matchesDate = !selectedDate || inc.date === selectedDate;
    const matchesSearch =
      !searchQuery ||
      inc.sourceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (inc.notes && inc.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesDate && matchesSearch;
  });

  // Summary Metrics
  const totalExpenseAmount = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
  const totalIncomeAmount = filteredIncomes.reduce((acc, i) => acc + i.amount, 0);
  const netDailyCashFlow = totalIncomeAmount - totalExpenseAmount;

  // Breakdown KPIs for Expenses
  const kpis = React.useMemo(() => {
    let regularExpenses = 0;
    let cashWithdrawals = 0;
    let creditCardPayments = 0;
    let loanPayments = 0;

    filteredExpenses.forEach((exp) => {
      const type = exp.transactionType || "expense";
      if (type === "cash_withdrawal") cashWithdrawals += exp.amount;
      else if (type === "credit_card_payment") creditCardPayments += exp.amount;
      else if (type === "loan_payment") loanPayments += exp.amount;
      else regularExpenses += exp.amount;
    });

    const total = regularExpenses + cashWithdrawals + creditCardPayments + loanPayments;
    return { regularExpenses, cashWithdrawals, creditCardPayments, loanPayments, total };
  }, [filteredExpenses]);

  // Unified Activity Item structure for chronological daily feed
  interface ActivityItem {
    id: string;
    kind: "expense" | "income";
    title: string;
    amount: number;
    category: string;
    paymentOrAccount: string;
    date: string;
    notes?: string;
    txType?: TransactionType;
    loanName?: string;
    receiptImage?: string;
    items?: any[];
    rawExpense?: ExpenseRecord;
    rawIncome?: IncomeRecord;
  }

  const activityItems: ActivityItem[] = [];

  if (viewMode === "all" || viewMode === "expenses") {
    filteredExpenses.forEach((exp) => {
      activityItems.push({
        id: exp.id,
        kind: "expense",
        title: exp.merchantName,
        amount: exp.amount,
        category: exp.category,
        paymentOrAccount: exp.paymentMethod,
        date: exp.date,
        notes: exp.notes,
        txType: exp.transactionType,
        loanName: exp.loanName,
        receiptImage: exp.receiptImage,
        items: exp.items,
        rawExpense: exp,
      });
    });
  }

  if (viewMode === "all" || viewMode === "incomes") {
    filteredIncomes.forEach((inc) => {
      const targetAcc = bankAccounts.find((a) => a.id === inc.destinationAccountId);
      activityItems.push({
        id: inc.id,
        kind: "income",
        title: inc.sourceName,
        amount: inc.amount,
        category: inc.category,
        paymentOrAccount: targetAcc ? `${targetAcc.name}` : "Cash / Direct",
        date: inc.date,
        notes: inc.notes,
        rawIncome: inc,
      });
    });
  }

  // Group by Date for clean timeline view
  const groupedByDate: Record<string, ActivityItem[]> = {};
  activityItems.forEach((item) => {
    if (!groupedByDate[item.date]) {
      groupedByDate[item.date] = [];
    }
    groupedByDate[item.date].push(item);
  });

  const sortedDates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a));

  const handleCreateManualExpense = () => {
    if (manualAmount <= 0) return;

    let finalMerchant = manualMerchant.trim();
    let finalCategory = manualCategory;
    let finalMethod = manualMethod;

    if (activeTransactionType === "cash_withdrawal") {
      const acc = bankAccounts.find(b => b.id === selectedAccountId);
      finalMerchant = finalMerchant || (acc ? `ATM Withdrawal - ${acc.institution || acc.name}` : "ATM Cash Withdrawal");
      finalCategory = "Other";
      finalMethod = "Debit Card";
    } else if (activeTransactionType === "credit_card_payment") {
      const card = cards.find(c => c.id === selectedTargetCardId);
      finalMerchant = finalMerchant || (card ? `Credit Card Bill - ${card.name} (${card.cardMask || '••••'})` : "Credit Card Bill Payment");
      finalCategory = "Other";
      finalMethod = "Net Banking";
    } else if (activeTransactionType === "loan_payment") {
      finalMerchant = manualLoanName.trim() || finalMerchant || "Loan / EMI Payment";
      finalCategory = "Other";
      finalMethod = "Net Banking";
    }

    if (!finalMerchant) return;

    onAddManualExpense({
      merchantName: finalMerchant,
      amount: manualAmount,
      category: finalCategory,
      date: manualDate,
      paymentMethod: finalMethod,
      transactionType: activeTransactionType,
      accountId: selectedAccountId || undefined,
      cardId: activeTransactionType === 'expense' && manualMethod === 'Credit Card' ? selectedCardId || undefined : undefined,
      targetCardId: activeTransactionType === 'credit_card_payment' ? selectedTargetCardId || undefined : undefined,
      loanName: activeTransactionType === 'loan_payment' ? (manualLoanName || finalMerchant) : undefined,
      notes: activeTransactionType === 'expense' ? "Manual entry" : `Logged via ${activeTransactionType.replace(/_/g, ' ')}`,
    });

    setShowManualAdd(false);
    setManualMerchant("");
    setManualAmount(0);
    setManualLoanName("");
    setActiveTransactionType("expense");
  };

  const handleCreateManualIncome = () => {
    if (manualIncomeAmount <= 0 || !manualIncomeSource.trim()) return;

    if (onAddIncome) {
      onAddIncome(
        {
          sourceName: manualIncomeSource.trim(),
          amount: manualIncomeAmount,
          date: manualIncomeDate,
          frequency: "One-Time",
          category: manualIncomeCategory,
          destinationAccountId: manualIncomeAccountId || undefined,
          isRecurring: false,
          notes: manualIncomeNotes.trim() || undefined,
        },
        manualIncomeAccountId || undefined
      );
    }

    setShowManualAdd(false);
    setManualIncomeSource("");
    setManualIncomeAmount(0);
    setManualIncomeNotes("");
  };

  const getTransactionBadge = (type?: TransactionType) => {
    switch (type) {
      case "cash_withdrawal":
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20 flex items-center gap-1">
            <Banknote className="w-3 h-3" /> ATM Cash
          </span>
        );
      case "credit_card_payment":
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-cyan-500/10 text-cyan-700 border border-cyan-500/20 flex items-center gap-1">
            <CreditCard className="w-3 h-3" /> Card Bill
          </span>
        );
      case "loan_payment":
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/10 text-purple-700 border border-purple-500/20 flex items-center gap-1">
            <Landmark className="w-3 h-3" /> Loan / EMI
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">
            Purchase
          </span>
        );
    }
  };

  return (
    <div id="daily-expenses-section" className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-7 mb-6">
      {/* 1. Header with Title & Direct Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-black font-display text-slate-900 tracking-tight">
              Daily Activity & Cash Flow
            </h2>
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80">
              {activityItems.length} Transactions
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time timeline of your daily purchases, credit payments, and incoming cash deposits.
          </p>
        </div>

        {/* 1-Tap Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            id="daily-log-add-expense-btn"
            onClick={() => {
              setModalMode("expense");
              setShowManualAdd(true);
            }}
            className="flex-1 sm:flex-initial px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-2xl shadow-sm transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>

          <button
            type="button"
            id="daily-log-add-income-btn"
            onClick={() => {
              setModalMode("income");
              setShowManualAdd(true);
            }}
            className="flex-1 sm:flex-initial px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-2xl shadow-sm transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Add Income</span>
          </button>

          <button
            type="button"
            id="open-scanner-from-log-btn"
            onClick={onOpenOcrScanner}
            className="flex-1 sm:flex-initial px-3.5 py-2.5 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border border-indigo-200/80 text-xs font-bold rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
            title="Scan paper receipt or document"
          >
            <Receipt className="w-4 h-4 text-indigo-600" />
            <span>Scan Receipt</span>
          </button>
        </div>
      </div>

      {/* 2. Top Inflow vs. Outflow Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 py-5 border-b border-slate-100">
        {/* Money In */}
        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              Total Inflow (Income)
            </span>
            <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
              {filteredIncomes.length} Inflows
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-700 font-display">
            {isVaultUnlocked ? `+${formatCurrency(totalIncomeAmount, currency)}` : "••••••••"}
          </div>
        </div>

        {/* Money Out */}
        <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
              <ArrowDownRight className="w-3.5 h-3.5" />
              Total Outflow (Spent)
            </span>
            <span className="text-[10px] font-semibold text-rose-600 bg-rose-100 px-2 py-0.5 rounded-full">
              {filteredExpenses.length} Outflows
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-rose-700 font-display">
            {isVaultUnlocked ? `-${formatCurrency(totalExpenseAmount, currency)}` : "••••••••"}
          </div>
        </div>

        {/* Net Period Cash Flow */}
        <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-800">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              Net Cash Balance
            </span>
            <span className="text-[10px] font-semibold text-slate-400">
              Period Net
            </span>
          </div>
          <div className={`text-xl sm:text-2xl font-black font-display ${netDailyCashFlow >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isVaultUnlocked ? `${netDailyCashFlow >= 0 ? '+' : ''}${formatCurrency(netDailyCashFlow, currency)}` : "••••••••"}
          </div>
        </div>
      </div>

      {/* 3. Segmented Activity View Mode Selector & Filter Toolbar */}
      <div className="space-y-3.5 py-4 border-b border-slate-100">
        {/* Primary View Toggle Pills */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="inline-flex p-1 bg-slate-100 rounded-2xl text-xs font-bold">
            <button
              type="button"
              id="activity-view-all-btn"
              onClick={() => setViewMode("all")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === "all"
                  ? "bg-white text-slate-900 shadow-xs font-black"
                  : "text-slate-500 hover:text-slate-800 font-semibold"
              }`}
            >
              All Activity ({expenses.length + incomes.length})
            </button>
            <button
              type="button"
              id="activity-view-expenses-btn"
              onClick={() => setViewMode("expenses")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === "expenses"
                  ? "bg-white text-rose-700 shadow-xs font-black"
                  : "text-slate-500 hover:text-slate-800 font-semibold"
              }`}
            >
              Expenses Only ({expenses.length})
            </button>
            <button
              type="button"
              id="activity-view-incomes-btn"
              onClick={() => setViewMode("incomes")}
              className={`px-3.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                viewMode === "incomes"
                  ? "bg-white text-emerald-700 shadow-xs font-black"
                  : "text-slate-500 hover:text-slate-800 font-semibold"
              }`}
            >
              Incomes Only ({incomes.length})
            </button>
          </div>

          <div className="text-xs font-semibold text-slate-500">
            Showing <strong className="text-slate-800">{activityItems.length}</strong> items
          </div>
        </div>

        {/* Filter and Search Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by merchant, salary, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full py-1.5 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate("")}
                className="text-[11px] font-bold text-slate-400 hover:text-slate-600 underline shrink-0 cursor-pointer"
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
              className="w-full py-1.5 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
            >
              <option value="all">All Expense Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 4. Unified Daily Timeline */}
      <div className="space-y-6 pt-4">
        {sortedDates.length === 0 ? (
          <div className="text-center py-16 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <Receipt className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-bold text-sm text-slate-700">No Transactions Found</p>
            <p className="text-xs text-slate-400 mt-1">Try clearing filters or click "+ Add Expense" or "+ Add Income" above.</p>
          </div>
        ) : (
          sortedDates.map((dateStr, dateIndex) => {
            const dayItems = groupedByDate[dateStr];
            const daySpent = dayItems.filter(i => i.kind === "expense").reduce((acc, i) => acc + i.amount, 0);
            const dayEarned = dayItems.filter(i => i.kind === "income").reduce((acc, i) => acc + i.amount, 0);

            return (
              <div key={dateStr} className="space-y-2.5">
                {/* Date Header Pill with In/Out Totals */}
                <div className="flex flex-wrap items-center justify-between pb-1.5 border-b border-slate-100 gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-xs font-extrabold text-slate-800">{dateStr}</span>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-mono">
                    {dayEarned > 0 && (
                      <span className="font-bold text-emerald-600">
                        In: +{isVaultUnlocked ? formatCurrency(dayEarned, currency) : "••••"}
                      </span>
                    )}
                    {daySpent > 0 && (
                      <span className="font-bold text-slate-700">
                        Out: -{isVaultUnlocked ? formatCurrency(daySpent, currency) : "••••"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Day's Activity Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {dayItems.map((item) => {
                    const isIncome = item.kind === "income";

                    return (
                      <div
                        key={item.id}
                        id={`activity-item-${item.id}`}
                        className={`p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-3 bg-white ${
                          isIncome
                            ? "border-emerald-200/90 hover:border-emerald-400 hover:shadow-xs"
                            : "border-slate-200/90 hover:border-rose-300 hover:shadow-xs"
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          {/* Distinctive Icon Badge */}
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 font-bold ${
                              isIncome
                                ? "bg-emerald-100 text-emerald-700"
                                : item.txType === "cash_withdrawal"
                                ? "bg-amber-100 text-amber-700"
                                : item.txType === "credit_card_payment"
                                ? "bg-cyan-100 text-cyan-700"
                                : item.txType === "loan_payment"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {isIncome ? (
                              <TrendingUp className="w-4 h-4" />
                            ) : item.txType === "cash_withdrawal" ? (
                              <Banknote className="w-4 h-4" />
                            ) : item.txType === "credit_card_payment" ? (
                              <CreditCard className="w-4 h-4" />
                            ) : item.txType === "loan_payment" ? (
                              <Landmark className="w-4 h-4" />
                            ) : (
                              <Receipt className="w-4 h-4" />
                            )}
                          </div>

                          {/* Info Column */}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="font-extrabold text-xs text-slate-900 truncate">
                                {item.title}
                              </h4>
                              {isIncome ? (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  + Income
                                </span>
                              ) : (
                                getTransactionBadge(item.txType)
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-slate-500">
                              <span className="px-2 py-0.5 bg-slate-100 rounded-md font-semibold text-slate-700">
                                {item.category}
                              </span>
                              <span>•</span>
                              <span className="truncate">{item.paymentOrAccount}</span>
                              {item.loanName && (
                                <>
                                  <span>•</span>
                                  <span className="text-purple-600 font-medium truncate">{item.loanName}</span>
                                </>
                              )}
                            </div>

                            {item.notes && (
                              <p className="text-[10px] text-slate-400 mt-1 line-clamp-1 italic">
                                "{item.notes}"
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Amount & Actions */}
                        <div className="text-right shrink-0">
                          <span
                            className={`font-black text-sm sm:text-base font-display block ${
                              isIncome ? "text-emerald-600" : "text-slate-900"
                            }`}
                          >
                            {isVaultUnlocked
                              ? `${isIncome ? '+' : '-'}${formatCurrency(item.amount, currency)}`
                              : "••••"}
                          </span>

                          <div className="flex items-center justify-end gap-1 mt-2">
                            {item.receiptImage && item.rawExpense && (
                              <button
                                type="button"
                                onClick={() => setViewReceiptModal(item.rawExpense || null)}
                                className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                                title="View scanned receipt"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (isIncome && onDeleteIncome) {
                                  onDeleteIncome(item.id);
                                } else if (!isIncome) {
                                  onDeleteExpense(item.id);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                              title="Delete entry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* 5. View Scanned Receipt Modal */}
      {viewReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setViewReceiptModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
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

      {/* 6. Unified Quick Add Modal (Expense & Income) */}
      {showManualAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[92dvh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h3 className="text-base font-extrabold text-slate-900 font-display">
                {modalMode === "expense" ? "Record Expense" : "Record Income Stream"}
              </h3>
              <button
                type="button"
                onClick={() => setShowManualAdd(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Switcher Toggle: Expense vs. Income */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl mb-4 text-xs font-bold">
              <button
                type="button"
                onClick={() => setModalMode("expense")}
                className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  modalMode === "expense"
                    ? "bg-white text-rose-700 shadow-xs font-black"
                    : "text-slate-600 hover:text-slate-900 font-semibold"
                }`}
              >
                <span>- Expense (Money Out)</span>
              </button>
              <button
                type="button"
                onClick={() => setModalMode("income")}
                className={`py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  modalMode === "income"
                    ? "bg-white text-emerald-700 shadow-xs font-black"
                    : "text-slate-600 hover:text-slate-900 font-semibold"
                }`}
              >
                <span>+ Income (Money In)</span>
              </button>
            </div>

            {/* EXPENSE FORM */}
            {modalMode === "expense" && (
              <div className="space-y-3.5 text-xs">
                {/* Outflow Type Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl mb-3 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setActiveTransactionType("expense")}
                    className={`py-1.5 px-1 rounded-lg transition-all text-center cursor-pointer ${
                      activeTransactionType === "expense"
                        ? "bg-white text-emerald-700 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Purchase
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTransactionType("cash_withdrawal")}
                    className={`py-1.5 px-1 rounded-lg transition-all text-center cursor-pointer ${
                      activeTransactionType === "cash_withdrawal"
                        ? "bg-white text-amber-700 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    ATM Cash
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTransactionType("credit_card_payment")}
                    className={`py-1.5 px-1 rounded-lg transition-all text-center cursor-pointer ${
                      activeTransactionType === "credit_card_payment"
                        ? "bg-white text-cyan-700 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Card Bill
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTransactionType("loan_payment")}
                    className={`py-1.5 px-1 rounded-lg transition-all text-center cursor-pointer ${
                      activeTransactionType === "loan_payment"
                        ? "bg-white text-purple-700 shadow-xs font-bold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Loan / EMI
                  </button>
                </div>

                {/* Merchant / Description */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {activeTransactionType === "expense" && "Merchant / Store Name *"}
                    {activeTransactionType === "cash_withdrawal" && "ATM / Location Description *"}
                    {activeTransactionType === "credit_card_payment" && "Payment Reference *"}
                    {activeTransactionType === "loan_payment" && "Loan Account / Lender Name *"}
                  </label>
                  <input
                    type="text"
                    placeholder={
                      activeTransactionType === "expense"
                        ? "e.g. Supermarket, Amazon, Fuel, Dining"
                        : activeTransactionType === "cash_withdrawal"
                        ? "e.g. Bank ATM, Branch Cash Counter"
                        : activeTransactionType === "credit_card_payment"
                        ? "e.g. Monthly Credit Card Bill Settlement"
                        : "e.g. Home Loan EMI, Car Loan"
                    }
                    value={
                      activeTransactionType === "loan_payment"
                        ? manualLoanName
                        : manualMerchant
                    }
                    onChange={(e) => {
                      if (activeTransactionType === "loan_payment") {
                        setManualLoanName(e.target.value);
                      } else {
                        setManualMerchant(e.target.value);
                      }
                    }}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  />
                </div>

                {/* Amount and Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Amount ({currency}) *</label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      placeholder="0.00"
                      value={manualAmount || ""}
                      onChange={(e) => setManualAmount(Number(e.target.value))}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-extrabold text-slate-900"
                      required
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Date</label>
                    <input
                      type="date"
                      value={manualDate}
                      onChange={(e) => setManualDate(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* Category & Payment Method for Standard Purchase */}
                {activeTransactionType === "expense" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Category</label>
                      <select
                        value={manualCategory}
                        onChange={(e) => setManualCategory(e.target.value as BudgetCategory)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        {categories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Payment Method</label>
                      <select
                        value={manualMethod}
                        onChange={(e) => setManualMethod(e.target.value as any)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                      >
                        <option value="UPI / Digital Wallet">UPI / Digital Wallet</option>
                        <option value="Debit Card">Debit Card</option>
                        <option value="Credit Card">Credit Card</option>
                        <option value="Cash">Cash</option>
                        <option value="Net Banking">Net Banking</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Bank Account Selector for Debit / Card Bill / ATM */}
                {(activeTransactionType !== "expense" ||
                  manualMethod === "Debit Card" ||
                  manualMethod === "Net Banking" ||
                  manualMethod === "UPI / Digital Wallet") && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Debit from Bank Account
                    </label>
                    {bankAccounts.length > 0 ? (
                      <select
                        value={selectedAccountId}
                        onChange={(e) => setSelectedAccountId(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                      >
                        {bankAccounts.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.institution || b.name} ({formatCurrency(b.balance, currency)})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-xl border border-amber-200">
                        No bank accounts registered. Link a bank account in Cards & Accounts to track balance deductions.
                      </p>
                    )}
                  </div>
                )}

                {/* Target Credit Card for Credit Card Bill */}
                {activeTransactionType === "credit_card_payment" && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Target Credit Card Settle
                    </label>
                    {cards.filter(c => c.cardType === 'Credit' || c.type === 'credit').length > 0 ? (
                      <select
                        value={selectedTargetCardId}
                        onChange={(e) => setSelectedTargetCardId(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                      >
                        {cards.filter(c => c.cardType === 'Credit' || c.type === 'credit').map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} {c.cardMask} (Due: {formatCurrency(c.currentBalance, currency)})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-xl border border-amber-200">
                        No credit cards registered.
                      </p>
                    )}
                  </div>
                )}

                {/* Submit Action */}
                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowManualAdd(false)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateManualExpense}
                    disabled={manualAmount <= 0}
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-xs font-bold shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    Confirm & Record Expense
                  </button>
                </div>
              </div>
            )}

            {/* INCOME FORM */}
            {modalMode === "income" && (
              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Income Source / Payer *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Monthly Salary, Freelance Client, Dividend, Cash Sale"
                    value={manualIncomeSource}
                    onChange={(e) => setManualIncomeSource(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Inflow Amount ({currency}) *
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="1"
                      placeholder="0.00"
                      value={manualIncomeAmount || ""}
                      onChange={(e) => setManualIncomeAmount(Number(e.target.value))}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-extrabold text-emerald-700"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Received Date
                    </label>
                    <input
                      type="date"
                      value={manualIncomeDate}
                      onChange={(e) => setManualIncomeDate(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Category
                    </label>
                    <select
                      value={manualIncomeCategory}
                      onChange={(e) => setManualIncomeCategory(e.target.value as IncomeCategory)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                    >
                      <option value="Salary">Corporate Salary</option>
                      <option value="Freelance">Freelance / Gig</option>
                      <option value="Business">Business Revenue</option>
                      <option value="Investments">Investment / Dividend</option>
                      <option value="Rental">Rental Income</option>
                      <option value="Side Hustle">Side Venture</option>
                      <option value="Gifts">Gift / Transfer</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Deposit to Bank Account
                    </label>
                    {bankAccounts.length > 0 ? (
                      <select
                        value={manualIncomeAccountId}
                        onChange={(e) => setManualIncomeAccountId(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
                      >
                        <option value="">Cash / Hand Inflow (No Bank)</option>
                        {bankAccounts.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.institution || b.name} ({formatCurrency(b.balance, currency)})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <select
                        value=""
                        disabled
                        className="w-full p-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500"
                      >
                        <option value="">Cash / Direct (No accounts linked)</option>
                      </select>
                    )}
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Notes (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. September paycheck, bonus, project milestone 1"
                    value={manualIncomeNotes}
                    onChange={(e) => setManualIncomeNotes(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                {/* Submit Action */}
                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowManualAdd(false)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateManualIncome}
                    disabled={manualIncomeAmount <= 0 || !manualIncomeSource.trim()}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    Confirm & Record Income
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

