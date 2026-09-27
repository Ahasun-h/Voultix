import React, { useState } from "react";
import {
  Landmark,
  CreditCard,
  HandCoins,
  Plus,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Trash2,
  ExternalLink,
  Copy,
  Check,
  Send,
  ArrowRight,
  TrendingDown,
  Percent,
  Wallet,
  Building,
  User,
  Phone,
  ShieldCheck,
  X,
  Sparkles,
} from "lucide-react";
import {
  BankLoan,
  MoneyLentRecord,
  PaymentCard,
  BankAccount,
  LoanType,
  BorrowerRelationship,
} from "../types";
import { formatCurrency } from "../utils/finance";

interface LoansAndDebtHubProps {
  loans: BankLoan[];
  moneyLent: MoneyLentRecord[];
  cards: PaymentCard[];
  accounts: BankAccount[];
  currency: string;
  isVaultUnlocked: boolean;
  onAddBankLoan: (loan: Omit<BankLoan, "id">) => void;
  onDeleteBankLoan: (loanId: string) => void;
  onPayLoanEmi: (loanId: string, amount: number, sourceAccountId: string) => void;
  onAddMoneyLent: (record: Omit<MoneyLentRecord, "id">, sourceAccountId?: string) => void;
  onDeleteMoneyLent: (recordId: string) => void;
  onRecordLentRepayment: (recordId: string, repaymentAmount: number, destinationAccountId: string) => void;
  onPayCreditCardBill?: (cardId: string, amount: number, sourceAccountId: string) => void;
}

