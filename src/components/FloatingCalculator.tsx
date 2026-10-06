import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Calculator,
  X,
  RotateCcw,
  Copy,
  Check,
  History,
  Percent,
  Divide,
  Minus,
  Plus,
  Equal,
  Delete,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

interface FloatingCalculatorProps {
  currency?: string;
}

interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

export const FloatingCalculator: React.FC<FloatingCalculatorProps> = ({
  currency = "₹",
}) => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [expression, setExpression] = useState("");
  const [displayValue, setDisplayValue] = useState("0");
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showFinanceTools, setShowFinanceTools] = useState(true);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem("voultix_calc_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const calcRef = useRef<HTMLDivElement>(null);

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("voultix_calc_history", JSON.stringify(history.slice(0, 20)));
    } catch {}
  }, [history]);

  // Safe arithmetic evaluator
  const calculateResult = useCallback(
    (left: number, op: string, right: number): number => {
      switch (op) {
        case "+":
          return left + right;
        case "-":
          return left - right;
        case "×":
        case "*":
          return left * right;
        case "÷":
        case "/":
          return right !== 0 ? left / right : NaN;
        default:
          return right;
      }
    },
    []
  );

  const inputDigit = useCallback((digit: string) => {
    setDisplayValue((prev) => {
      if (waitingForOperand) {
        setWaitingForOperand(false);
        return digit;
      }
      if (prev === "0") return digit;
      if (prev.length >= 14) return prev; // Limit length
      return prev + digit;
    });
  }, [waitingForOperand]);

  const inputDecimal = useCallback(() => {
    setDisplayValue((prev) => {
      if (waitingForOperand) {
        setWaitingForOperand(false);
        return "0.";
      }
      if (!prev.includes(".")) {
        return prev + ".";
      }
      return prev;
    });
  }, [waitingForOperand]);

  const clearAll = useCallback(() => {
    setDisplayValue("0");
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(false);
    setExpression("");
  }, []);

  const backspace = useCallback(() => {
    setDisplayValue((prev) => {
      if (waitingForOperand) return prev;
      if (prev.length <= 1 || prev === "0") return "0";
      return prev.slice(0, -1);
    });
  }, [waitingForOperand]);

  const toggleSign = useCallback(() => {
    setDisplayValue((prev) => {
      const val = parseFloat(prev);
      if (isNaN(val)) return "0";
      return String(-val);
    });
  }, []);

  const performOperation = useCallback(
    (nextOperator: string) => {
      const inputValue = parseFloat(displayValue);

      if (prevValue === null) {
        setPrevValue(inputValue);
        setExpression(`${inputValue} ${nextOperator}`);
      } else if (operator) {
        const currentValue = prevValue || 0;
        const newResult = calculateResult(currentValue, operator, inputValue);

        if (isNaN(newResult) || !isFinite(newResult)) {
          setDisplayValue("Error");
          setPrevValue(null);
          setOperator(null);
          setExpression("");
          setWaitingForOperand(true);
          return;
        }

        const roundedResult = Math.round(newResult * 10000) / 10000;
        setPrevValue(roundedResult);
        setDisplayValue(String(roundedResult));
        setExpression(`${roundedResult} ${nextOperator}`);
      }

      setWaitingForOperand(true);
      setOperator(nextOperator);
    },
    [displayValue, prevValue, operator, calculateResult]
  );

  const performEquals = useCallback(() => {
    const inputValue = parseFloat(displayValue);

    if (operator && prevValue !== null) {
      const result = calculateResult(prevValue, operator, inputValue);

      if (isNaN(result) || !isFinite(result)) {
        setDisplayValue("Error");
      } else {
        const rounded = Math.round(result * 10000) / 10000;
        const fullExpr = `${prevValue} ${operator} ${inputValue}`;
        setDisplayValue(String(rounded));
        setExpression(`${fullExpr} =`);

        // Record history
        const newHistoryItem: HistoryItem = {
          id: `calc-${Date.now()}`,
          expression: fullExpr,
          result: String(rounded),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setHistory((prev) => [newHistoryItem, ...prev.slice(0, 19)]);
      }

      setPrevValue(null);
      setOperator(null);
      setWaitingForOperand(true);
    }
  }, [displayValue, operator, prevValue, calculateResult]);

  // Quick Financial Helpers
  const applyPercentage = useCallback(() => {
    const current = parseFloat(displayValue);
    if (isNaN(current)) return;

    if (prevValue !== null && operator) {
      // In expression: e.g. 500 + 10% -> 10% of 500 = 50
      const percentValue = (prevValue * current) / 100;
      setDisplayValue(String(Math.round(percentValue * 10000) / 10000));
    } else {
      // Direct percentage: 50 -> 0.5
      setDisplayValue(String(current / 100));
    }
  }, [displayValue, prevValue, operator]);

  const applyGstTax = useCallback(
    (taxPercent: number) => {
      const current = parseFloat(displayValue);
      if (isNaN(current) || current <= 0) return;
      const withTax = current * (1 + taxPercent / 100);
      const rounded = Math.round(withTax * 100) / 100;
      setExpression(`${current} + ${taxPercent}% Tax =`);
      setDisplayValue(String(rounded));

      setHistory((prev) => [
        {
          id: `calc-${Date.now()}`,
          expression: `${current} + ${taxPercent}% Tax`,
          result: String(rounded),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
        ...prev.slice(0, 19),
      ]);
      setWaitingForOperand(true);
    },
    [displayValue]
  );

  const applyDiscount = useCallback(
    (discPercent: number) => {
      const current = parseFloat(displayValue);
      if (isNaN(current) || current <= 0) return;
      const discounted = current * (1 - discPercent / 100);
      const rounded = Math.round(discounted * 100) / 100;
      setExpression(`${current} - ${discPercent}% Off =`);
      setDisplayValue(String(rounded));

      setHistory((prev) => [
        {
          id: `calc-${Date.now()}`,
          expression: `${current} - ${discPercent}% Off`,
          result: String(rounded),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
        ...prev.slice(0, 19),
      ]);
      setWaitingForOperand(true);
    },
    [displayValue]
  );

  const applySplit = useCallback(
    (peopleCount: number) => {
      const current = parseFloat(displayValue);
      if (isNaN(current) || current <= 0) return;
      const perPerson = Math.round((current / peopleCount) * 100) / 100;
      setExpression(`${current} ÷ ${peopleCount} People =`);
      setDisplayValue(String(perPerson));

      setHistory((prev) => [
        {
          id: `calc-${Date.now()}`,
          expression: `${current} ÷ ${peopleCount} People`,
          result: String(perPerson),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
        ...prev.slice(0, 19),
      ]);
      setWaitingForOperand(true);
    },
    [displayValue]
  );

  const copyToClipboard = useCallback(() => {
    navigator.clipboard.writeText(displayValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [displayValue]);

  // Global Keyboard listener when open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input/textarea elsewhere
      const target = e.target as HTMLElement;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }

      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        inputDigit(e.key);
      } else if (e.key === ".") {
        e.preventDefault();
        inputDecimal();
      } else if (e.key === "+" || e.key === "-") {
        e.preventDefault();
        performOperation(e.key);
      } else if (e.key === "*") {
        e.preventDefault();
        performOperation("×");
      } else if (e.key === "/") {
        e.preventDefault();
        performOperation("÷");
      } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        performEquals();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backspace();
      } else if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
      } else if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        clearAll();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, inputDigit, inputDecimal, performOperation, performEquals, backspace, clearAll]);

  // Format large display value with commas
  const formattedDisplay = (() => {
    if (displayValue === "Error") return "Error";
    const parts = displayValue.split(".");
    const integerPart = parts[0];
    const decimalPart = parts.length > 1 ? `.${parts[1]}` : "";
    const parsed = Number(integerPart);
    if (!isNaN(parsed)) {
      return parsed.toLocaleString("en-US") + decimalPart;
    }
    return displayValue;
  })();

  return (
    <>
      {/* FLOATING ACTION LAUNCHER BUTTON */}
      <div className="fixed bottom-20 md:bottom-6 right-4 md:right-32 z-40 flex items-center">
        <button
          type="button"
          id="floating-calculator-btn"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open financial calculator"
          title={isOpen ? "Close Calculator" : "Quick Financial Calculator"}
          className={`group flex items-center gap-2 px-3.5 py-3 rounded-full text-white shadow-xl transition-all border font-bold text-xs cursor-pointer select-none ${
            isOpen
              ? "bg-slate-900 border-slate-700 shadow-slate-900/50 scale-105"
              : "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 border-emerald-400/30 shadow-emerald-950/40 hover:scale-105 active:scale-95"
          }`}
        >
          <div className="relative">
            <Calculator className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-12 text-emerald-400" : "group-hover:scale-110"}`} />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
          </div>
          <span className="hidden sm:inline font-display tracking-tight">
            {isOpen ? t("calc.close", "Close Calc") : t("nav.calculator", "Calculator")}
          </span>
        </button>
      </div>

      {/* FLOATING CALCULATOR POPUP MODAL */}
      {isOpen && (
        <div
          ref={calcRef}
          role="dialog"
          aria-label="Financial Calculator Window"
          className="fixed bottom-28 md:bottom-20 right-3 sm:right-6 md:right-32 z-50 w-[310px] sm:w-[340px] bg-slate-950/95 backdrop-blur-2xl border border-slate-800 rounded-3xl shadow-2xl shadow-black/80 overflow-hidden text-slate-100 animate-in fade-in zoom-in-95 duration-200 select-none font-sans"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-slate-900/80 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <Calculator className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-extrabold font-display tracking-tight text-white">
                {t("calc.title", "Voultix Calculator")}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                title="Calculation History"
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  showHistory
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                <History className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* History Overlay Drawer */}
          {showHistory && (
            <div className="p-3 bg-slate-900 border-b border-slate-800 max-h-48 overflow-y-auto space-y-1.5 text-xs animate-fadeIn">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {t("calc.history", "Recent Calculations")} ({history.length})
                </span>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="text-[10px] text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                  >
                    {t("calc.clear_all", "Clear All")}
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <p className="text-[11px] text-slate-500 py-3 text-center italic">
                  {t("calc.no_history", "No calculation history yet.")}
                </p>
              ) : (
                history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDisplayValue(item.result);
                      setExpression(item.expression + " =");
                      setShowHistory(false);
                    }}
                    className="w-full text-left p-1.5 rounded-lg hover:bg-slate-800/80 transition-colors flex items-center justify-between group cursor-pointer"
                  >
                    <div>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {item.expression} =
                      </span>
                      <span className="text-xs font-bold text-emerald-400 font-mono">
                        {item.result}
                      </span>
                    </div>
                    <span className="text-[9px] text-slate-600 group-hover:text-slate-400">
                      {item.timestamp}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}

          {/* Calculator Display Screen */}
          <div className="px-4 pt-3 pb-2.5 bg-gradient-to-b from-slate-900/50 to-slate-950 flex flex-col justify-end text-right">
            {/* Expression Row */}
            <div className="min-h-[18px] text-[11px] font-mono text-slate-400 overflow-x-auto whitespace-nowrap scrollbar-none tracking-wide">
              {expression || "Ready"}
            </div>

            {/* Main Result Display */}
            <div className="flex items-baseline justify-between gap-2 mt-0.5">
              <span className="text-xs font-mono font-bold text-slate-500 select-none">
                {currency}
              </span>
              <div
                className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight overflow-x-auto whitespace-nowrap scrollbar-none max-w-[240px]"
                title={displayValue}
              >
                {formattedDisplay}
              </div>
            </div>

            {/* Action Bar: Copy Result & Quick Info */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 mt-2">
              <button
                type="button"
                onClick={copyToClipboard}
                className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
                title="Copy result to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400 font-semibold">{t("action.copied", "Copied!")}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-slate-400" />
                    <span>{t("action.copy", "Copy")}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowFinanceTools(!showFinanceTools)}
                className="flex items-center gap-1 text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Finance Shortcuts</span>
                {showFinanceTools ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>

          {/* Quick Finance Tools Drawer (Tax / Discount / Split) */}
          {showFinanceTools && (
            <div className="px-3 py-2 bg-slate-900/60 border-y border-slate-800/70 space-y-1.5 animate-fadeIn">
              {/* GST / Tax row */}
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-slate-400 uppercase tracking-wider">
                  + Tax / GST:
                </span>
                <div className="flex items-center gap-1">
                  {[5, 12, 18, 28].map((tax) => (
                    <button
                      key={tax}
                      type="button"
                      onClick={() => applyGstTax(tax)}
                      className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white font-bold font-mono transition-colors cursor-pointer"
                      title={`Add ${tax}% GST`}
                    >
                      +{tax}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Discount & Split row */}
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-slate-400 uppercase tracking-wider">
                  - Discount:
                </span>
                <div className="flex items-center gap-1">
                  {[10, 20, 50].map((disc) => (
                    <button
                      key={disc}
                      type="button"
                      onClick={() => applyDiscount(disc)}
                      className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-emerald-600 text-slate-300 hover:text-white font-bold font-mono transition-colors cursor-pointer"
                      title={`Apply ${disc}% Discount`}
                    >
                      -{disc}%
                    </button>
                  ))}
                  <span className="text-slate-600 mx-0.5">|</span>
                  <button
                    type="button"
                    onClick={() => applySplit(2)}
                    className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-cyan-600 text-slate-300 hover:text-white font-bold font-mono transition-colors cursor-pointer"
                    title="Split by 2 people"
                  >
                    ÷2
                  </button>
                  <button
                    type="button"
                    onClick={() => applySplit(3)}
                    className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-cyan-600 text-slate-300 hover:text-white font-bold font-mono transition-colors cursor-pointer"
                    title="Split by 3 people"
                  >
                    ÷3
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Standard Keypad Grid */}
          <div className="p-3 grid grid-cols-4 gap-1.5 bg-slate-950">
            {/* Row 1 */}
            <button
              type="button"
              onClick={clearAll}
              className="py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 font-bold text-xs active:scale-95 transition-all cursor-pointer"
              title="Clear All (C)"
            >
              AC
            </button>
            <button
              type="button"
              onClick={toggleSign}
              className="py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-bold text-xs active:scale-95 transition-all cursor-pointer"
              title="Toggle Sign (±)"
            >
              ±
            </button>
            <button
              type="button"
              onClick={applyPercentage}
              className="py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-bold text-xs active:scale-95 transition-all cursor-pointer"
              title="Percentage (%)"
            >
              %
            </button>
            <button
              type="button"
              onClick={() => performOperation("÷")}
              className={`py-2.5 rounded-xl font-bold text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center ${
                operator === "÷"
                  ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/40 ring-2 ring-indigo-400"
                  : "bg-indigo-600/90 hover:bg-indigo-500 text-white"
              }`}
            >
              ÷
            </button>

            {/* Row 2 */}
            <button
              type="button"
              onClick={() => inputDigit("7")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              7
            </button>
            <button
              type="button"
              onClick={() => inputDigit("8")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              8
            </button>
            <button
              type="button"
              onClick={() => inputDigit("9")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              9
            </button>
            <button
              type="button"
              onClick={() => performOperation("×")}
              className={`py-2.5 rounded-xl font-bold text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center ${
                operator === "×"
                  ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/40 ring-2 ring-indigo-400"
                  : "bg-indigo-600/90 hover:bg-indigo-500 text-white"
              }`}
            >
              ×
            </button>

            {/* Row 3 */}
            <button
              type="button"
              onClick={() => inputDigit("4")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              4
            </button>
            <button
              type="button"
              onClick={() => inputDigit("5")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              5
            </button>
            <button
              type="button"
              onClick={() => inputDigit("6")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              6
            </button>
            <button
              type="button"
              onClick={() => performOperation("-")}
              className={`py-2.5 rounded-xl font-bold text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center ${
                operator === "-"
                  ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/40 ring-2 ring-indigo-400"
                  : "bg-indigo-600/90 hover:bg-indigo-500 text-white"
              }`}
            >
              -
            </button>

            {/* Row 4 */}
            <button
              type="button"
              onClick={() => inputDigit("1")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              1
            </button>
            <button
              type="button"
              onClick={() => inputDigit("2")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              2
            </button>
            <button
              type="button"
              onClick={() => inputDigit("3")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              3
            </button>
            <button
              type="button"
              onClick={() => performOperation("+")}
              className={`py-2.5 rounded-xl font-bold text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center ${
                operator === "+"
                  ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/40 ring-2 ring-indigo-400"
                  : "bg-indigo-600/90 hover:bg-indigo-500 text-white"
              }`}
            >
              +
            </button>

            {/* Row 5 */}
            <button
              type="button"
              onClick={() => inputDigit("0")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => inputDigit("00")}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-xs active:scale-95 transition-all cursor-pointer font-mono"
            >
              00
            </button>
            <button
              type="button"
              onClick={inputDecimal}
              className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/70 text-slate-100 font-bold text-sm active:scale-95 transition-all cursor-pointer font-mono"
            >
              .
            </button>
            <button
              type="button"
              onClick={performEquals}
              className="py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-sm shadow-lg shadow-emerald-950/40 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
              title="Calculate (=)"
            >
              =
            </button>
          </div>

          {/* Footer note with Backspace shortcut */}
          <div className="px-4 py-2 bg-slate-900/60 border-t border-slate-800/50 flex items-center justify-between text-[10px] text-slate-500">
            <span>⌨️ {t("calc.keyboard_hint", "Keyboard input supported")}</span>
            <button
              type="button"
              onClick={backspace}
              className="flex items-center gap-1 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              title="Delete last character (Backspace)"
            >
              <Delete className="w-3 h-3" />
              <span>{t("calc.backspace", "Backspace")}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
