import React, { useState, useMemo } from 'react';
import {
  X,
  Sparkles,
  ArrowRight,
  PiggyBank,
  CreditCard,
  RotateCcw,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { BudgetItem, BankAccount, PaymentCard, MonthEndSweepRecord } from '../types';

interface MonthEndSweepModalProps {
  isOpen: boolean;
  onClose: () => void;
  budgetItems: BudgetItem[];
  bankAccounts: BankAccount[];
  cards: PaymentCard[];
  currency?: string;
  onConfirmSweep: (sweep: Omit<MonthEndSweepRecord, 'id' | 'date'>) => void;
}

export const MonthEndSweepModal: React.FC<MonthEndSweepModalProps> = ({
  isOpen,
  onClose,
  budgetItems,
  bankAccounts,
  cards,
  currency = '৳',
  onConfirmSweep
}) => {
  const [selectedDestination, setSelectedDestination] = useState<'savings' | 'debt_payoff' | 'rollover'>('savings');
  const [targetBankId, setTargetBankId] = useState<string>(bankAccounts[0]?.id || '');
  const [targetCardId, setTargetCardId] = useState<string>(
    cards.find(c => c.cardType === 'Credit' || c.type === 'credit')?.id || ''
  );
  const [targetCategory, setTargetCategory] = useState<string>(budgetItems[0]?.category || '');
  const [customSweepAmount, setCustomSweepAmount] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Calculate unspent surplus across all budget categories
  const surplusSummary = useMemo(() => {
    let totalSurplus = 0;
    const surplusCategories: { category: string; unspent: number; estimated: number; actual: number }[] = [];

    budgetItems.forEach(item => {
      const unspent = Math.max(0, item.estimated - item.actual);
      if (unspent > 0) {
        totalSurplus += unspent;
        surplusCategories.push({
          category: item.category,
          unspent,
          estimated: item.estimated,
          actual: item.actual
        });
      }
    });

    return { totalSurplus, surplusCategories };
  }, [budgetItems]);

  const maxSweepAmount = surplusSummary.totalSurplus;
  const effectiveAmount = customSweepAmount ? parseFloat(customSweepAmount) || 0 : maxSweepAmount;

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (effectiveAmount <= 0) return;

    let destinationName = '';
    let destId = '';

    if (selectedDestination === 'savings') {
      const bank = bankAccounts.find(b => b.id === targetBankId) || bankAccounts[0];
      destId = bank?.id || 'savings_fund';
      destinationName = bank ? `${bank.institution || bank.name} (${bank.accountNumberMask || 'Primary'})` : 'High Yield Savings Fund';
    } else if (selectedDestination === 'debt_payoff') {
      const card = cards.find(c => c.id === targetCardId) || cards[0];
      destId = card?.id || 'debt_payoff';
      destinationName = card ? `${card.name} (${card.cardMask || 'Card Dues'})` : 'Credit Card Debt Repayment';
    } else {
      destId = targetCategory;
      destinationName = `Next Month: ${targetCategory}`;
    }

    onConfirmSweep({
      totalUnspentSurplus: maxSweepAmount,
      sweepAmount: effectiveAmount,
      destinationType: selectedDestination,
      destinationId: destId,
      destinationName,
      surplusCategories: surplusSummary.surplusCategories.map(s => ({
        category: s.category,
        unspentAmount: s.unspent
      })),
      notes: notes.trim() || undefined
    });

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30 shadow-inner">
              <PiggyBank className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-white">Month-End Surplus Sweep</h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Surplus Optimizer
                </span>
              </div>
              <p className="text-xs text-slate-400">Put your unspent monthly budget to work toward wealth and debt freedom</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="p-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-2xl font-bold text-white">Surplus Saved Successfully!</h4>
            <p className="text-slate-400 max-w-md text-sm">
              {currency}{effectiveAmount.toLocaleString()} has been safely swept into{' '}
              <span className="text-emerald-400 font-semibold">{selectedDestination.replace('_', ' ')}</span> to boost your savings.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Total Surplus Banner */}
            <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-emerald-950/40 via-slate-900 to-teal-950/30 border border-emerald-500/30 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Total Unused Budget This Month
                  </span>
                  <div className="text-3xl sm:text-4xl font-black text-white mt-1">
                    {currency}{maxSweepAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Accumulated from {surplusSummary.surplusCategories.length} categories with budget remaining
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto max-w-xs pr-1">
                  {surplusSummary.surplusCategories.map(cat => (
                    <span
                      key={cat.category}
                      className="px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-800/80 text-emerald-300 border border-emerald-500/20"
                    >
                      {cat.category}: +{currency}{cat.unspent.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {maxSweepAmount <= 0 ? (
              <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center">
                <AlertCircle className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                <h4 className="text-base font-semibold text-white">No Unspent Budget Remaining</h4>
                <p className="text-xs text-slate-400 mt-1">
                  All budget categories have met or exceeded their planned allocations for this period. No surplus is available to sweep.
                </p>
              </div>
            ) : (
              <>
                {/* Destination Options */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                    Choose Sweep Destination
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Option 1: Savings */}
                    <button
                      type="button"
                      onClick={() => setSelectedDestination('savings')}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        selectedDestination === 'savings'
                          ? 'bg-emerald-500/15 border-emerald-500/60 shadow-lg shadow-emerald-500/10'
                          : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600 hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={`p-2 rounded-xl ${selectedDestination === 'savings' ? 'bg-emerald-500/25 text-emerald-400' : 'bg-slate-700 text-slate-300'}`}>
                          <PiggyBank className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                          Recommended
                        </span>
                      </div>
                      <div className="font-semibold text-sm text-white">High-Yield Savings</div>
                      <p className="text-xs text-slate-400 mt-1">Credit directly into bank emergency reserves</p>
                    </button>

                    {/* Option 2: Debt Payoff */}
                    <button
                      type="button"
                      onClick={() => setSelectedDestination('debt_payoff')}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        selectedDestination === 'debt_payoff'
                          ? 'bg-cyan-500/15 border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                          : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600 hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={`p-2 rounded-xl ${selectedDestination === 'debt_payoff' ? 'bg-cyan-500/25 text-cyan-400' : 'bg-slate-700 text-slate-300'}`}>
                          <CreditCard className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="font-semibold text-sm text-white">Credit Debt Paydown</div>
                      <p className="text-xs text-slate-400 mt-1">Reduce outstanding credit card liabilities</p>
                    </button>

                    {/* Option 3: Rollover */}
                    <button
                      type="button"
                      onClick={() => setSelectedDestination('rollover')}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        selectedDestination === 'rollover'
                          ? 'bg-purple-500/15 border-purple-500/60 shadow-lg shadow-purple-500/10'
                          : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600 hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={`p-2 rounded-xl ${selectedDestination === 'rollover' ? 'bg-purple-500/25 text-purple-400' : 'bg-slate-700 text-slate-300'}`}>
                          <RotateCcw className="w-5 h-5" />
                        </div>
                      </div>
                      <div className="font-semibold text-sm text-white">Next Month Rollover</div>
                      <p className="text-xs text-slate-400 mt-1">Carry forward budget into next month</p>
                    </button>
                  </div>
                </div>

                {/* Sub-form based on selection */}
                <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-4">
                  {selectedDestination === 'savings' && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                        Target Bank / Savings Account
                      </label>
                      {bankAccounts.length > 0 ? (
                        <select
                          value={targetBankId}
                          onChange={(e) => setTargetBankId(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500"
                        >
                          {bankAccounts.map(b => (
                            <option key={b.id} value={b.id}>
                              {b.institution || b.name} - {b.accountNumberMask} (Balance: ${b.balance.toLocaleString()})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="text-xs text-amber-400">
                          No bank accounts found. Balance will be logged into your primary savings record.
                        </p>
                      )}
                    </div>
                  )}

                  {selectedDestination === 'debt_payoff' && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                        Target Credit Card to Pay Down
                      </label>
                      {cards.filter(c => c.cardType === 'Credit' || c.type === 'credit').length > 0 ? (
                        <select
                          value={targetCardId}
                          onChange={(e) => setTargetCardId(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-500"
                        >
                          {cards.filter(c => c.cardType === 'Credit' || c.type === 'credit').map(c => (
                            <option key={c.id} value={c.id}>
                              {c.name} {c.cardMask} (Current Due: ${c.currentBalance.toLocaleString()})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="text-xs text-amber-400">
                          No credit cards on file. Select savings or next month rollover instead.
                        </p>
                      )}
                    </div>
                  )}

                  {selectedDestination === 'rollover' && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                        Carry Forward To Category
                      </label>
                      <select
                        value={targetCategory}
                        onChange={(e) => setTargetCategory(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:outline-none focus:border-purple-500"
                      >
                        {budgetItems.map(item => (
                          <option key={item.category} value={item.category}>
                            {item.category} (Current limit: ${item.estimated.toLocaleString()})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Sweep Amount Input */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                          Sweep Amount ({currency})
                        </label>
                        <button
                          type="button"
                          onClick={() => setCustomSweepAmount(maxSweepAmount.toString())}
                          className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 underline"
                        >
                          Max ({currency}{maxSweepAmount.toLocaleString()})
                        </button>
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                          {currency}
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          min="1"
                          max={maxSweepAmount}
                          value={customSweepAmount}
                          onChange={(e) => setCustomSweepAmount(e.target.value)}
                          placeholder={maxSweepAmount.toString()}
                          className="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                        Notes (Optional)
                      </label>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. End of March budget savings"
                        className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Savings Advice Summary */}
                <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <strong className="text-indigo-300">Smart Savings Tip:</strong> Sweeping unused monthly funds ({currency}{effectiveAmount.toLocaleString()}) directly into savings or paying down credit balances keeps your budget on track and builds wealth effortlessly.
                  </p>
                </div>
              </>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={maxSweepAmount <= 0 || effectiveAmount <= 0 || effectiveAmount > maxSweepAmount}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
              >
                <span>Execute Month-End Sweep</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
