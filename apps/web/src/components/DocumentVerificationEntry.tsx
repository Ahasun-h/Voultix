import React, { useEffect, useMemo, useState } from "react";
import {
  Store,
  Calendar,
  Tag,
  Landmark,
  CreditCard,
  TrendingUp,
  TrendingDown,
  X,
  Check,
  AlertTriangle,
  FolderOpen,
  ArrowRightLeft,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  BankAccount,
  BudgetCategory,
  BudgetItem,
  ExpenseRecord,
  IncomeCategory,
  IncomeRecord,
  PaymentCard,
} from "../types";
import { DEFAULT_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from "../data/initialData";
import { formatCurrency, recommendBestCategoryToTakeFrom } from "../utils/finance";

/**
 * Shared form state for the "Document Verification & Entry" section.
 * Used by the OCR Scanner workspace and the Record Expense/Income modals
 * (Overview hub + Daily Expenses log).
 */
export interface VerificationFormState {
  transactionType: "expense" | "income";
  merchantOrSource: string;
  date: string; // YYYY-MM-DD
  totalAmount: number;
  taxAmount: number;
  category: string; // BudgetCategory for expenses, IncomeCategory for income, or "Undecided"
  paymentMethod: string; // income disbursement method
  paymentAccountId: string; // expense payment source ("" = Cash)
  depositAccountId: string; // income deposit target (account or card id)
  extractedItems: { name: string; quantity: number; price: number }[];
  notes: string;
  confidence: number;
  isDecided: boolean;
  unresolvedFields: string[];
  decisionReason: string;
}

export const createEmptyVerificationForm = (
  initialType: "expense" | "income" = "expense"
): VerificationFormState => ({
  transactionType: initialType,
  merchantOrSource: "",
  date: new Date().toISOString().split("T")[0],
  totalAmount: 0,
  taxAmount: 0,
  category: initialType === "income" ? "Salary" : "Groceries",
  paymentMethod: "UPI / Digital Wallet",
  paymentAccountId: "",
  depositAccountId: "",
  extractedItems: [],
  notes: "",
  confidence: 0.92,
  isDecided: true,
  unresolvedFields: [],
  decisionReason: "",
});

export interface VerificationDerived {
  selectedPaymentAccount: BankAccount | null;
  expensePaymentMethod: "UPI / Digital Wallet" | "Net Banking" | "Cash";
  insufficientFunds: boolean;
  depositTargetAccount: BankAccount | null;
  depositTargetCard: PaymentCard | null;
  resolvedIncomeCategory: IncomeCategory;
}

export function deriveVerificationDerived(
  form: VerificationFormState,
  bankAccounts: BankAccount[] = [],
  cards: PaymentCard[] = [],
  incomeCategories: IncomeCategory[] = DEFAULT_INCOME_CATEGORIES
): VerificationDerived {
  const selectedPaymentAccount = bankAccounts.find((a) => a.id === form.paymentAccountId) || null;
  const expensePaymentMethod = selectedPaymentAccount
    ? selectedPaymentAccount.type === "Digital Wallet"
      ? "UPI / Digital Wallet"
      : "Net Banking"
    : "Cash";
  const insufficientFunds =
    form.transactionType === "expense" &&
    !!selectedPaymentAccount &&
    form.totalAmount > selectedPaymentAccount.balance;
  const depositTargetAccount = bankAccounts.find((a) => a.id === form.depositAccountId) || null;
  const depositTargetCard = cards.find((c) => c.id === form.depositAccountId) || null;
  const resolvedIncomeCategory = (
    incomeCategories.includes(form.category as IncomeCategory) ? form.category : incomeCategories[0] || "Other"
  ) as IncomeCategory;

  return {
    selectedPaymentAccount,
    expensePaymentMethod,
    insufficientFunds,
    depositTargetAccount,
    depositTargetCard,
    resolvedIncomeCategory,
  };
}

/**
 * Owns the verification form state + derived values. Accounts/cards are used to
 * keep the payment & deposit targets valid as they are added/removed.
 */
export function useVerificationForm(options?: {
  categories?: BudgetCategory[];
  incomeCategories?: IncomeCategory[];
  bankAccounts?: BankAccount[];
  cards?: PaymentCard[];
  initialType?: "expense" | "income";
}) {
  const {
    categories = DEFAULT_CATEGORIES,
    incomeCategories = DEFAULT_INCOME_CATEGORIES,
    bankAccounts = [],
    cards = [],
    initialType = "expense",
  } = options || {};

  const [form, setForm] = useState<VerificationFormState>(() => {
    const base = createEmptyVerificationForm(initialType);
    if (bankAccounts.length > 0) {
      base.paymentAccountId = bankAccounts[0].id;
      base.depositAccountId = bankAccounts[0].id;
    }
    return base;
  });

  const patchForm = React.useCallback((patch: Partial<VerificationFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetForm = React.useCallback(
    (overrides?: Partial<VerificationFormState>) => {
      const base = createEmptyVerificationForm(initialType);
      if (bankAccounts.length > 0) {
        base.paymentAccountId = bankAccounts[0].id;
        base.depositAccountId = bankAccounts[0].id;
      }
      setForm({ ...base, ...overrides });
    },
    [initialType, bankAccounts]
  );

  // Keep payment account valid; default to first bank account when accounts exist
  useEffect(() => {
    if (bankAccounts.length > 0) {
      if (!form.paymentAccountId || !bankAccounts.some((a) => a.id === form.paymentAccountId)) {
        setForm((prev) => ({ ...prev, paymentAccountId: bankAccounts[0].id }));
      }
    }
  }, [form.paymentAccountId, bankAccounts]);

  // Keep the income deposit target valid; default to first account, else first card
  useEffect(() => {
    if (
      form.depositAccountId &&
      (bankAccounts.some((a) => a.id === form.depositAccountId) ||
        cards.some((c) => c.id === form.depositAccountId))
    ) {
      return;
    }
    const fallback = bankAccounts[0]?.id || cards[0]?.id || "";
    setForm((prev) =>
      prev.depositAccountId === fallback ? prev : { ...prev, depositAccountId: fallback }
    );
  }, [form.depositAccountId, bankAccounts, cards]);

  const derived = useMemo(
    () => deriveVerificationDerived(form, bankAccounts, cards, incomeCategories),
    [form, bankAccounts, cards, incomeCategories]
  );

  return { form, patchForm, resetForm, derived };
}

export function validateVerificationForm(
  form: VerificationFormState,
  derived: VerificationDerived,
  currency: string
): string | null {
  if (!form.merchantOrSource.trim()) {
    return "Please enter a merchant or payer name.";
  }
  if (form.totalAmount <= 0) {
    return "Please specify a valid total amount greater than 0.";
  }
  if (form.transactionType === "expense" && (form.category === "Undecided" || !form.category)) {
    return "Please assign a valid category for this transaction.";
  }
  if (derived.insufficientFunds && derived.selectedPaymentAccount) {
    return `Insufficient balance in ${derived.selectedPaymentAccount.name}: ${formatCurrency(
      derived.selectedPaymentAccount.balance,
      currency
    )} available, ${formatCurrency(
      form.totalAmount - derived.selectedPaymentAccount.balance,
      currency
    )} short.`;
  }
  return null;
}

export function buildExpensePayload(
  form: VerificationFormState,
  derived: VerificationDerived
): Omit<ExpenseRecord, "id"> {
  return {
    merchantName: form.merchantOrSource,
    date: form.date,
    amount: form.totalAmount,
    taxAmount: form.taxAmount,
    category: form.category as BudgetCategory,
    paymentMethod: derived.expensePaymentMethod as ExpenseRecord["paymentMethod"],
    accountId: derived.selectedPaymentAccount?.id,
    items: form.extractedItems,
    notes: form.notes || `Receipt from ${form.merchantOrSource}`,
  };
}

export function buildIncomePayload(
  form: VerificationFormState,
  derived: VerificationDerived
): Omit<IncomeRecord, "id"> {
  return {
    sourceName: form.merchantOrSource,
    amount: form.totalAmount,
    date: form.date,
    frequency: "One-Time",
    category: derived.resolvedIncomeCategory,
    isRecurring: false,
    destinationAccountId: form.depositAccountId || undefined,
    notes: form.notes || undefined,
    receivedDate: form.date,
  };
}

interface DocumentVerificationEntryProps {
  currency: string;
  categories?: BudgetCategory[];
  incomeCategories?: IncomeCategory[];
  bankAccounts?: BankAccount[];
  cards?: PaymentCard[];
  form: VerificationFormState;
  onChange: (patch: Partial<VerificationFormState>) => void;
  onConfirm: () => void;
  onSaveDraft?: () => void;
  onCancel?: () => void;
  confirmLabelExpense?: string;
  confirmLabelIncome?: string;
  headerTitle?: string;
  showStatusBadge?: boolean;
  headerExtra?: React.ReactNode;
  errorText?: string | null;
  notesPlaceholder?: string;
  budgetItems?: BudgetItem[];
  onTransferCategoryFunds?: (
    sourceCategory: BudgetCategory,
    destCategory: BudgetCategory,
    amount: number
  ) => void;
}

export const DocumentVerificationEntry: React.FC<DocumentVerificationEntryProps> = ({
  currency,
  categories = DEFAULT_CATEGORIES,
  incomeCategories = DEFAULT_INCOME_CATEGORIES,
  bankAccounts = [],
  cards = [],
  form,
  onChange,
  onConfirm,
  onSaveDraft,
  onCancel,
  confirmLabelExpense = "Confirm & Log Expense",
  confirmLabelIncome = "Confirm & Log Income",
  headerTitle = "Document Verification & Entry",
  showStatusBadge = false,
  headerExtra,
  errorText,
  notesPlaceholder = "Optional note for this record",
  budgetItems = [],
  onTransferCategoryFunds,
}) => {
  const {
    transactionType,
    merchantOrSource,
    date,
    totalAmount,
    taxAmount,
    category,
    paymentMethod,
    paymentAccountId,
    depositAccountId,
    extractedItems,
    notes,
    isDecided,
    unresolvedFields,
  } = form;

  const derived = useMemo(
    () => deriveVerificationDerived(form, bankAccounts, cards, incomeCategories),
    [form, bankAccounts, cards, incomeCategories]
  );
  const { selectedPaymentAccount, insufficientFunds, depositTargetAccount, depositTargetCard, resolvedIncomeCategory } =
    derived;

  // Budget tracking & category rebalance state
  const [rebalanceSource, setRebalanceSource] = useState<BudgetCategory | "">("");
  const [rebalanceAmount, setRebalanceAmount] = useState<number>(0);
  const [rebalanceFeedback, setRebalanceFeedback] = useState<string | null>(null);
  const [isRebalanceExpanded, setIsRebalanceExpanded] = useState<boolean>(true);

  // Current category budget tracking
  const currentBudgetItem = useMemo(() => {
    if (transactionType !== "expense" || !budgetItems || budgetItems.length === 0) return null;
    return budgetItems.find((b) => b.category === category) || null;
  }, [transactionType, budgetItems, category]);

  const budgetLimit = currentBudgetItem?.estimated || 0;
  const spentSoFar = currentBudgetItem?.actual || 0;
  const remainingBudget = Math.max(0, budgetLimit - spentSoFar);
  const projectedSpent = spentSoFar + totalAmount;
  const isOverBudget =
    transactionType === "expense" &&
    totalAmount > 0 &&
    currentBudgetItem !== null &&
    projectedSpent > budgetLimit;
  const deficitAmount = isOverBudget ? projectedSpent - budgetLimit : 0;

  // Other categories with available surplus (> 0)
  const surplusCategories = useMemo(() => {
    if (!budgetItems) return [];
    return budgetItems
      .filter((b) => b.category !== category && b.estimated > b.actual)
      .map((b) => ({
        category: b.category,
        surplus: b.estimated - b.actual,
        estimated: b.estimated,
        actual: b.actual,
      }))
      .sort((a, b) => b.surplus - a.surplus);
  }, [budgetItems, category]);

  // AI recommendation for best category to reallocate from
  const aiRecommendation = useMemo(() => {
    if (!isOverBudget || !budgetItems || budgetItems.length === 0) return null;
    return recommendBestCategoryToTakeFrom(
      budgetItems,
      deficitAmount,
      category as BudgetCategory
    );
  }, [isOverBudget, budgetItems, deficitAmount, category]);

  // Auto-sync rebalance form when deficit or category changes
  useEffect(() => {
    if (isOverBudget && deficitAmount > 0) {
      const best = aiRecommendation?.bestCategory || surplusCategories[0]?.category || "";
      setRebalanceSource(best);
      setRebalanceAmount(deficitAmount);
    }
  }, [isOverBudget, deficitAmount, aiRecommendation?.bestCategory, surplusCategories]);

  const handleExecuteRebalance = (source: BudgetCategory, amount: number) => {
    if (!onTransferCategoryFunds) return;
    if (!source || source === category) return;
    if (amount <= 0) return;

    onTransferCategoryFunds(source, category as BudgetCategory, amount);
    setRebalanceFeedback(
      `Transferred ${formatCurrency(amount, currency)} from ${source} to ${category}! Budget increased.`
    );
    setTimeout(() => {
      setRebalanceFeedback(null);
    }, 4500);
  };

  // Keep the expense category valid when the (dynamic) category list changes
  useEffect(() => {
    if (
      transactionType === "expense" &&
      categories.length > 0 &&
      !categories.includes(category as BudgetCategory)
    ) {
      onChange({ category: categories[0] });
    }
    // Only react to the list itself changing, not to user edits of `category`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories]);

  // Type toggle with category defaulting (mirrors the OCR workspace behaviour)
  const handleSwitchType = (newType: "expense" | "income") => {
    if (newType === transactionType) return;
    const patch: Partial<VerificationFormState> = { transactionType: newType };
    if (newType === "expense") {
      if (!categories.includes(category as BudgetCategory)) {
        patch.category = categories[0] || "Groceries";
      }
    } else {
      if (!incomeCategories.includes(category as IncomeCategory)) {
        patch.category = incomeCategories[0] || "Salary";
      }
    }
    onChange({
      ...patch,
      unresolvedFields: unresolvedFields.filter((f) => f !== "transactionType"),
    });
  };

  const confirmDisabled =
    totalAmount <= 0 ||
    !merchantOrSource ||
    (transactionType === "expense" && category === "Undecided") ||
    insufficientFunds;

  return (
    <div className="space-y-4">
      {/* Header Status Bar */}
      {headerTitle && (
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm text-slate-900">{headerTitle}</span>
            {showStatusBadge && (
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  isDecided ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                }`}
              >
                {isDecided ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <AlertTriangle className="w-3 h-3" />
                )}
                {isDecided ? "AI Decided" : "Draft (Needs Input)"}
              </span>
            )}
          </div>
          {headerExtra}
        </div>
      )}

      {/* Inline validation error */}
      {errorText && (
        <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2 animate-fadeIn">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
          <span className="font-semibold">{errorText}</span>
        </div>
      )}

      {/* Transaction Type Segmented Toggle (Expense vs Income) */}
      <div className="bg-slate-100/90 p-1 rounded-2xl flex items-center border border-slate-200">
        <button
          type="button"
          id="tx-type-expense-btn"
          onClick={() => handleSwitchType("expense")}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            transactionType === "expense"
              ? "bg-white text-rose-700 shadow-xs border border-rose-100"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <TrendingDown
            className={`w-3.5 h-3.5 ${transactionType === "expense" ? "text-rose-600" : "text-slate-400"}`}
          />
          <span>Expense (Money Out)</span>
        </button>

        <button
          type="button"
          id="tx-type-income-btn"
          onClick={() => handleSwitchType("income")}
          className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
            transactionType === "income"
              ? "bg-white text-emerald-700 shadow-xs border border-emerald-100"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <TrendingUp
            className={`w-3.5 h-3.5 ${transactionType === "income" ? "text-emerald-600" : "text-slate-400"}`}
          />
          <span>Income (Money In)</span>
        </button>
      </div>

      {/* Form Fields Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Merchant / Payer Name */}
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            {transactionType === "expense" ? "Merchant / Store / Vendor" : "Employer / Client / Payer"}
          </label>
          <div className="relative">
            <Store className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              id="ocr-merchant-name-input"
              value={merchantOrSource}
              placeholder={transactionType === "expense" ? "e.g. Nature's Basket" : "e.g. Acme Corp / TechClient"}
              onChange={(e) => onChange({ merchantOrSource: e.target.value })}
              className="w-full pl-9 pr-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Transaction Date
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="date"
              id="ocr-transaction-date-input"
              value={date}
              onChange={(e) => onChange({ date: e.target.value })}
              className="w-full pl-9 pr-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Total Amount */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Amount ({currency}) *
            </label>
            {totalAmount <= 0 && unresolvedFields.includes("totalAmount") && (
              <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                Required
              </span>
            )}
          </div>
          <div
            className={`flex rounded-xl bg-slate-50 border focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white overflow-hidden transition-all ${
              totalAmount <= 0 && unresolvedFields.includes("totalAmount")
                ? "border-amber-400 ring-1 ring-amber-300"
                : "border-slate-200"
            }`}
          >
            <span className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100/90 border-r border-slate-200 flex items-center justify-center shrink-0 font-mono">
              {currency}
            </span>
            <input
              type="number"
              step="0.01"
              id="ocr-total-amount-input"
              value={totalAmount || ""}
              placeholder="0.00"
              onChange={(e) =>
                onChange({
                  totalAmount: Number(e.target.value) || 0,
                  unresolvedFields: unresolvedFields.filter((f) => f !== "totalAmount"),
                })
              }
              className="w-full px-3 py-2 text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
            />
          </div>
        </div>

        {/* Category — only for expenses; income is logged without a category picker */}
        {transactionType === "expense" && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Expense Budget Category *
              </label>
              {(category === "Undecided" || unresolvedFields.includes("category")) && (
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                  <AlertTriangle className="w-2.5 h-2.5" /> Please Decide
                </span>
              )}
            </div>
            <div className="relative">
              <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <select
                id="ocr-category-select"
                value={category}
                onChange={(e) =>
                  onChange({
                    category: e.target.value,
                    unresolvedFields: unresolvedFields.filter((f) => f !== "category"),
                  })
                }
                className={`w-full pl-9 pr-3 py-2 text-xs font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all ${
                  category === "Undecided" || unresolvedFields.includes("category")
                    ? "bg-amber-50/70 border-2 border-amber-400 text-amber-900"
                    : "bg-slate-50 border border-slate-200 text-slate-900"
                }`}
              >
                {category === "Undecided" && (
                  <option value="Undecided">⚠️ Undecided (Select Category)</option>
                )}
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            {currentBudgetItem && (
              <div className="mt-1.5 flex items-center justify-between text-[11px] px-2.5 py-1 rounded-lg bg-slate-100/90 border border-slate-200">
                <span className="text-slate-600 font-medium">
                  Budget: <strong className="text-slate-800">{formatCurrency(budgetLimit, currency)}</strong>
                  <span className="text-slate-400 mx-1">·</span>
                  Spent: <strong className="text-slate-700">{formatCurrency(spentSoFar, currency)}</strong>
                </span>
                <span
                  className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                    isOverBudget
                      ? "bg-rose-100 text-rose-700"
                      : remainingBudget < budgetLimit * 0.2
                      ? "bg-amber-100 text-amber-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {isOverBudget
                    ? `⚠️ Exceeds by ${formatCurrency(deficitAmount, currency)}`
                    : `${formatCurrency(remainingBudget, currency)} left`}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Tax / Deductions (expense) or Deposit Into Account (income) */}
        {transactionType === "expense" ? (
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Tax / GST / VAT ({currency})
            </label>
            <div className="flex rounded-xl bg-slate-50 border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white overflow-hidden">
              <span className="px-3 py-2 text-xs font-bold text-slate-600 bg-slate-100/90 border-r border-slate-200 flex items-center justify-center shrink-0 font-mono">
                {currency}
              </span>
              <input
                type="number"
                step="0.01"
                value={taxAmount || ""}
                placeholder="0.00"
                onChange={(e) => onChange({ taxAmount: Number(e.target.value) || 0 })}
                className="w-full px-3 py-2 text-xs font-medium text-slate-800 bg-transparent focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Deposit Into Account
            </label>
            <div className="relative">
              <Landmark className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <select
                value={depositAccountId}
                onChange={(e) => onChange({ depositAccountId: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              >
                {bankAccounts.length > 0 && (
                  <optgroup label="Accounts & Wallets">
                    {bankAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({acc.bankName || acc.institution}) — Bal:{" "}
                        {formatCurrency(acc.balance, currency)}
                      </option>
                    ))}
                  </optgroup>
                )}
                {cards.length > 0 && (
                  <optgroup label="Cards">
                    {cards.map((card) => (
                      <option key={card.id} value={card.id}>
                        {card.name} ({card.cardType} · {card.network}) —{" "}
                        {card.cardType === "Credit"
                          ? `Dues: ${formatCurrency(card.currentBalance, currency)}`
                          : `Bal: ${formatCurrency(card.currentBalance, currency)}`}
                      </option>
                    ))}
                  </optgroup>
                )}
                {bankAccounts.length === 0 && cards.length === 0 && (
                  <option value="">Default Checking Account</option>
                )}
              </select>
            </div>
            {depositTargetCard ? (
              depositTargetCard.cardType === "Credit" ? (
                <p className="text-[10px] text-slate-400 mt-1">
                  Credit cards can't hold balance — the amount will reduce this card's outstanding dues (like a refund).
                </p>
              ) : (
                <p className="text-[10px] text-slate-400 mt-1">
                  Amount will be added to this card's balance on confirm.
                </p>
              )
            ) : depositTargetAccount ? (
              <p className="text-[10px] text-slate-400 mt-1">
                Amount will be credited to this account's balance on confirm.
              </p>
            ) : (
              <p className="text-[10px] text-slate-400 mt-1">
                Add an account or card in the Accounts tab to deposit this income into it.
              </p>
            )}
          </div>
        )}

        {/* Payment Method */}
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            {transactionType === "expense" ? "Payment Method (Account)" : "Disbursement Method"}
          </label>
          {transactionType === "expense" ? (
            <>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 z-10" />
                <select
                  value={paymentAccountId}
                  onChange={(e) => onChange({ paymentAccountId: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                >
                  {bankAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.institution}) — Bal: {formatCurrency(acc.balance, currency)}
                    </option>
                  ))}
                  <option value="">Cash (no linked account)</option>
                </select>
              </div>
              {selectedPaymentAccount ? (
                insufficientFunds ? (
                  <p className="text-[10px] font-bold text-rose-600 mt-1">
                    Insufficient balance: {formatCurrency(selectedPaymentAccount.balance, currency)} available,{" "}
                    {formatCurrency(totalAmount - selectedPaymentAccount.balance, currency)} short for{" "}
                    {formatCurrency(totalAmount, currency)}.
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-400 mt-1">
                    Available balance: {formatCurrency(selectedPaymentAccount.balance, currency)} — deducted on confirm.
                  </p>
                )
              ) : (
                <p className="text-[10px] text-slate-400 mt-1">
                  Cash payment — no account balance will be deducted.
                </p>
              )}
            </>
          ) : (
            <div className="relative">
              <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <select
                value={paymentMethod}
                onChange={(e) => onChange({ paymentMethod: e.target.value })}
                className="w-full pl-9 pr-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              >
                <option value="UPI / Digital Wallet">UPI / Digital Wallet</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Net Banking">Net Banking / Wire</option>
                <option value="Direct Deposit">Direct Deposit</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Budget Deficit & Category Transfer / Extend Panel */}
      {isOverBudget && (
        <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-rose-50/60 p-4 shadow-sm animate-fadeIn space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500 text-white shadow-xs shrink-0 mt-0.5">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-900 font-display flex items-center gap-2">
                  <span>Budget Exceeded for &ldquo;{category}&rdquo;</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold border border-rose-200">
                    +{formatCurrency(deficitAmount, currency)} Deficit
                  </span>
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                  This expense of <strong>{formatCurrency(totalAmount, currency)}</strong> exceeds your remaining {category} budget of <strong>{formatCurrency(remainingBudget, currency)}</strong>. You can extend your budget by borrowing surplus from another category.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsRebalanceExpanded(!isRebalanceExpanded)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-amber-100/60 cursor-pointer shrink-0"
              title={isRebalanceExpanded ? "Collapse panel" : "Expand panel"}
            >
              {isRebalanceExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {/* Rebalance Actions */}
          {isRebalanceExpanded && (
            <div className="space-y-2.5 pt-1 border-t border-amber-200/70">
              {/* Success Alert if transferred */}
              {rebalanceFeedback && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{rebalanceFeedback}</span>
                </div>
              )}

              {/* 1-Tap AI Suggestion Card */}
              {aiRecommendation && onTransferCategoryFunds && (
                <div className="p-3 bg-white/90 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-xs">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <span className="font-bold text-slate-900 block">
                        AI Recommendation: Borrow from &ldquo;{aiRecommendation.bestCategory}&rdquo;
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {aiRecommendation.rationale}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleExecuteRebalance(
                        aiRecommendation.bestCategory,
                        Math.min(aiRecommendation.availableSurplus, deficitAmount)
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-xs hover:shadow transition-all shrink-0 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>
                      1-Tap Borrow {formatCurrency(Math.min(aiRecommendation.availableSurplus, deficitAmount), currency)}
                    </span>
                  </button>
                </div>
              )}

              {/* Custom Category Selector & Transfer Row */}
              {onTransferCategoryFunds && (
                <div className="p-3 bg-white/80 rounded-xl border border-amber-200 space-y-2">
                  <span className="text-[11px] font-bold text-slate-700 block uppercase tracking-wider">
                    Or Choose Category to Reallocate From
                  </span>
                  {surplusCategories.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">
                      No other category currently has surplus budget available to borrow.
                    </p>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <div className="flex-1">
                        <select
                          value={rebalanceSource}
                          onChange={(e) => setRebalanceSource(e.target.value as BudgetCategory)}
                          className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                        >
                          <option value="">Select source category with surplus...</option>
                          {surplusCategories.map((s) => (
                            <option key={s.category} value={s.category}>
                              {s.category} (Surplus: {formatCurrency(s.surplus, currency)} · Spent: {formatCurrency(s.actual, currency)}/{formatCurrency(s.estimated, currency)})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="w-full sm:w-32 flex rounded-lg border border-slate-200 bg-white overflow-hidden">
                        <span className="px-2 py-1.5 text-xs font-bold text-slate-500 bg-slate-100 border-r border-slate-200">
                          {currency}
                        </span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={rebalanceAmount || ""}
                          placeholder="Amount"
                          onChange={(e) => setRebalanceAmount(Number(e.target.value) || 0)}
                          className="w-full px-2 py-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={!rebalanceSource || rebalanceAmount <= 0}
                        onClick={() =>
                          rebalanceSource && handleExecuteRebalance(rebalanceSource as BudgetCategory, rebalanceAmount)
                        }
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold text-xs transition-all shrink-0 flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        <span>Transfer & Extend</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 pt-0.5">
                <span>💡 You can also proceed without transferring; this will be logged as an overspend.</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Notes */}
      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
          Notes
        </label>
        <input
          type="text"
          value={notes}
          placeholder={notesPlaceholder}
          onChange={(e) => onChange({ notes: e.target.value })}
          className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
        />
      </div>

      {/* Itemized Line Items List */}
      {extractedItems.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Line Items / Breakdown ({extractedItems.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  extractedItems: [
                    ...extractedItems,
                    { name: "Additional line item", quantity: 1, price: 100 },
                  ],
                })
              }
              className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              + Add Item
            </button>
          </div>
          <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-2 bg-slate-50/70 space-y-1.5 text-xs">
            {extractedItems.map((item, idx) => (
              <div
                key={idx}
                className="flex justify-between items-center px-2 py-1 bg-white rounded-lg border border-slate-100"
              >
                <span className="text-slate-800 font-medium">
                  {item.name} {item.quantity > 1 ? `× ${item.quantity}` : ""}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 font-mono">
                    {formatCurrency(item.price, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({ extractedItems: extractedItems.filter((_, i) => i !== idx) })
                    }
                    className="text-slate-300 hover:text-rose-500 p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs text-slate-500 text-center sm:text-left">
          {totalAmount > 0 && (transactionType === "income" || category !== "Undecided") ? (
            <>
              Will log <strong>{formatCurrency(totalAmount, currency)}</strong> as{" "}
              <strong>{transactionType.toUpperCase()}</strong> in{" "}
              <strong>{transactionType === "expense" ? category : resolvedIncomeCategory}</strong>
            </>
          ) : (
            <span className="text-amber-600 flex items-center gap-1 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              Complete amount and category to finalize
            </span>
          )}
        </span>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
            >
              Cancel
            </button>
          )}

          {/* Save to Drafts Button */}
          {onSaveDraft && (
            <button
              type="button"
              id="ocr-save-as-draft-btn"
              onClick={onSaveDraft}
              className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
              title="Save this scan to drafts to complete later"
            >
              <FolderOpen className="w-3.5 h-3.5 text-amber-600" />
              <span>Save Draft</span>
            </button>
          )}

          {/* Finalize & Confirm Button */}
          <button
            id="confirm-add-expense-btn"
            type="button"
            disabled={confirmDisabled}
            onClick={onConfirm}
            title={
              insufficientFunds && selectedPaymentAccount
                ? `Insufficient balance in ${selectedPaymentAccount.name} (${formatCurrency(
                    selectedPaymentAccount.balance,
                    currency
                  )} available)`
                : undefined
            }
            className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs transition-all ${
              !confirmDisabled
                ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-98"
                : "bg-slate-200 text-slate-400 cursor-not-allowed"
            }`}
          >
            <Check className="w-4 h-4" />
            <span>{transactionType === "income" ? confirmLabelIncome : confirmLabelExpense}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
