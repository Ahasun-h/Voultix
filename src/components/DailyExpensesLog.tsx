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
  Landmark,
  ArrowDownCircle,
  X,
  Banknote,
  DollarSign,
  Layers,
  ArrowUpRight,
  ShieldAlert
} from "lucide-react";
import { ExpenseRecord, BudgetCategory, BankAccount, PaymentCard, TransactionType } from "../types";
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
  bankAccounts?: BankAccount[];
  cards?: PaymentCard[];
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
  bankAccounts = [],
  cards = [],
  userTier = "free",
}) => {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewReceiptModal, setViewReceiptModal] = useState<ExpenseRecord | null>(null);

  // Manual Add Modal
  const [showManualAdd, setShowManualAdd] = useState(false);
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

  // Filtering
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

  // Calculate Breakdown KPIs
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
            Standard Expense
          </span>
        );
    }
  };

  return (
    <div id="daily-expenses-section" className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 mb-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold font-display text-slate-900 tracking-tight">
              Expenses & Outflows Hub
            </h2>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-teal-50 text-teal-700 border border-teal-100">
              {expenses.length} Total Records
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track daily purchases, ATM cash withdrawals, credit card dues settlements, and loan/EMI payments.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            id="open-scanner-from-log-btn"
            onClick={onOpenOcrScanner}
            className="flex-1 sm:flex-initial px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Receipt className="w-4 h-4" />
            <span>Scan Receipt</span>
          </button>
          <button
            onClick={() => setShowManualAdd(true)}
            className="flex-1 sm:flex-initial px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Record Outflow</span>
          </button>
        </div>
      </div>

      {/* KPI Outflow Breakdown Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 py-5 border-b border-slate-100">
        <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase">Purchases</span>
            <Receipt className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-base sm:text-lg font-bold text-slate-900 font-display">
            {isVaultUnlocked ? formatCurrency(kpis.regularExpenses, currency) : "••••"}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-amber-700 uppercase">Cash Withdrawn</span>
            <Banknote className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-base sm:text-lg font-bold text-amber-950 font-display">
            {isVaultUnlocked ? formatCurrency(kpis.cashWithdrawals, currency) : "••••"}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-cyan-50/50 border border-cyan-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-cyan-700 uppercase">Card Bill Paid</span>
            <CreditCard className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-base sm:text-lg font-bold text-cyan-950 font-display">
            {isVaultUnlocked ? formatCurrency(kpis.creditCardPayments, currency) : "••••"}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-purple-50/50 border border-purple-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-purple-700 uppercase">Loans / EMI</span>
            <Landmark className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-base sm:text-lg font-bold text-purple-950 font-display">
            {isVaultUnlocked ? formatCurrency(kpis.loanPayments, currency) : "••••"}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 py-4 border-b border-slate-100 items-center">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search merchant, loan or cash..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* Type Filter */}
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full py-1.5 px-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 font-medium"
          >
            <option value="all">All Outflows</option>
            <option value="expense">Direct Purchases</option>
            <option value="cash_withdrawal">Cash Withdrawals</option>
            <option value="credit_card_payment">Card Bill Payments</option>
            <option value="loan_payment">Loan & EMI Payments</option>
          </select>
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
              className="text-[10px] font-bold text-slate-400 hover:text-slate-600 underline shrink-0"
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
          Showing {filteredExpenses.length} transactions {selectedDate ? `for ${selectedDate}` : "this period"}
        </span>
        <span className="font-bold text-slate-900 text-sm">
          Total Outflow: {isVaultUnlocked ? formatCurrency(kpis.total, currency) : "••••"}
        </span>
      </div>

      {/* Expenses Timeline */}
      <div className="space-y-6">
        {sortedDates.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Receipt className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-sm text-slate-600">No Transactions Found</p>
            <p className="text-xs text-slate-400 mt-1">Try clearing your filters or record a new expense.</p>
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
                          {exp.transactionType === "cash_withdrawal" ? (
                            <Banknote className="w-4 h-4 text-amber-600" />
                          ) : exp.transactionType === "credit_card_payment" ? (
                            <CreditCard className="w-4 h-4 text-cyan-600" />
                          ) : exp.transactionType === "loan_payment" ? (
                            <Landmark className="w-4 h-4 text-purple-600" />
                          ) : (
                            <Receipt className="w-4 h-4 text-emerald-600" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="font-bold text-xs text-slate-900">{exp.merchantName}</h4>
                            {getTransactionBadge(exp.transactionType)}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-slate-500">
                            <span className="px-2 py-0.5 bg-slate-100 rounded-md font-semibold text-slate-700">
                              {exp.category}
                            </span>
                            <span>•</span>
                            <span>{exp.paymentMethod}</span>
                            {exp.loanName && (
                              <>
                                <span>•</span>
                                <span className="text-purple-600 font-medium">{exp.loanName}</span>
                              </>
                            )}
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
                            title="Delete transaction"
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

      {/* Record Outflow / Manual Add Modal */}
      {showManualAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white rounded-2xl p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[92dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-bold text-slate-900 font-display">Record Financial Outflow</h3>
              <button
                onClick={() => setShowManualAdd(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Outflow Type Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-slate-100 rounded-xl mb-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTransactionType("expense")}
                className={`py-2 px-2 rounded-lg transition-all text-center ${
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
                className={`py-2 px-2 rounded-lg transition-all text-center ${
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
                className={`py-2 px-2 rounded-lg transition-all text-center ${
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
                className={`py-2 px-2 rounded-lg transition-all text-center ${
                  activeTransactionType === "loan_payment"
                    ? "bg-white text-purple-700 shadow-xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Loan / EMI
              </button>
            </div>

            {/* Form Fields */}
            <div className="space-y-3.5 text-xs">
              {/* Contextual Description / Merchant Field */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  {activeTransactionType === "expense" && "Merchant / Store Name"}
                  {activeTransactionType === "cash_withdrawal" && "ATM / Location Description"}
                  {activeTransactionType === "credit_card_payment" && "Payment Reference"}
                  {activeTransactionType === "loan_payment" && "Loan Account / Lender Name"}
                </label>
                <input
                  type="text"
                  placeholder={
                    activeTransactionType === "expense"
                      ? "e.g. Whole Foods, Amazon, Shell Gas"
                      : activeTransactionType === "cash_withdrawal"
                      ? "e.g. Chase ATM, Branch Cash Counter"
                      : activeTransactionType === "credit_card_payment"
                      ? "e.g. Monthly Credit Card Statement Settlement"
                      : "e.g. HDFC Home Loan EMI, Car Loan"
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
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              {/* Amount and Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Amount ({currency}) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={manualAmount || ""}
                    onChange={(e) => setManualAmount(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-bold text-slate-900"
                    required
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Date</label>
                  <input
                    type="date"
                    value={manualDate}
                    onChange={(e) => setManualDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Transaction Type Dependent Selectors */}
              {activeTransactionType === "expense" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Category</label>
                    <select
                      value={manualCategory}
                      onChange={(e) => setManualCategory(e.target.value as BudgetCategory)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Payment Method</label>
                    <select
                      value={manualMethod}
                      onChange={(e) => setManualMethod(e.target.value as any)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    >
                      <option value="UPI / Digital Wallet">UPI / Digital Wallet</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Debit Card">Debit Card</option>
                      <option value="Cash">Cash</option>
                      <option value="Net Banking">Net Banking</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Source Bank Account for Cash, Card Payment, or Loan Payment */}
              {(activeTransactionType === "cash_withdrawal" ||
                activeTransactionType === "credit_card_payment" ||
                activeTransactionType === "loan_payment") && (
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Debit from Bank Account
                  </label>
                  {bankAccounts.length > 0 ? (
                    <select
                      value={selectedAccountId}
                      onChange={(e) => setSelectedAccountId(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                    >
                      {bankAccounts.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.institution || b.name} - {b.accountNumberMask} (Available: {formatCurrency(b.balance, currency)})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-[11px] text-amber-600 bg-amber-50 p-2 rounded-lg border border-amber-200">
                      No bank accounts registered. Balance deductions won't link to a specific account until one is added.
                    </p>
                  )}
                </div>
              )}

              {/* Target Credit Card for Credit Card Bill Payment */}
              {activeTransactionType === "credit_card_payment" && (
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Apply Payment to Credit Card
                  </label>
                  {cards.filter(c => c.cardType === 'Credit' || c.type === 'credit').length > 0 ? (
                    <select
                      value={selectedTargetCardId}
                      onChange={(e) => setSelectedTargetCardId(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium"
                    >
                      {cards.filter(c => c.cardType === 'Credit' || c.type === 'credit').map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} {c.cardMask} (Current Due: {formatCurrency(c.currentBalance, currency)})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-[11px] text-amber-600 bg-amber-50 p-2 rounded-lg border border-amber-200">
                      No credit cards registered. Add a credit card in Cards & Accounts to track debt settlement.
                    </p>
                  )}
                </div>
              )}

              {/* Dynamic Guidance Banner */}
              <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl text-[11px] text-emerald-800 flex items-start gap-2">
                <ArrowUpRight className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  {activeTransactionType === "expense" && "Logging this expense automatically updates your live category budget."}
                  {activeTransactionType === "cash_withdrawal" && "Withdrawal will be deducted from your selected bank account liquidity."}
                  {activeTransactionType === "credit_card_payment" && "Payment reduces both your bank balance and outstanding credit card debt balance."}
                  {activeTransactionType === "loan_payment" && "Loan payment will deduct from your bank liquidity and be archived under financial obligations."}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowManualAdd(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateManual}
                disabled={manualAmount <= 0}
                className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-xs transition-colors"
              >
                Confirm & Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

