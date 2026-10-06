import React, { useState } from "react";
import {
  CreditCard,
  Building2,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Calendar,
  Layers,
  Trash2,
  DollarSign,
  TrendingUp,
  Wifi,
} from "lucide-react";
import { BankAccount, PaymentCard, WALLET_PROVIDERS } from "../types";
import { formatCurrency } from "../utils/finance";

interface CardsAndAccountsProps {
  cards: PaymentCard[];
  accounts: BankAccount[];
  currency: string;
  isVaultUnlocked: boolean;
  onAddCard: (card: Omit<PaymentCard, "id">) => void;
  onDeleteCard: (id: string) => void;
  onAddAccount: (account: Omit<BankAccount, "id">) => void;
  onDeleteAccount: (id: string) => void;
  onUpdateAccount?: (account: BankAccount) => void;
}

export const CardsAndAccounts: React.FC<CardsAndAccountsProps> = ({
  cards,
  accounts,
  currency,
  isVaultUnlocked,
  onAddCard,
  onDeleteCard,
  onAddAccount,
  onDeleteAccount,
  onUpdateAccount,
}) => {
  // Modal states
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [showAddAccountModal, setShowAddAccountModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [editAccBalance, setEditAccBalance] = useState<number>(0);

  // New Card State
  const [cardName, setCardName] = useState("");
  const [cardType, setCardType] = useState<"Credit" | "Debit">("Credit");
  const [cardNetwork, setCardNetwork] = useState<"Visa" | "Mastercard" | "RuPay" | "Amex">("Visa");
  const [cardMask, setCardMask] = useState("•••• 4321");
  const [cardBalance, setCardBalance] = useState<number>(0);
  const [creditLimit, setCreditLimit] = useState<number>(50000);
  const [cardDueDate, setCardDueDate] = useState("2026-10-15");

  // New Account State
  const [accName, setAccName] = useState("");
  const [accInstitution, setAccInstitution] = useState("");
  const [accType, setAccType] = useState<
    "Checking" | "Savings" | "Emergency Fund" | "Investment / Demat" | "Digital Wallet"
  >("Savings");
  const [accBalance, setAccBalance] = useState<number>(0);
  const [accMask, setAccMask] = useState("•••• 9988");
  const isWalletAccount = accType === "Digital Wallet";

  // Validation error states
  const [cardError, setCardError] = useState<string | null>(null);
  const [accError, setAccError] = useState<string | null>(null);

  // Totals calculations
  const totalAccountBalances = accounts.reduce((acc, a) => acc + a.balance, 0);
  const totalCreditOwed = cards
    .filter((c) => c.cardType === "Credit")
    .reduce((acc, c) => acc + c.currentBalance, 0);
  const totalCreditLimit = cards
    .filter((c) => c.cardType === "Credit")
    .reduce((acc, c) => acc + (c.creditLimit || 0), 0);
  const availableCredit = totalCreditLimit - totalCreditOwed;
  const netWorth = totalAccountBalances - totalCreditOwed;

  const handleCreateCard = () => {
    setCardError(null);
    if (!cardName.trim()) {
      setCardError("Card Label is required.");
      return;
    }
    if (cardBalance === undefined || cardBalance === null || isNaN(cardBalance) || cardBalance < 0) {
      setCardError("Current Balance is mandatory and must be a valid amount (>= 0).");
      return;
    }
    if (cardType === "Credit" && (!creditLimit || creditLimit <= 0)) {
      setCardError("Credit Limit is required and must be greater than 0.");
      return;
    }

    onAddCard({
      name: cardName.trim(),
      cardType,
      network: cardNetwork,
      cardMask: cardMask.trim() || "•••• 4321",
      currentBalance: Number(cardBalance),
      creditLimit: cardType === "Credit" ? Number(creditLimit) : undefined,
      dueDate: cardType === "Credit" ? cardDueDate : undefined,
      color: cardType === "Credit" ? "#0f172a" : "#334155",
    });
    setShowAddCardModal(false);
    setCardName("");
    setCardBalance(0);
    setCardError(null);
  };

  const handleCreateAccount = () => {
    setAccError(null);
    if (!accName.trim()) {
      setAccError("Account Label is required.");
      return;
    }
    if (!accInstitution.trim()) {
      setAccError("Financial Institution is required.");
      return;
    }
    if (accBalance === undefined || accBalance === null || isNaN(accBalance) || accBalance < 0) {
      setAccError("Current Balance is mandatory and must be a valid opening balance (>= 0).");
      return;
    }

    onAddAccount({
      name: accName.trim(),
      institution: accInstitution.trim(),
      type: accType,
      balance: Number(accBalance),
      accountNumberMask: accMask.trim() || "•••• 9988",
      color: isWalletAccount ? "#7c3aed" : "#1e3a8a",
    });
    setShowAddAccountModal(false);
    setAccName("");
    setAccInstitution("");
    setAccBalance(0);
    setAccError(null);
  };

  // Quick-fill form fields when a wallet provider chip is tapped
  const handleWalletProviderPick = (provider: string, phoneBased: boolean) => {
    setAccInstitution(provider);
    setAccName((prev) => (prev.trim() === "" ? `${provider} Wallet` : prev));
    setAccMask(phoneBased ? "••• ••• 1234" : "user@mail.com");
  };

  return (
    <div id="cards-accounts-portfolio-section" className="space-y-6 mb-6">
      {/* Portfolio Top Banner: "How Much I Have" */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-2xl p-6 text-white shadow-md border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full">
                Consolidated Portfolio Overview
              </span>
              <span className="text-xs text-slate-300">
                You have <strong>{cards.length} Cards</strong> & <strong>{accounts.length} Accounts</strong>
              </span>
            </div>
            <h2 className="text-2xl font-black font-display tracking-tight text-white mt-2">
              How Much I Have:{" "}
              <span className="text-emerald-400">
                {isVaultUnlocked ? formatCurrency(netWorth, currency) : "••••••••"}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Net liquid wealth calculated from bank accounts, liquid fixed deposits, and investment portfolios minus active card dues.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
            <button
              onClick={() => setShowAddCardModal(true)}
              className="flex-1 sm:flex-initial px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-white/15 min-h-[38px]"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Link New Card</span>
            </button>
            <button
              onClick={() => setShowAddAccountModal(true)}
              className="flex-1 sm:flex-initial px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-sm min-h-[38px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Bank / Wallet</span>
            </button>
          </div>
        </div>

        {/* 4 Financial Asset Pillars */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 text-xs">
          <div className="bg-white/5 p-3.5 rounded-xl border border-white/10">
            <span className="text-slate-400 font-medium">Total Current Balance</span>
            <p className="text-lg font-bold font-display text-white mt-1">
              {isVaultUnlocked ? formatCurrency(totalAccountBalances, currency) : "••••"}
            </p>
            <span className="text-[10px] text-emerald-400 mt-1 block">Across {accounts.length} accounts & wallets</span>
          </div>

          <div className="bg-white/5 p-3.5 rounded-xl border border-white/10">
            <span className="text-slate-400 font-medium">Total Credit Card Dues</span>
            <p className="text-lg font-bold font-display text-rose-400 mt-1">
              {isVaultUnlocked ? formatCurrency(totalCreditOwed, currency) : "••••"}
            </p>
            <span className="text-[10px] text-slate-400 mt-1 block">
              {cards.filter((c) => c.cardType === "Credit").length} active credit cards
            </span>
          </div>

          <div className="bg-white/5 p-3.5 rounded-xl border border-white/10">
            <span className="text-slate-400 font-medium">Available Credit Limit</span>
            <p className="text-lg font-bold font-display text-sky-400 mt-1">
              {isVaultUnlocked ? formatCurrency(availableCredit, currency) : "••••"}
            </p>
            <span className="text-[10px] text-slate-400 mt-1 block">
              Limit: {isVaultUnlocked ? formatCurrency(totalCreditLimit, currency) : "••••"}
            </span>
          </div>

          <div className="bg-white/5 p-3.5 rounded-xl border border-white/10">
            <span className="text-slate-400 font-medium">Credit Utilization</span>
            <p className="text-lg font-bold font-display text-emerald-400 mt-1">
              {totalCreditLimit > 0 ? Math.round((totalCreditOwed / totalCreditLimit) * 100) : 0}%
            </p>
            <span className="text-[10px] text-emerald-400 mt-1 block">Optimal (&lt;30% recommended)</span>
          </div>
        </div>
      </div>

      {/* SECTION 1: Linked Payment Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-base font-display text-slate-900">
              Payment & Credit Cards ({cards.length} Cards Total)
            </h3>
          </div>
          <button
            onClick={() => setShowAddCardModal(true)}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Card
          </button>
        </div>

        {cards.length === 0 ? (
          <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center bg-slate-50/50">
            <CreditCard className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700">No Payment Cards Linked</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Click "+ Add Card" above to link a card (Credit or Debit) with an initial 0 balance.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {cards.map((card) => {
            const isCredit = card.cardType === "Credit";
            const util =
              isCredit && card.creditLimit && card.creditLimit > 0
                ? Math.round((card.currentBalance / card.creditLimit) * 100)
                : 0;

            return (
              <div
                key={card.id}
                id={`card-${card.id}`}
                className="relative rounded-2xl p-4 sm:p-5 text-white shadow-lg flex flex-col justify-between min-h-[190px] aspect-8/5 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-xl border border-white/15 group"
                style={{
                  background:
                    card.network === "Visa"
                      ? "linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)"
                      : card.network === "Mastercard"
                      ? "linear-gradient(135deg, #7f1d1d 0%, #1e1b4b 100%)"
                      : "linear-gradient(135deg, #134e4a 0%, #0f172a 100%)",
                }}
              >
                {/* Subtle Luxury Gloss Shimmer Accents */}
                <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl group-hover:bg-white/15 transition-all" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-black/20" />

                {/* Chip & Network & Contactless */}
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {/* Realistic EMV Metallic Smart Chip */}
                    <div className="w-9 h-7 rounded-md bg-gradient-to-tr from-amber-300 via-amber-400 to-amber-200 border border-amber-300/80 shadow-inner flex items-center justify-center relative overflow-hidden">
                      <div className="w-full h-full border border-amber-900/30 rounded-xs flex flex-col justify-around py-0.5">
                        <div className="h-[1px] bg-amber-800/30 w-full" />
                        <div className="h-[1px] bg-amber-800/30 w-full" />
                      </div>
                      <div className="absolute w-3 h-full border-x border-amber-800/30" />
                    </div>
                    {/* Contactless Signal */}
                    <Wifi className="w-3.5 h-3.5 text-white/70 rotate-90" />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white/90">
                      {card.cardType}
                    </span>
                    <span className="font-extrabold text-sm tracking-wider font-display text-white">{card.network}</span>
                  </div>
                </div>

                {/* Card Number Mask */}
                <div className="relative z-10 my-2 sm:my-3">
                  <span className="font-mono text-sm sm:text-base lg:text-lg tracking-[0.12em] sm:tracking-[0.2em] text-white/95 font-semibold block drop-shadow-sm truncate">
                    {card.cardMask}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/80 truncate block mt-1">
                    {card.name}
                  </span>
                </div>

                {/* Balance & Due Date */}
                <div className="relative z-10 flex items-end justify-between border-t border-white/15 pt-2 sm:pt-2.5 text-xs">
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-300/90 block font-medium">
                      {isCredit ? "Current Balance Due" : "Linked Debit Account"}
                    </span>
                    <span className="font-bold font-display text-white text-sm sm:text-base">
                      {isVaultUnlocked ? formatCurrency(card.currentBalance, currency) : "••••"}
                    </span>
                  </div>

                  {isCredit && card.dueDate && (
                    <div className="text-right">
                      <span className="text-[9px] uppercase tracking-wider text-slate-300/90 block font-medium">Due Date</span>
                      <span className="text-amber-300 font-semibold text-[10px] sm:text-[11px]">{card.dueDate}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onDeleteCard(card.id)}
                    className="p-1.5 hover:text-rose-300 text-white/60 hover:bg-white/10 rounded-lg transition-colors ml-1 cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center shrink-0"
                    title="Remove card"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          </div>
        )}
      </div>

      {/* SECTION 2: Linked Bank Accounts */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-teal-600" />
            <h3 className="font-bold text-base font-display text-slate-900">
              Bank, Wallet & Investment Accounts ({accounts.length} Accounts Total)
            </h3>
          </div>
          <button
            onClick={() => setShowAddAccountModal(true)}
            className="text-xs text-teal-600 hover:text-teal-800 font-semibold flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Account
          </button>
        </div>

        {accounts.length === 0 ? (
          <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center bg-slate-50/50">
            <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700">No Accounts Linked</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Click "+ Add Account" above to link a bank account or a digital wallet (bKash, Nagad, Google Pay...) with a 0 opening balance.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {accounts.map((acc) => (
            <div
              key={acc.id}
              id={`account-${acc.id}`}
              className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-slate-50 hover:border-teal-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                      acc.type === "Digital Wallet"
                        ? "bg-violet-50 text-violet-700 border-violet-200"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    {acc.type}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingAccount(acc);
                        setEditAccBalance(acc.balance);
                      }}
                      className="text-slate-400 hover:text-teal-600 p-1 transition-colors cursor-pointer"
                      title="Edit account balance"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteAccount(acc.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 transition-colors cursor-pointer"
                      title="Remove account"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <h4 className="font-bold text-xs text-slate-900">{acc.name}</h4>
                <p className="text-[11px] text-slate-500">{acc.institution}</p>
                <span className="text-[10px] font-mono text-slate-400 block mt-1">{acc.accountNumberMask}</span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                <span className="text-[10px] text-slate-500">Balance:</span>
                <span className="font-bold font-display text-sm text-slate-900">
                  {isVaultUnlocked ? formatCurrency(acc.balance, currency) : "••••"}
                </span>
              </div>
            </div>
          ))}
          </div>
        )}
      </div>

      {/* Add Card Modal */}
      {showAddCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-2xl p-5 sm:p-6 shadow-xl border border-slate-200 max-h-[90dvh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900 mb-2 font-display">Add Payment Card</h3>
            <p className="text-[11px] text-slate-500 mb-3">
              Enter your card details. Live balances are mandatory to ensure accurate net worth tracking.
            </p>

            {cardError && (
              <div className="p-2.5 mb-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium animate-fadeIn">
                ⚠️ {cardError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Card Nickname *</label>
                <input
                  type="text"
                  placeholder="e.g. Amazon Pay ICICI"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Card Type</label>
                  <select
                    value={cardType}
                    onChange={(e) => setCardType(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Credit">Credit Card</option>
                    <option value="Debit">Debit Card</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Network</label>
                  <select
                    value={cardNetwork}
                    onChange={(e) => setCardNetwork(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="Visa">Visa</option>
                    <option value="Mastercard">Mastercard</option>
                    <option value="RuPay">RuPay</option>
                    <option value="Amex">American Express</option>
                  </select>
                </div>
              </div>

              {cardType === "Credit" ? (
                <>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Credit Limit ({currency}) *</label>
                    <input
                      type="number"
                      min="1"
                      value={creditLimit}
                      onChange={(e) => setCreditLimit(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold"
                      placeholder="e.g. 50000"
                      required
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Current Balance Due ({currency}) *</label>
                    <input
                      type="number"
                      min="0"
                      value={cardBalance}
                      onChange={(e) => setCardBalance(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold text-rose-600"
                      placeholder="e.g. 4500 (owed dues)"
                      required
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      Outstanding balance currently owed on this card.
                    </span>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600 block mb-1">Due Date</label>
                    <input
                      type="date"
                      value={cardDueDate}
                      onChange={(e) => setCardDueDate(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="font-semibold text-slate-600 block mb-1">Current Card / Account Balance ({currency}) *</label>
                  <input
                    type="number"
                    min="0"
                    value={cardBalance}
                    onChange={(e) => setCardBalance(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold text-emerald-700"
                    placeholder="e.g. 15000"
                    required
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Available cash balance accessible via this debit card.
                  </span>
                </div>
              )}

              <div>
                <label className="font-semibold text-slate-600 block mb-1">Last 4 Digits Mask</label>
                <input
                  type="text"
                  placeholder="•••• 1234"
                  value={cardMask}
                  onChange={(e) => setCardMask(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => {
                  setShowAddCardModal(false);
                  setCardError(null);
                }}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateCard}
                className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 active:scale-95 transition-all cursor-pointer"
              >
                Save Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Account Modal */}
      {showAddAccountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-2xl p-5 sm:p-6 shadow-xl border border-slate-200 max-h-[90dvh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-900 mb-2 font-display">
              {isWalletAccount ? "Add Digital Wallet Account" : "Add Bank / Demat Account"}
            </h3>
            <p className="text-[11px] text-slate-500 mb-3">
              {isWalletAccount
                ? "Track your mobile wallet or MFS balance (bKash, Nagad, Google Pay etc.). It can receive income and pay bills like a bank account."
                : "Add a bank or investment account. Current opening balance is mandatory for net worth calculation."}
            </p>

            {accError && (
              <div className="p-2.5 mb-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium animate-fadeIn">
                ⚠️ {accError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Account Label *</label>
                <input
                  type="text"
                  placeholder={isWalletAccount ? "e.g. Personal bKash / GPay UPI" : "e.g. Salary Account / Demat Portfolio"}
                  value={accName}
                  onChange={(e) => setAccName(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">
                  {isWalletAccount ? "Wallet Provider *" : "Financial Institution *"}
                </label>
                <input
                  type="text"
                  placeholder={isWalletAccount ? "e.g. bKash / Nagad / Google Pay" : "e.g. HDFC Bank / Zerodha / SBI"}
                  value={accInstitution}
                  onChange={(e) => setAccInstitution(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Account Type</label>
                <select
                  value={accType}
                  onChange={(e) => setAccType(e.target.value as any)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Savings">Savings Account</option>
                  <option value="Checking">Salary / Checking Account</option>
                  <option value="Emergency Fund">Emergency Fixed Deposit</option>
                  <option value="Investment / Demat">Investment / Demat Portfolio</option>
                  <option value="Digital Wallet">Digital Wallet / MFS (bKash, Nagad, GPay...)</option>
                </select>
              </div>

              {isWalletAccount && (
                <div>
                  <label className="font-semibold text-slate-600 block mb-1.5">Quick Pick Provider</label>
                  <div className="flex flex-wrap gap-1.5">
                    {WALLET_PROVIDERS.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => handleWalletProviderPick(p.name, p.phoneBased)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all active:scale-95 cursor-pointer ${
                          accInstitution === p.name
                            ? "bg-violet-600 border-violet-600 text-white shadow-xs"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:border-violet-300 hover:text-violet-700"
                        }`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className="font-semibold text-slate-600 block mb-1">Current Active Balance ({currency}) *</label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 25000"
                  value={accBalance}
                  onChange={(e) => setAccBalance(Number(e.target.value))}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold text-slate-900"
                  required
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Mandatory: Opening liquid balance in this account.
                </span>
              </div>
              <div>
                <label className="font-semibold text-slate-600 block mb-1">
                  {isWalletAccount ? "Masked Phone / Wallet ID" : "Masked Account Number"}
                </label>
                <input
                  type="text"
                  value={accMask}
                  onChange={(e) => setAccMask(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => {
                  setShowAddAccountModal(false);
                  setAccError(null);
                }}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateAccount}
                className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 active:scale-95 transition-all cursor-pointer"
              >
                Save Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Account Balance Modal */}
      {editingAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-2xl p-5 sm:p-6 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1 font-display">Edit Account Balance</h3>
            <p className="text-[11px] text-slate-500 mb-4">
              Reconcile or update the current active balance for <span className="font-semibold text-slate-800">{editingAccount.name}</span>.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-600 block mb-1">
                  Active Balance ({currency})
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={editAccBalance}
                  onChange={(e) => setEditAccBalance(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 font-bold text-base text-slate-900"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => setEditingAccount(null)}
                className="px-3.5 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onUpdateAccount && editingAccount) {
                    onUpdateAccount({
                      ...editingAccount,
                      balance: editAccBalance,
                    });
                  }
                  setEditingAccount(null);
                }}
                className="px-4 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-semibold hover:bg-teal-700 active:scale-95 transition-all cursor-pointer"
              >
                Update Balance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