export const LoansAndDebtHub: React.FC<LoansAndDebtHubProps> = ({
  loans,
  moneyLent,
  cards,
  accounts,
  currency,
  isVaultUnlocked,
  onAddBankLoan,
  onDeleteBankLoan,
  onPayLoanEmi,
  onAddMoneyLent,
  onDeleteMoneyLent,
  onRecordLentRepayment,
  onPayCreditCardBill,
}) => {
  const [activeTab, setActiveTab] = useState<"liabilities" | "receivables">("liabilities");

  // Bank Loan Modals
  const [showAddLoanModal, setShowAddLoanModal] = useState(false);
  const [loanName, setLoanName] = useState("");
  const [lender, setLender] = useState("");
  const [loanType, setLoanType] = useState<LoanType>("Home Loan");
  const [principalAmount, setPrincipalAmount] = useState<number | "">("");
  const [outstandingBalance, setOutstandingBalance] = useState<number | "">("");
  const [interestRate, setInterestRate] = useState<number | "">("");
  const [monthlyEmi, setMonthlyEmi] = useState<number | "">("");
  const [tenureMonthsRemaining, setTenureMonthsRemaining] = useState<number | "">("");
  const [loanStartDate, setLoanStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [nextDueDate, setNextDueDate] = useState("");
  const [linkedAccountId, setLinkedAccountId] = useState(accounts[0]?.id || "");
  const [loanNotes, setLoanNotes] = useState("");

  // Pay EMI Modal
  const [payingLoan, setPayingLoan] = useState<BankLoan | null>(null);
  const [emiPayAmount, setEmiPayAmount] = useState<number | "">("");
  const [emiSourceAccId, setEmiSourceAccId] = useState<string>(accounts[0]?.id || "");

  // Pay Credit Card Bill Modal ("Clear Balance")
  const [payingCard, setPayingCard] = useState<PaymentCard | null>(null);
  const [cardPayAmount, setCardPayAmount] = useState<number | "">("");
  const [cardSourceAccId, setCardSourceAccId] = useState<string>(accounts[0]?.id || "");

  // Money Lent Modals
  const [showAddLentModal, setShowAddLentModal] = useState(false);
  const [borrowerName, setBorrowerName] = useState("");
  const [relationship, setRelationship] = useState<BorrowerRelationship>("Friend");
  const [contactInfo, setContactInfo] = useState("");
  const [amountLent, setAmountLent] = useState<number | "">("");
  const [dateLent, setDateLent] = useState(new Date().toISOString().split("T")[0]);
  const [expectedReturnDate, setExpectedReturnDate] = useState("");
  const [lentSourceAccountId, setLentSourceAccountId] = useState<string>("");
  const [deductFromAccount, setDeductFromAccount] = useState(false);
  const [lentNotes, setLentNotes] = useState("");

  // Record Repayment Modal
  const [repayingRecord, setRepayingRecord] = useState<MoneyLentRecord | null>(null);
  const [repaymentAmount, setRepaymentAmount] = useState<number | "">("");
  const [repaymentDestAccId, setRepaymentDestAccId] = useState<string>(accounts[0]?.id || "");

  // Reminder Message Modal
  const [reminderRecord, setReminderRecord] = useState<MoneyLentRecord | null>(null);
  const [copiedReminder, setCopiedReminder] = useState(false);

  // Calculations
  const activeLoans = loans.filter((l) => l.status === "Active");
  const totalLoanDebt = activeLoans.reduce((sum, l) => sum + l.outstandingBalance, 0);
  const totalMonthlyEmi = activeLoans.reduce((sum, l) => sum + l.monthlyEmi, 0);

  const creditCards = cards.filter((c) => c.cardType === "Credit" || c.type === "credit");
  const totalCreditCardDebt = creditCards.reduce((sum, c) => sum + c.currentBalance, 0);

  const totalLiabilities = totalLoanDebt + totalCreditCardDebt;

  // Receivables (Money lent to others)
  const totalLent = moneyLent.reduce((sum, m) => sum + m.amountLent, 0);
  const totalRecovered = moneyLent.reduce((sum, m) => sum + m.amountRepaid, 0);
  const totalPendingReceivable = moneyLent
    .filter((m) => m.status !== "Settled")
    .reduce((sum, m) => sum + m.remainingBalance, 0);
  const activeDebtorsCount = moneyLent.filter((m) => m.status !== "Settled").length;

  // Handlers
  const handleAddLoanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loanName.trim() || !principalAmount || !monthlyEmi) return;

    const principal = Number(principalAmount);
    const balance = outstandingBalance !== "" ? Number(outstandingBalance) : principal;

    onAddBankLoan({
      loanName: loanName.trim(),
      lender: lender.trim() || "Banking Institution",
      loanType,
      principalAmount: principal,
      outstandingBalance: balance,
      interestRate: interestRate !== "" ? Number(interestRate) : 8.5,
      monthlyEmi: Number(monthlyEmi),
      tenureMonthsRemaining: tenureMonthsRemaining !== "" ? Number(tenureMonthsRemaining) : 12,
      startDate: loanStartDate,
      nextDueDate: nextDueDate || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
      linkedAccountId: linkedAccountId || undefined,
      color: "#1e3a8a",
      status: "Active",
      notes: loanNotes.trim() || undefined,
    });

    setLoanName("");
    setLender("");
    setPrincipalAmount("");
    setOutstandingBalance("");
    setInterestRate("");
    setMonthlyEmi("");
    setShowAddLoanModal(false);
  };

  const handlePayEmiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingLoan || !emiPayAmount || Number(emiPayAmount) <= 0 || !emiSourceAccId) return;

    onPayLoanEmi(payingLoan.id, Number(emiPayAmount), emiSourceAccId);
    setPayingLoan(null);
    setEmiPayAmount("");
  };

  const handlePayCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingCard || !cardPayAmount || Number(cardPayAmount) <= 0 || !cardSourceAccId) return;

    onPayCreditCardBill?.(payingCard.id, Number(cardPayAmount), cardSourceAccId);
    setPayingCard(null);
    setCardPayAmount("");
  };

  const handleAddLentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!borrowerName.trim() || !amountLent || Number(amountLent) <= 0) return;

    const amt = Number(amountLent);
    onAddMoneyLent(
      {
        borrowerName: borrowerName.trim(),
        relationship,
        contactInfo: contactInfo.trim() || undefined,
        amountLent: amt,
        amountRepaid: 0,
        remainingBalance: amt,
        dateLent,
        expectedReturnDate: expectedReturnDate || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
        sourceAccountId: deductFromAccount && lentSourceAccountId ? lentSourceAccountId : undefined,
        status: "Active",
        notes: lentNotes.trim() || undefined,
      },
      deductFromAccount && lentSourceAccountId ? lentSourceAccountId : undefined
    );

    setBorrowerName("");
    setContactInfo("");
    setAmountLent("");
    setLentNotes("");
    setShowAddLentModal(false);
  };

  const handleRepaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayingRecord || !repaymentAmount || Number(repaymentAmount) <= 0 || !repaymentDestAccId) return;

    onRecordLentRepayment(repayingRecord.id, Number(repaymentAmount), repaymentDestAccId);
    setRepayingRecord(null);
    setRepaymentAmount("");
  };

  const copyReminderText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedReminder(true);
    setTimeout(() => setCopiedReminder(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5" />
                Liabilities & Receivables Central
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
              Loans & Money Lent
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
              Track bank loans you repay, manage credit card balances, and record personal loans you give to others with 1-click bank deposit settlement.
            </p>
          </div>

          {/* Tab Selector Buttons */}
          <div className="grid grid-cols-2 sm:flex sm:items-center bg-slate-800/90 p-1 rounded-2xl border border-slate-700/80 w-full sm:w-auto shrink-0 gap-1 sm:gap-0">
            <button
              type="button"
              id="loans-tab-liabilities"
              onClick={() => setActiveTab("liabilities")}
              className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "liabilities"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Landmark className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">Liabilities ({loans.length})</span>
              <span className="hidden sm:inline">Liabilities You Owe ({loans.length})</span>
            </button>
            <button
              type="button"
              id="loans-tab-receivables"
              onClick={() => setActiveTab("receivables")}
              className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "receivables"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <HandCoins className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">Money Lent ({moneyLent.length})</span>
              <span className="hidden sm:inline">Loans You Gave Others ({moneyLent.length})</span>
            </button>
          </div>
        </div>

        {/* Dynamic Metric Ticker */}
        {activeTab === "liabilities" ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-6 pt-6 border-t border-slate-800">
            <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                Total Debt Obligations
              </span>
              <div className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white mt-1">
                {isVaultUnlocked ? formatCurrency(totalLiabilities, currency) : "••••••••"}
              </div>
              <span className="text-[10px] text-slate-300">
                Bank Loans + Credit Cards
              </span>
            </div>

            <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Monthly Loan EMIs
              </span>
              <div className="text-xl sm:text-2xl font-black font-display tracking-tight text-white mt-1">
                {isVaultUnlocked ? formatCurrency(totalMonthlyEmi, currency) : "••••••••"}
              </div>
              <span className="text-[10px] text-slate-300">
                Required monthly outflow
              </span>
            </div>

            <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                Credit Card Balances
              </span>
              <div className="text-xl sm:text-2xl font-black font-display tracking-tight text-white mt-1">
                {isVaultUnlocked ? formatCurrency(totalCreditCardDebt, currency) : "••••••••"}
              </div>
              <span className="text-[10px] text-slate-300">
                Across {creditCards.length} credit cards
              </span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-6 pt-6 border-t border-slate-800">
            <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Pending Collection
              </span>
              <div className="text-2xl sm:text-3xl font-black font-display tracking-tight text-emerald-400 mt-1">
                {isVaultUnlocked ? formatCurrency(totalPendingReceivable, currency) : "••••••••"}
              </div>
              <span className="text-[10px] text-emerald-200/80">
                Active receivable asset
              </span>
            </div>

            <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Total Already Recovered
              </span>
              <div className="text-xl sm:text-2xl font-black font-display tracking-tight text-white mt-1">
                {isVaultUnlocked ? formatCurrency(totalRecovered, currency) : "••••••••"}
              </div>
              <span className="text-[10px] text-slate-300">
                {totalLent > 0 ? Math.round((totalRecovered / totalLent) * 100) : 0}% of all lent funds
              </span>
            </div>

            <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Active Debtors
              </span>
              <div className="text-xl sm:text-2xl font-black font-display tracking-tight text-white mt-1">
                {activeDebtorsCount} Persons
              </div>
              <span className="text-[10px] text-slate-300">
                Expecting repayment
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* TAB 1: LIABILITIES YOU OWE (Bank Loans & Credit Cards) */}
      {/* ========================================================= */}
      {activeTab === "liabilities" && (
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-display">
                Bank Loans & Mortgages
              </h2>
              <p className="text-xs text-slate-500">
                Monitor principal balances, interest rates, and record EMI debits directly from your bank accounts
              </p>
            </div>
            <button
              type="button"
              id="add-bank-loan-btn"
              onClick={() => setShowAddLoanModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Bank Loan</span>
            </button>
          </div>

          {/* Loans Grid */}
          {loans.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                <Landmark className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">No Bank Loans Active</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                Congratulations on zero active bank loans! If you take a home mortgage, car loan, or education loan, log it here.
              </p>
              <button
                type="button"
                onClick={() => setShowAddLoanModal(true)}
                className="px-3.5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-indigo-500"
              >
                Log a Bank Loan
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {loans.map((loan) => {
                const repaid = Math.max(0, loan.principalAmount - loan.outstandingBalance);
                const progressPct = loan.principalAmount > 0 ? Math.round((repaid / loan.principalAmount) * 100) : 0;
                const linkedAcc = accounts.find((a) => a.id === loan.linkedAccountId);

                return (
                  <div
                    key={loan.id}
                    className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                            {loan.loanType}
                          </span>
                          <span className="text-xs font-semibold text-slate-500">
                            {loan.lender}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Percent className="w-3 h-3 text-indigo-600" />
                            {loan.interestRate}% APR
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteBankLoan(loan.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Loan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Title & Balances */}
                      <h3 className="text-base font-extrabold text-slate-900 font-display">
                        {loan.loanName}
                      </h3>

                      <div className="grid grid-cols-2 gap-3 mt-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Outstanding Balance
                          </span>
                          <div className="text-lg font-black text-rose-600 font-display">
                            {isVaultUnlocked ? formatCurrency(loan.outstandingBalance, currency) : "••••••••"}
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Monthly EMI
                          </span>
                          <div className="text-lg font-black text-slate-900 font-display">
                            {isVaultUnlocked ? formatCurrency(loan.monthlyEmi, currency) : "••••••••"}
                          </div>
                        </div>
                      </div>

                      {/* Repayment Progress Bar */}
                      <div className="mt-4 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-500 font-medium">Repayment Cleared</span>
                          <span className="font-bold text-indigo-600">{progressPct}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                            style={{ width: `${Math.min(100, Math.max(2, progressPct))}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>Principal: {formatCurrency(loan.principalAmount, currency)}</span>
                          <span>{loan.tenureMonthsRemaining} Months Left</span>
                        </div>
                      </div>

                      {loan.notes && (
                        <p className="text-xs text-slate-500 mt-3 italic bg-slate-50/50 p-2 rounded-xl">
                          "{loan.notes}"
                        </p>
                      )}
                    </div>

                    {/* Footer: Due date + 1-Click Pay EMI Action */}
                    <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div className="text-xs text-slate-500 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-amber-500" />
                        <span>Due: <strong className="text-slate-700">{loan.nextDueDate}</strong></span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setPayingLoan(loan);
                          setEmiPayAmount(loan.monthlyEmi);
                          setEmiSourceAccId(loan.linkedAccountId || accounts[0]?.id || "");
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                      >
                        <Wallet className="w-3 h-3" />
                        <span>Pay EMI</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Credit Card Liabilities Section */}
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-display">
                  Credit Card Debt & Utilization
                </h2>
                <p className="text-xs text-slate-500">
                  Keep credit card utilization under 30% to protect your credit score
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {creditCards.map((card) => {
                const limit = card.creditLimit || 50000;
                const utilRate = Math.round((card.currentBalance / limit) * 100);
                const isHighRisk = utilRate >= 70;
                const isModerate = utilRate >= 30 && utilRate < 70;

                return (
                  <div
                    key={card.id}
                    className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-indigo-600" />
                        <span className="text-xs font-bold text-slate-800">
                          {card.network} ({card.cardMask})
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isHighRisk
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : isModerate
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {utilRate}% Used
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900">{card.name}</h4>
                    
                    <div className="my-3">
                      <div className="text-xl font-black text-rose-600 font-display">
                        {isVaultUnlocked ? formatCurrency(card.currentBalance, currency) : "••••••••"}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Limit: {formatCurrency(limit, currency)}
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-3">
                      <div
                        className={`h-full rounded-full ${
                          isHighRisk ? "bg-rose-500" : isModerate ? "bg-amber-500" : "bg-emerald-500"
                        }`}
                        style={{ width: `${Math.min(100, Math.max(3, utilRate))}%` }}
                      />
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>Due: {card.dueDate || "10th of month"}</span>
                      {card.currentBalance > 0 && onPayCreditCardBill && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayingCard(card);
                            setCardPayAmount(card.currentBalance);
                            setCardSourceAccId(accounts[0]?.id || "");
                          }}
                          disabled={accounts.length === 0}
                          title={
                            accounts.length === 0
                              ? "Add a bank account first to pay the bill from"
                              : "Pay this card's balance from a bank account"
                          }
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed"
                        >
                          Clear Balance
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: MONEY LENT TO OTHERS ("I Gave to Others" / Debtors) */}
      {/* ========================================================= */}
      {activeTab === "receivables" && (
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-display">
                Money Lent to Friends, Family & Colleagues
              </h2>
              <p className="text-xs text-slate-500">
                Track personal loans you give to others. Recovered payments are automatically credited back to your bank account.
              </p>
            </div>
            <button
              type="button"
              id="add-money-lent-btn"
              onClick={() => setShowAddLentModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record Money Lent</span>
            </button>
          </div>

          {moneyLent.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <HandCoins className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">No Personal Loans Outstanding</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                Whenever you lend money to friends, relatives, or colleagues, record it here so you never forget to collect it back!
              </p>
              <button
                type="button"
                onClick={() => setShowAddLentModal(true)}
                className="px-3.5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-emerald-500"
              >
                Record First Loan Lent
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {moneyLent.map((record) => {
                const pctRecovered = record.amountLent > 0 ? Math.round((record.amountRepaid / record.amountLent) * 100) : 0;
                const isSettled = record.status === "Settled" || record.remainingBalance <= 0;
                const isOverdue = !isSettled && record.expectedReturnDate && new Date(record.expectedReturnDate) < new Date();

                return (
                  <div
                    key={record.id}
                    className={`bg-white rounded-3xl border p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between ${
                      isSettled ? "border-slate-200/60 opacity-80" : isOverdue ? "border-rose-200" : "border-slate-200/80"
                    }`}
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700">
                            {record.relationship || "Contact"}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              isSettled
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : isOverdue
                                ? "bg-rose-50 text-rose-700 border-rose-200 animate-pulse"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {isSettled ? "Settled" : isOverdue ? "Overdue" : "Pending"}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteMoneyLent(record.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Borrower Name & Contact */}
                      <h3 className="text-base font-extrabold text-slate-900 font-display">
                        {record.borrowerName}
                      </h3>
                      {record.contactInfo && (
                        <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{record.contactInfo}</span>
                        </div>
                      )}

                      {/* Balance & Amount Display */}
                      <div className="grid grid-cols-2 gap-2 mt-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Pending Recovery
                          </span>
                          <div className={`text-base font-black font-display ${isSettled ? "text-slate-400" : "text-emerald-600"}`}>
                            {isVaultUnlocked ? formatCurrency(record.remainingBalance, currency) : "••••••••"}
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Total Lent
                          </span>
                          <div className="text-base font-black text-slate-800 font-display">
                            {isVaultUnlocked ? formatCurrency(record.amountLent, currency) : "••••••••"}
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500">Recovered ({pctRecovered}%)</span>
                          <span className="font-bold text-slate-700">
                            {formatCurrency(record.amountRepaid, currency)}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isSettled ? "bg-emerald-500" : "bg-emerald-600"
                            }`}
                            style={{ width: `${Math.min(100, Math.max(2, pctRecovered))}%` }}
                          />
                        </div>
                      </div>

                      {record.notes && (
                        <p className="text-xs text-slate-500 mt-3 italic bg-slate-50/50 p-2 rounded-xl">
                          "{record.notes}"
                        </p>
                      )}
                    </div>

                    {/* Bottom Actions */}
                    <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          Return Due: <strong className={isOverdue ? "text-rose-600" : "text-slate-700"}>{record.expectedReturnDate}</strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {!isSettled && (
                          <button
                            type="button"
                            onClick={() => {
                              setRepayingRecord(record);
                              setRepaymentAmount(record.remainingBalance);
                              setRepaymentDestAccId(accounts[0]?.id || "");
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                          >
                            <HandCoins className="w-3 h-3" />
                            <span>Record Repayment</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setReminderRecord(record)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                          title="Generate Payment Reminder Message"
                        >
                          <Send className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 1: ADD BANK LOAN */}
      {/* ========================================================= */}
      {showAddLoanModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
          onClick={() => setShowAddLoanModal(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 max-w-lg w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-200 max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Landmark className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 font-display">
                    Add Bank Loan or Mortgage
                  </h3>
                  <p className="text-xs text-slate-500">Track balance, interest APR & monthly EMI</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddLoanModal(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddLoanSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Loan Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HDFC 2BHK Home Mortgage, ICICI EV Car Loan"
                  value={loanName}
                  onChange={(e) => setLoanName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Lender / Bank
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. HDFC Bank, SBI, ICICI"
                    value={lender}
                    onChange={(e) => setLender(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Loan Type
                  </label>
                  <select
                    value={loanType}
                    onChange={(e) => setLoanType(e.target.value as LoanType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold bg-white"
                  >
                    <option value="Home Loan">Home Loan</option>
                    <option value="Personal Loan">Personal Loan</option>
                    <option value="Auto / Car Loan">Auto / Car Loan</option>
                    <option value="Education Loan">Education Loan</option>
                    <option value="Business Loan">Business Loan</option>
                    <option value="Mortgage">Mortgage</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Principal Amount ({currency}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="1,800,000"
                    value={principalAmount}
                    onChange={(e) => setPrincipalAmount(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Outstanding Balance ({currency})
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Leave empty if equal to principal"
                    value={outstandingBalance}
                    onChange={(e) => setOutstandingBalance(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-bold text-rose-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Monthly EMI ({currency}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="14,500"
                    value={monthlyEmi}
                    onChange={(e) => setMonthlyEmi(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Interest Rate (% APR)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="8.5"
                    value={interestRate}
                    onChange={(e) => setInterestRate(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Months Remaining
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="120"
                    value={tenureMonthsRemaining}
                    onChange={(e) => setTenureMonthsRemaining(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Next EMI Due Date
                  </label>
                  <input
                    type="date"
                    value={nextDueDate}
                    onChange={(e) => setNextDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Default Debit Bank Account
                </label>
                <select
                  value={linkedAccountId}
                  onChange={(e) => setLinkedAccountId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold bg-white"
                >
                  <option value="">-- Select Bank Account --</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.institution}) - Bal: {formatCurrency(a.balance, currency)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddLoanModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20"
                >
                  Save Loan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: PAY EMI ACTION */}
      {/* ========================================================= */}
      {payingLoan && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setPayingLoan(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 max-w-md w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 font-display">
                    Pay Loan EMI
                  </h3>
                  <p className="text-xs text-slate-500">{payingLoan.loanName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPayingLoan(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePayEmiSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Payment Amount ({currency})
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={emiPayAmount}
                  onChange={(e) => setEmiPayAmount(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-bold text-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Debit From Bank Account *
                </label>
                <select
                  required
                  value={emiSourceAccId}
                  onChange={(e) => setEmiSourceAccId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.institution}) - Bal: {formatCurrency(a.balance, currency)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200/80 text-xs text-amber-900">
                <span className="font-bold">What will happen:</span>
                <ul className="list-disc list-inside mt-1 space-y-0.5 text-[11px] text-amber-800">
                  <li>{formatCurrency(Number(emiPayAmount) || 0, currency)} will be deducted from your bank balance</li>
                  <li>Outstanding balance of {payingLoan.loanName} will decrease</li>
                  <li>An expense record will be logged under Loan Payments</li>
                </ul>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPayingLoan(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20"
                >
                  Confirm EMI Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2b: PAY CREDIT CARD BILL ("CLEAR BALANCE") */}
      {/* ========================================================= */}
      {payingCard && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setPayingCard(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 max-w-md w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 font-display">
                    Clear Credit Card Balance
                  </h3>
                  <p className="text-xs text-slate-500">{payingCard.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPayingCard(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePayCardSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Payment Amount ({currency})
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={cardPayAmount}
                  onChange={(e) => setCardPayAmount(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-bold text-indigo-600"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Full balance: {formatCurrency(payingCard.currentBalance, currency)}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Debit From Bank Account *
                </label>
                <select
                  required
                  value={cardSourceAccId}
                  onChange={(e) => setCardSourceAccId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold bg-white"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.institution}) - Bal: {formatCurrency(a.balance, currency)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-amber-50/80 rounded-2xl border border-amber-200/80 text-xs text-amber-900">
                <span className="font-bold">What will happen:</span>
                <ul className="list-disc list-inside mt-1 space-y-0.5 text-[11px] text-amber-800">
                  <li>{formatCurrency(Number(cardPayAmount) || 0, currency)} will be deducted from your bank balance</li>
                  <li>{payingCard.name}&apos;s outstanding balance will decrease</li>
                  <li>A credit card bill payment will be recorded</li>
                </ul>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPayingCard(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: ADD MONEY LENT TO OTHERS */}
      {/* ========================================================= */}
      {showAddLentModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
          onClick={() => setShowAddLentModal(false)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 max-w-lg w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-200 max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <HandCoins className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 font-display">
                    Record Money Lent to Other Person
                  </h3>
                  <p className="text-xs text-slate-500">Track loans given to friends, family, or colleagues</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddLentModal(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddLentSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Borrower Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Smith, David Miller"
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Relationship
                  </label>
                  <select
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value as BorrowerRelationship)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                  >
                    <option value="Friend">Friend</option>
                    <option value="Family">Family</option>
                    <option value="Colleague">Colleague</option>
                    <option value="Client">Client</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Phone / WhatsApp Contact
                  </label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Amount Lent ({currency}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="15,000"
                    value={amountLent}
                    onChange={(e) => setAmountLent(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-bold text-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Expected Return Date
                  </label>
                  <input
                    type="date"
                    value={expectedReturnDate}
                    onChange={(e) => setExpectedReturnDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Date Lent
                </label>
                <input
                  type="date"
                  value={dateLent}
                  onChange={(e) => setDateLent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Source Bank Account (Optional)
                </label>
                <select
                  value={lentSourceAccountId}
                  onChange={(e) => setLentSourceAccountId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                >
                  <option value="">-- No Account Deduction (Cash / External) --</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.institution}) - Bal: {formatCurrency(a.balance, currency)}
                    </option>
                  ))}
                </select>
              </div>

              {lentSourceAccountId && (
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Deduct from Bank Account Now?
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Subtracts {formatCurrency(Number(amountLent) || 0, currency)} from selected bank balance
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={deductFromAccount}
                    onChange={(e) => setDeductFromAccount(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Notes / Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Laptop repair emergency loan, will repay upon next salary"
                  value={lentNotes}
                  onChange={(e) => setLentNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddLentModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20"
                >
                  Save Loan Lent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: RECORD REPAYMENT FROM BORROWER */}
      {/* ========================================================= */}
      {repayingRecord && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setRepayingRecord(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 max-w-md w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <HandCoins className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 font-display">
                    Record Borrower Repayment
                  </h3>
                  <p className="text-xs text-slate-500">From {repayingRecord.borrowerName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRepayingRecord(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRepaymentSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Repayment Amount ({currency}) *
                </label>
                <input
                  type="number"
                  min="1"
                  max={repayingRecord.remainingBalance}
                  required
                  value={repaymentAmount}
                  onChange={(e) => setRepaymentAmount(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-bold text-emerald-600"
                />
                <span className="text-[10px] text-slate-400">
                  Total remaining: {formatCurrency(repayingRecord.remainingBalance, currency)}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Deposit Recovered Money Into Bank Account *
                </label>
                <select
                  required
                  value={repaymentDestAccId}
                  onChange={(e) => setRepaymentDestAccId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-semibold bg-white"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.institution}) - Current Bal: {formatCurrency(a.balance, currency)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-emerald-50/80 rounded-2xl border border-emerald-200/80 text-xs text-emerald-950">
                <span className="font-bold">Automated Liquidity Credit:</span>
                <p className="mt-0.5 text-[11px] text-emerald-800">
                  {formatCurrency(Number(repaymentAmount) || 0, currency)} will be immediately deposited into your selected bank account, increasing your net cash balance.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRepayingRecord(null)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20"
                >
                  Deposit & Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 5: DRAFT PAYMENT REMINDER */}
      {/* ========================================================= */}
      {reminderRecord && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setReminderRecord(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 max-w-md w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 font-display">
                    Draft Payment Reminder
                  </h3>
                  <p className="text-xs text-slate-500">For {reminderRecord.borrowerName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReminderRecord(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const reminderText = `Hi ${reminderRecord.borrowerName}, hope you're doing well! Just a gentle reminder regarding the ${formatCurrency(reminderRecord.remainingBalance, currency)} lent on ${reminderRecord.dateLent}. Let me know if you can transfer it via UPI or bank account when convenient. Thanks!`;
              const cleanPhone = (reminderRecord.contactInfo || "").replace(/[^0-9]/g, "");

              return (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-700 leading-relaxed font-mono">
                    {reminderText}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyReminderText(reminderText)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
                    >
                      {copiedReminder ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied to Clipboard!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Message</span>
                        </>
                      )}
                    </button>

                    {cleanPhone && (
                      <a
                        href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(reminderText)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
