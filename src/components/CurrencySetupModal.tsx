import React, { useState } from "react";
import { Coins, Check, Globe, Sparkles, ArrowRight, ShieldCheck } from "lucide-react";

interface CurrencyOption {
  symbol: string;
  code: string;
  name: string;
  region: string;
  flag: string;
}

const POPULAR_CURRENCIES: CurrencyOption[] = [
  { symbol: "₹", code: "INR", name: "Indian Rupee", region: "India", flag: "🇮🇳" },
  { symbol: "$", code: "USD", name: "US Dollar", region: "United States", flag: "🇺🇸" },
  { symbol: "€", code: "EUR", name: "Euro", region: "Eurozone", flag: "🇪🇺" },
  { symbol: "£", code: "GBP", name: "British Pound", region: "United Kingdom", flag: "🇬🇧" },
  { symbol: "৳", code: "BDT", name: "Bangladeshi Taka (৳)", region: "Bangladesh", flag: "🇧🇩" },
  { symbol: "Tk", code: "BDT", name: "Bangladeshi Taka (Tk)", region: "Bangladesh", flag: "🇧🇩" },
  { symbol: "AED", code: "AED", name: "UAE Dirham", region: "United Arab Emirates", flag: "🇦🇪" },
  { symbol: "¥", code: "JPY", name: "Japanese Yen", region: "Japan", flag: "🇯🇵" },
  { symbol: "C$", code: "CAD", name: "Canadian Dollar", region: "Canada", flag: "🇨🇦" },
  { symbol: "A$", code: "AUD", name: "Australian Dollar", region: "Australia", flag: "🇦🇺" },
  { symbol: "S$", code: "SGD", name: "Singapore Dollar", region: "Singapore", flag: "🇸🇬" },
  { symbol: "SAR", code: "SAR", name: "Saudi Riyal", region: "Saudi Arabia", flag: "🇸🇦" },
  { symbol: "CHF", code: "CHF", name: "Swiss Franc", region: "Switzerland", flag: "🇨🇭" },
];

interface CurrencySetupModalProps {
  isOpen: boolean;
  currentCurrency: string;
  onConfirm: (currencySymbol: string) => void;
  monthlySalary?: number;
  allowClose?: boolean;
  onClose?: () => void;
}

export const CurrencySetupModal: React.FC<CurrencySetupModalProps> = ({
  isOpen,
  currentCurrency,
  onConfirm,
  monthlySalary = 32300,
  allowClose = false,
  onClose,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(currentCurrency || "₹");
  const [customSymbol, setCustomSymbol] = useState<string>("");
  const [useCustom, setUseCustom] = useState<boolean>(false);

  if (!isOpen) return null;

  const activeSymbol = useCustom && customSymbol.trim() ? customSymbol.trim() : selectedSymbol;

  const handleConfirm = () => {
    onConfirm(activeSymbol);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90dvh] my-auto">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-br from-emerald-600 to-teal-800 text-white relative shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center border border-white/20">
              <Coins className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white">
                  Step 1 • Mandatory Account Setup
                </span>
              </div>
              <h2 className="text-xl font-bold font-display mt-1">Select Your Preferred Currency</h2>
              <p className="text-xs text-emerald-100 mt-0.5">
                All daily expenses, monthly budgets, AI recommendations, and receipt OCR calculations will use this currency.
              </p>
            </div>
          </div>
        </div>

        {/* Live Preview Box */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span className="text-xs text-slate-600 font-medium">Live Format Preview:</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="text-slate-500 mr-1.5">Salary:</span>
              <span className="font-bold text-slate-900 font-display">
                {activeSymbol}{monthlySalary.toLocaleString()}
              </span>
            </div>
            <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="text-slate-500 mr-1.5">Travel Limit:</span>
              <span className="font-bold text-slate-900 font-display">
                {activeSymbol}3,500
              </span>
            </div>
          </div>
        </div>

        {/* Currency Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Choose Standard Currency:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {POPULAR_CURRENCIES.map((c) => {
              const isSelected = !useCustom && selectedSymbol === c.symbol;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    setSelectedSymbol(c.symbol);
                    setUseCustom(false);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20 shadow-xs"
                      : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xl leading-none">{c.flag}</span>
                    <span className="text-lg font-black font-display text-slate-900">
                      {c.symbol}
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="font-bold text-xs text-slate-900">{c.code}</div>
                    <div className="text-[11px] text-slate-500 truncate">{c.name}</div>
                  </div>
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Custom Currency Option */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                id="custom-curr"
                checked={useCustom}
                onChange={() => setUseCustom(true)}
                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
              />
              <label htmlFor="custom-curr" className="text-xs font-medium text-slate-700">
                Or enter custom currency symbol:
              </label>
            </div>
            {useCustom && (
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="e.g. ₦, ₱, ₩, zł"
                  value={customSymbol}
                  onChange={(e) => setCustomSymbol(e.target.value)}
                  maxLength={5}
                  className="w-32 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                />
                <span className="text-xs text-slate-500">Enter up to 5 characters</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Saved securely to your Firebase profile</span>
          </div>

          <div className="flex items-center gap-2">
            {allowClose && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-800 transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={handleConfirm}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all"
            >
              <span>Confirm & Set {activeSymbol}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
