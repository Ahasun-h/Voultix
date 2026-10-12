import React, { useState, useEffect } from "react";
import {
  Coins,
  Check,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Wallet,
  DollarSign,
  PieChart,
  User,
  Briefcase,
  Building,
  CheckCircle2,
  Sliders,
  TrendingUp,
} from "lucide-react";
import {
  BudgetCategory,
  IncomeCategory,
  IncomeFrequency,
  BudgetItem,
  BankAccount,
} from "../types";
import { DEFAULT_CATEGORIES } from "../data/initialData";

export interface CurrencyOption {
  symbol: string;
  code: string;
  name: string;
  region: string;
  flag: string;
}

export const POPULAR_CURRENCIES: CurrencyOption[] = [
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

export interface BasicSetupData {
  currency: string;
  name: string;
  monthlySalary: number;
  incomeStream?: {
    sourceName: string;
    amount: number;
    frequency: IncomeFrequency;
    category: IncomeCategory;
    autoRecordThisMonth: boolean;
  };
  budgetAllocations?: {
    category: BudgetCategory;
    estimated: number;
  }[];
  primaryAccount?: {
    name: string;
    institution: string;
    type: "Checking" | "Savings" | "Emergency Fund" | "Investment / Demat" | "Digital Wallet";
    balance: number;
    color: string;
  };
}

interface CurrencySetupModalProps {
  isOpen: boolean;
  currentCurrency: string;
  initialName?: string;
  monthlySalary?: number;
  allowClose?: boolean;
  onClose?: () => void;
  onConfirm: (currencySymbol: string) => void;
  onCompleteSetup?: (setupData: BasicSetupData) => void;
}

export const CurrencySetupModal: React.FC<CurrencySetupModalProps> = ({
  isOpen,
  currentCurrency,
  initialName = "",
  monthlySalary: defaultMonthlySalary = 30000,
  allowClose = false,
  onClose,
  onConfirm,
  onCompleteSetup,
}) => {
  // Wizard Step (1: Currency & Name, 2: Monthly Income, 3: Budget Plan, 4: Bank Account)
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Currency & Name
  const [selectedSymbol, setSelectedSymbol] = useState<string>(currentCurrency || "₹");
  const [customSymbol, setCustomSymbol] = useState<string>("");
  const [useCustom, setUseCustom] = useState<boolean>(false);
  const [userName, setUserName] = useState<string>(initialName);

  // Step 2: Income
  const [salaryInput, setSalaryInput] = useState<number>(defaultMonthlySalary || 30000);
  const [incomeSource, setIncomeSource] = useState<string>("Primary Salary / Job");
  const [incomeFrequency, setIncomeFrequency] = useState<IncomeFrequency>("Monthly");
  const [incomeCategory, setIncomeCategory] = useState<IncomeCategory>("Salary");
  const [autoRecordIncome, setAutoRecordIncome] = useState<boolean>(true);

  // Step 3: Starter Budget Plan
  const [enableStarterBudget, setEnableStarterBudget] = useState<boolean>(true);
  const [budgetMap, setBudgetMap] = useState<Record<string, number>>({
    "House Rent": 10000,
    "Groceries": 5000,
    "Electricity & Bills": 3000,
    "Food & Dining": 4000,
    "Travel": 3000,
    "Savings": 5000,
  });

  // Step 4: Primary Account
  const [createAccount, setCreateAccount] = useState<boolean>(true);
  const [accountName, setAccountName] = useState<string>("Main Checking Account");
  const [institutionName, setInstitutionName] = useState<string>("Primary Bank");
  const [accountType, setAccountType] = useState<"Checking" | "Savings" | "Emergency Fund" | "Investment / Demat" | "Digital Wallet">("Checking");
  const [openingBalance, setOpeningBalance] = useState<number>(10000);

  useEffect(() => {
    if (isOpen) {
      if (currentCurrency) setSelectedSymbol(currentCurrency);
      if (initialName) setUserName(initialName);
      if (defaultMonthlySalary > 0) {
        setSalaryInput(defaultMonthlySalary);
        applyFiftyThirtyTwentyRule(defaultMonthlySalary);
      }
    }
  }, [isOpen, currentCurrency, initialName, defaultMonthlySalary]);

  if (!isOpen) return null;

  const activeSymbol = useCustom && customSymbol.trim() ? customSymbol.trim() : selectedSymbol;

  const applyFiftyThirtyTwentyRule = (salary: number) => {
    if (salary <= 0) return;
    setBudgetMap({
      "House Rent": Math.round(salary * 0.25),
      "Groceries": Math.round(salary * 0.15),
      "Electricity & Bills": Math.round(salary * 0.10),
      "Food & Dining": Math.round(salary * 0.15),
      "Travel": Math.round(salary * 0.10),
      "Savings": Math.round(salary * 0.15),
      "Emergency Fund": Math.round(salary * 0.10),
    });
  };

  const totalAllocatedBudget = Object.values(budgetMap).reduce((a, b) => a + (Number(b) || 0), 0);

  const handleFinishSetup = () => {
    const allocations = enableStarterBudget
      ? Object.entries(budgetMap)
          .filter(([_, amt]) => Number(amt) > 0)
          .map(([cat, amt]) => ({
            category: cat as BudgetCategory,
            estimated: Number(amt),
          }))
      : [];

    const setupPayload: BasicSetupData = {
      currency: activeSymbol,
      name: userName.trim() || "Vault Owner",
      monthlySalary: salaryInput || 0,
      incomeStream:
        salaryInput > 0
          ? {
              sourceName: incomeSource.trim() || "Primary Salary",
              amount: salaryInput,
              frequency: incomeFrequency,
              category: incomeCategory,
              autoRecordThisMonth: autoRecordIncome,
            }
          : undefined,
      budgetAllocations: allocations,
      primaryAccount:
        createAccount && (accountName.trim() || openingBalance >= 0)
          ? {
              name: accountName.trim() || "Primary Bank",
              institution: institutionName.trim() || "Bank",
              type: accountType,
              balance: openingBalance || 0,
              color: "#10b981",
            }
          : undefined,
    };

    if (onCompleteSetup) {
      onCompleteSetup(setupPayload);
    } else {
      onConfirm(activeSymbol);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92dvh] my-auto">
        
        {/* Top Header Banner */}
        <div className="p-4 sm:p-6 bg-gradient-to-br from-emerald-600 via-teal-700 to-indigo-900 text-white relative shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
                {step === 1 && <Coins className="w-6 h-6 text-white" />}
                {step === 2 && <DollarSign className="w-6 h-6 text-white" />}
                {step === 3 && <PieChart className="w-6 h-6 text-white" />}
                {step === 4 && <Wallet className="w-6 h-6 text-white" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white">
                    Step {step} of 4 • Essential Setup
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-display mt-0.5">
                  {step === 1 && "Identity & Preferred Currency"}
                  {step === 2 && "Monthly Income & Salary"}
                  {step === 3 && "Starter Budget Blueprint"}
                  {step === 4 && "Primary Wallet / Bank Account"}
                </h2>
                <p className="text-xs text-emerald-100/90 mt-0.5 line-clamp-1">
                  {step === 1 && "Set your profile name and global currency for all balances & reports."}
                  {step === 2 && "Define your core monthly cash flow to calculate savings and limits."}
                  {step === 3 && "Allocate monthly spending caps across essential household categories."}
                  {step === 4 && "Link your starting account balance to begin tracking transactions."}
                </p>
              </div>
            </div>

            {allowClose && onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-white/70 hover:text-white text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition-all shrink-0"
              >
                Close
              </button>
            )}
          </div>

          {/* Stepper Progress Bar */}
          <div className="mt-4 pt-3 border-t border-white/15 grid grid-cols-4 gap-2">
            {[
              { num: 1, label: "Currency" },
              { num: 2, label: "Income" },
              { num: 3, label: "Budget" },
              { num: 4, label: "Account" },
            ].map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num as any)}
                className={`text-left group cursor-pointer transition-all ${
                  step === s.num
                    ? "opacity-100"
                    : step > s.num
                    ? "opacity-80 hover:opacity-100"
                    : "opacity-40"
                }`}
              >
                <div
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    step >= s.num ? "bg-white" : "bg-white/20"
                  }`}
                />
                <div className="text-[10px] font-bold mt-1 tracking-tight truncate">
                  {s.num}. {s.label}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Live Preview Strip */}
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4 text-xs shrink-0">
          <div className="flex items-center gap-1.5 text-slate-600 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Active Preview:</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto">
            <div className="bg-white px-2.5 py-1 rounded-lg border border-slate-200 flex items-center gap-1.5 shrink-0">
              <span className="text-slate-400 text-[11px]">User:</span>
              <span className="font-bold text-slate-800">{userName.trim() || "Vault Owner"}</span>
            </div>
            <div className="bg-white px-2.5 py-1 rounded-lg border border-slate-200 flex items-center gap-1.5 shrink-0">
              <span className="text-slate-400 text-[11px]">Salary:</span>
              <span className="font-bold text-emerald-700 font-display">
                {activeSymbol}{salaryInput.toLocaleString()}
              </span>
            </div>
            {totalAllocatedBudget > 0 && (
              <div className="bg-white px-2.5 py-1 rounded-lg border border-slate-200 flex items-center gap-1.5 shrink-0">
                <span className="text-slate-400 text-[11px]">Budget:</span>
                <span className="font-bold text-indigo-700 font-display">
                  {activeSymbol}{totalAllocatedBudget.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          
          {/* STEP 1: IDENTITY & CURRENCY */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Profile Display Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Your Full Name / Display Name:
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="e.g. Habiba Hasun, Alex Rivera"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>
              </div>

              {/* Standard Currency Grid */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select System Currency:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {POPULAR_CURRENCIES.map((c) => {
                    const isSelected = !useCustom && selectedSymbol === c.symbol;
                    return (
                      <button
                        key={`${c.code}-${c.symbol}`}
                        type="button"
                        onClick={() => {
                          setSelectedSymbol(c.symbol);
                          setUseCustom(false);
                        }}
                        className={`p-2.5 sm:p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20 shadow-xs"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/70"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <span className="text-xl leading-none">{c.flag}</span>
                          <span className="text-lg font-black font-display text-slate-900">
                            {c.symbol}
                          </span>
                        </div>
                        <div className="mt-1.5">
                          <div className="font-bold text-xs text-slate-900">{c.code}</div>
                          <div className="text-[10px] text-slate-500 truncate">{c.name}</div>
                        </div>
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Currency Option */}
                <div className="mt-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      id="custom-curr"
                      checked={useCustom}
                      onChange={() => setUseCustom(true)}
                      className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <label htmlFor="custom-curr" className="text-xs font-semibold text-slate-700 cursor-pointer">
                      Enter Custom Currency Symbol:
                    </label>
                  </div>
                  {useCustom && (
                    <div className="mt-2.5 flex items-center gap-2 pl-6">
                      <input
                        type="text"
                        placeholder="e.g. ₦, ₱, ₩, zł"
                        value={customSymbol}
                        onChange={(e) => setCustomSymbol(e.target.value)}
                        maxLength={5}
                        className="w-28 px-3 py-1.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold bg-white"
                      />
                      <span className="text-xs text-slate-500">Supported up to 5 characters</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: MONTHLY INCOME & SALARY */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 flex items-start gap-3">
                <Briefcase className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-950">
                  <span className="font-bold">Why is this needed?</span>
                  <p className="text-emerald-800/90 mt-0.5">
                    Your monthly income establishes your baseline savings ratio, debt-to-income limits, and automated budget allocations.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Monthly Base Salary / Net Income:
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-black text-slate-500 font-display text-base">
                    {activeSymbol}
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={salaryInput || ""}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setSalaryInput(val);
                      if (val > 0) applyFiftyThirtyTwentyRule(val);
                    }}
                    placeholder="e.g. 50000"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-display transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Source / Employer Name:
                  </label>
                  <input
                    type="text"
                    value={incomeSource}
                    onChange={(e) => setIncomeSource(e.target.value)}
                    placeholder="e.g. Primary Job / Tech Corp"
                    className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Payment Frequency:
                  </label>
                  <select
                    value={incomeFrequency}
                    onChange={(e) => setIncomeFrequency(e.target.value as IncomeFrequency)}
                    className="w-full px-3 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all cursor-pointer"
                  >
                    <option value="Monthly">Monthly (Once a month)</option>
                    <option value="Bi-Weekly">Bi-Weekly (Every 2 weeks)</option>
                    <option value="Weekly">Weekly</option>
                    <option value="One-Time">One-Time / Contract</option>
                  </select>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3">
                <input
                  type="checkbox"
                  id="auto-record-income"
                  checked={autoRecordIncome}
                  onChange={(e) => setAutoRecordIncome(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <label htmlFor="auto-record-income" className="text-xs font-semibold text-slate-800 cursor-pointer">
                  Auto-record this month's initial salary in your Incomes stream
                </label>
              </div>
            </div>
          )}

          {/* STEP 3: STARTER BUDGET PLAN */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="enable-starter-budget"
                    checked={enableStarterBudget}
                    onChange={(e) => setEnableStarterBudget(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <label htmlFor="enable-starter-budget" className="text-xs font-bold text-slate-900 cursor-pointer">
                    Enable Starter Budget Plan
                  </label>
                </div>

                {enableStarterBudget && salaryInput > 0 && (
                  <button
                    type="button"
                    onClick={() => applyFiftyThirtyTwentyRule(salaryInput)}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-all active:scale-95 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Apply 50/30/20 Rule</span>
                  </button>
                )}
              </div>

              {enableStarterBudget ? (
                <div className="space-y-3">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-600">Total Monthly Budget:</span>
                    <span className={`font-display text-sm ${totalAllocatedBudget > salaryInput && salaryInput > 0 ? "text-rose-600" : "text-emerald-700"}`}>
                      {activeSymbol}{totalAllocatedBudget.toLocaleString()}
                      {salaryInput > 0 && (
                        <span className="text-slate-400 font-normal text-xs ml-1.5">
                          ({Math.round((totalAllocatedBudget / salaryInput) * 100)}% of income)
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                    {DEFAULT_CATEGORIES.slice(0, 8).map((cat) => {
                      const amount = budgetMap[cat] || 0;
                      return (
                        <div
                          key={cat}
                          className="p-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 flex items-center justify-between gap-2 shadow-2xs"
                        >
                          <span className="text-xs font-semibold text-slate-800 truncate">{cat}</span>
                          <div className="relative w-28 shrink-0">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                              {activeSymbol}
                            </span>
                            <input
                              type="number"
                              min="0"
                              step="200"
                              value={amount || ""}
                              onChange={(e) => {
                                const val = Number(e.target.value) || 0;
                                setBudgetMap((prev) => ({
                                  ...prev,
                                  [cat]: val,
                                }));
                              }}
                              placeholder="0"
                              className="w-full pl-6 pr-2 py-1 text-right text-xs font-bold text-slate-900 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500 font-display"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-center">
                  <p className="text-xs text-slate-500">
                    Starter budget skipped. You can manually create budget items at any time in the Budgets tab.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: PRIMARY BANK / WALLET ACCOUNT */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="create-account-toggle"
                  checked={createAccount}
                  onChange={(e) => setCreateAccount(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <label htmlFor="create-account-toggle" className="text-xs font-bold text-slate-900 cursor-pointer">
                  Create Initial Bank / Payment Account
                </label>
              </div>

              {createAccount ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Account / Wallet Nickname:
                    </label>
                    <div className="relative">
                      <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value)}
                        placeholder="e.g. Main Checking, HDFC Salary, bKash, Cash Wallet"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Account Type:
                      </label>
                      <select
                        value={accountType}
                        onChange={(e) => setAccountType(e.target.value as any)}
                        className="w-full px-3 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all cursor-pointer"
                      >
                        <option value="Checking">Checking Account</option>
                        <option value="Savings">Savings Account</option>
                        <option value="Digital Wallet">Digital Wallet / MFS (bKash/UPI)</option>
                        <option value="Emergency Fund">Emergency Fund</option>
                        <option value="Investment / Demat">Investment / Demat</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Starting Balance:
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-500 text-xs">
                          {activeSymbol}
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="500"
                          value={openingBalance || ""}
                          onChange={(e) => setOpeningBalance(Number(e.target.value) || 0)}
                          placeholder="e.g. 10000"
                          className="w-full pl-8 pr-3 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-display transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Account Card Preview */}
                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-md border border-slate-700 mt-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-400">{accountType}</span>
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="mt-2 font-bold text-sm">{accountName || "Primary Account"}</div>
                    <div className="mt-2 text-lg font-black font-display text-emerald-400">
                      {activeSymbol}{openingBalance.toLocaleString()}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-center">
                  <p className="text-xs text-slate-500">
                    You can add bank accounts and credit cards anytime from the Accounts & Cards module.
                  </p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer Navigation Bar */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div>
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev - 1) as any)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="hidden sm:inline">Encrypted Vault Storage</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {step < 4 ? (
              <>
                <button
                  type="button"
                  onClick={handleFinishSetup}
                  className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  Quick Save & Finish
                </button>
                <button
                  type="button"
                  onClick={() => setStep((prev) => (prev + 1) as any)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleFinishSetup}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 active:scale-95 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Setup & Launch Vault</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
