import React, { useState } from "react";
import {
  TrendingUp,
  Shield,
  Target,
  Sparkles,
  RefreshCw,
  Send,
  HelpCircle,
  CheckCircle2,
  PieChart,
  ArrowRight,
  Lightbulb,
  AlertCircle,
  X,
} from "lucide-react";
import { RiskProfile, InvestmentGoal, InvestmentAdviceResponse, FinancialHealthMetrics, BudgetItem } from "../types";
import { formatCurrency } from "../utils/finance";

interface InvestmentAdvisorProps {
  metrics: FinancialHealthMetrics;
  currency: string;
  isVaultUnlocked: boolean;
  budgetItems: BudgetItem[];
}

interface AdviceViewData {
  riskProfile: RiskProfile;
  recommendedAllocation: { assetClass: string; percentage: number; recommendedSipAmount: number }[];
  strategyOverview: string;
  actionableSteps: string[];
  projectedGrowth: {
    estimatedAnnualReturn: number;
    projectedValue3Years: number;
    projectedValue5Years: number;
    projectedValue10Years: number;
  };
  riskWarning: string;
}

export const InvestmentAdvisor: React.FC<InvestmentAdvisorProps> = ({
  metrics,
  currency,
  isVaultUnlocked,
  budgetItems,
}) => {
  // User risk profile & goal inputs
  const [riskProfile, setRiskProfile] = useState<RiskProfile>("Moderate");
  const [primaryGoal, setPrimaryGoal] = useState<InvestmentGoal>("Wealth Accumulation");
  const [timeHorizonYears, setTimeHorizonYears] = useState<number>(5);
  const [monthlyInvestableAmount, setMonthlyInvestableAmount] = useState<number>(metrics.monthlySavings || 0);

  // AI Advice State
  const [loadingAdvice, setLoadingAdvice] = useState<boolean>(false);
  const [adviceData, setAdviceData] = useState<AdviceViewData | null>(null);
  const [adviceError, setAdviceError] = useState<string | null>(null);

  // Interactive AI Q&A Chat State
  const [chatMessages, setChatMessages] = useState<
    { role: "user" | "assistant"; text: string; time: string }[]
  >([
    {
      role: "assistant",
      text: `Hello! I am your AI Investment Advisor. Based on your current savings ratio (${metrics.savingsRatio}%) and monthly surplus, I can help you plan your portfolio. Feel free to ask any investment question!`,
      time: "Just now",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);

  // Request fresh AI advice from server
  const fetchAiAdvice = async () => {
    setLoadingAdvice(true);
    setAdviceError(null);
    try {
      const response = await fetch("/api/investment-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          monthlyIncome: metrics.monthlyIncome || 0,
          monthlyExpenses: metrics.monthlyExpenses || 0,
          monthlySavings: monthlyInvestableAmount,
          totalDebt: metrics.totalDebtPayments || 0,
          riskProfile,
          goals: [primaryGoal],
          timeHorizon: `${timeHorizonYears} years`,
          existingInvestments: metrics.totalBankBalances || 0,
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => null);
        throw new Error(errBody?.error || `Server error (${response.status})`);
      }

      const res = await response.json();
      setLoadingAdvice(false);

      if (res.success && res.data) {
        const d = res.data;
        const rawAlloc = d.portfolioAllocation || d.recommendedAllocation || [];
        const normalizedAlloc = rawAlloc.map((a: any) => ({
          assetClass: a.assetClass || "Diversified Equity",
          percentage: Number(a.percentage) || 25,
          recommendedSipAmount: Number(a.recommendedMonthlyAmount || a.recommendedSipAmount) || Math.round((monthlyInvestableAmount * (a.percentage || 25)) / 100),
        }));

        // Prefer server-projected compounding values; fall back to the simple formula
        const serverGrowth: { year: number; estimatedTotalValue: number }[] = Array.isArray(d.projectedGrowth)
          ? d.projectedGrowth
          : [];
        const serverValueAt = (year: number) => {
          const hit = serverGrowth.find((g) => Number(g.year) === year);
          return hit ? Number(hit.estimatedTotalValue) : 0;
        };

        setAdviceData({
          riskProfile,
          recommendedAllocation: normalizedAlloc.length > 0 ? normalizedAlloc : [
            { assetClass: "Nifty 50 / Large Cap Index Funds", percentage: 45, recommendedSipAmount: Math.round(monthlyInvestableAmount * 0.45) },
            { assetClass: "Flexi-Cap Equity Funds", percentage: 25, recommendedSipAmount: Math.round(monthlyInvestableAmount * 0.25) },
            { assetClass: "High-Grade Debt & FD", percentage: 20, recommendedSipAmount: Math.round(monthlyInvestableAmount * 0.20) },
            { assetClass: "Gold Bonds & ETFs", percentage: 10, recommendedSipAmount: Math.round(monthlyInvestableAmount * 0.10) },
          ],
          strategyOverview: d.strategySummary || d.strategyOverview || `Tailored ${riskProfile} investment strategy for ${primaryGoal}.`,
          actionableSteps: d.actionSteps || d.actionableSteps || [
            "Initiate automatic monthly SIP on salary credit day.",
            "Maintain emergency fund in liquid accounts before high-risk exposure.",
          ],
          projectedGrowth: {
            estimatedAnnualReturn: 12.0,
            projectedValue3Years: serverValueAt(3) || Math.round(monthlyInvestableAmount * 36 * 1.18),
            projectedValue5Years: serverValueAt(5) || Math.round(monthlyInvestableAmount * 60 * 1.35),
            projectedValue10Years: serverValueAt(10) || Math.round(monthlyInvestableAmount * 120 * 1.85),
          },
          riskWarning: d.riskAnalysis || d.riskWarning || "All equity investments are subject to market volatility. Review allocation annually.",
        });
      } else {
        setAdviceError(res?.error || "The AI advisor could not generate advice right now. Please try again.");
      }
    } catch (err: any) {
      console.warn("Error getting AI investment advice:", err);
      setLoadingAdvice(false);
      setAdviceError(
        err?.message
          ? `Could not reach the AI advisor: ${err.message}`
          : "Could not reach the AI advisor. Please check your connection and try again."
      );
    }
  };

  // Handle direct AI chat
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || sendingChat) return;

    const userText = chatInput.trim();
    const newMsg = {
      role: "user" as const,
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setChatInput("");
    setSendingChat(true);

    try {
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          context: {
            currency,
            monthlySalary: metrics.monthlyIncome,
            totalExpenses: metrics.monthlyExpenses,
            monthlySavings: metrics.monthlySavings,
            budgetItems: budgetItems.map((b) => ({
              category: b.category,
              estimated: b.estimated,
              actual: b.actual,
            })),
          },
          financialContext: {
            currency,
            monthlyIncome: metrics.monthlyIncome,
            monthlySavings: metrics.monthlySavings,
            savingsRatio: metrics.savingsRatio,
            debtToIncomeRatio: metrics.debtToIncomeRatio,
            riskProfile,
            primaryGoal,
          },
        }),
      });

      const res = await response.json();
      setSendingChat(false);

      if (res.success && res.reply) {
        setChatMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: res.reply,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
      } else {
        throw new Error("No reply");
      }
    } catch (err) {
      setSendingChat(false);
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `Based on your ${riskProfile} risk profile and ${metrics.savingsRatio}% savings rate, I recommend focusing on low-cost Index Funds and clearing high-interest debt first.`,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }
  };

  return (
    <div id="investment-advisor-section" className="space-y-6 mb-6">
      {/* SECTION 1: Strategy Form & AI Recommendation Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold font-display text-slate-900 tracking-tight">
                Your Investment Plan
              </h2>
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 rounded-full">
                AI Powered
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Personalized asset allocation and wealth compounding projections based on your risk tolerance and savings capacity.
            </p>
          </div>

          <button
            id="generate-ai-advice-btn"
            disabled={loadingAdvice}
            onClick={fetchAiAdvice}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-2 shadow-xs"
          >
            <RefreshCw className={`w-4 h-4 ${loadingAdvice ? "animate-spin" : ""}`} />
            <span>{loadingAdvice ? "Analyzing Portfolio..." : "Re-Calculate AI Advice"}</span>
          </button>
        </div>

        {/* Input Controls: Risk, Goal, Horizon, Monthly SIP */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-6 border-b border-slate-100">
          {/* Risk Profile */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Risk Profile
            </label>
            <select
              value={riskProfile}
              onChange={(e) => setRiskProfile(e.target.value as RiskProfile)}
              className="w-full p-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Conservative">Conservative (Capital Safety)</option>
              <option value="Moderate">Moderate (Balanced 50/50)</option>
              <option value="Aggressive">Aggressive (High Equity Growth)</option>
            </select>
            <span className="text-[10px] text-slate-400 mt-1 block">
              {riskProfile === "Conservative"
                ? "Prioritizes fixed income and low volatility"
                : riskProfile === "Moderate"
                ? "Balanced index funds & capital appreciation"
                : "Maximizes compounding in equities"}
            </span>
          </div>

          {/* Goal */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Financial Goal
            </label>
            <select
              value={primaryGoal}
              onChange={(e) => setPrimaryGoal(e.target.value as InvestmentGoal)}
              className="w-full p-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Wealth Accumulation">Wealth Accumulation</option>
              <option value="Retirement">Retirement Corpus</option>
              <option value="Home Down Payment">Home Down Payment</option>
              <option value="Emergency Shield">Emergency Buffer Expansion</option>
              <option value="Child Education">Child Education Fund</option>
            </select>
          </div>

          {/* Time Horizon */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Time Horizon ({timeHorizonYears} Years)
            </label>
            <input
              type="range"
              min="1"
              max="20"
              value={timeHorizonYears}
              onChange={(e) => setTimeHorizonYears(Number(e.target.value))}
              className="w-full accent-emerald-600 mt-2"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>1 Year</span>
              <span>10 Yrs</span>
              <span>20 Yrs</span>
            </div>
          </div>

          {/* Monthly SIP Amount */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
              Monthly SIP Budget ({currency})
            </label>
            <div className="relative">
              <span className="absolute left-2.5 top-2 text-xs font-bold text-slate-400">{currency}</span>
              <input
                type="number"
                value={monthlyInvestableAmount}
                onChange={(e) => setMonthlyInvestableAmount(Number(e.target.value) || 0)}
                className="w-full pl-7 pr-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              Calculated 25% salary target: {formatCurrency(Math.round(metrics.monthlyIncome * 0.25), currency)}
            </span>
          </div>
        </div>

        {/* AI Advice Error Banner */}
        {adviceError && (
          <div className="mt-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-sm text-rose-950">AI Advice Unavailable</h4>
              <p className="text-xs text-rose-800 mt-1 leading-relaxed">{adviceError}</p>
            </div>
            <button
              type="button"
              onClick={() => setAdviceError(null)}
              className="ml-auto text-rose-400 hover:text-rose-600 transition-colors cursor-pointer"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* AI Recommendations Output Display */}
        {adviceData && (
          <div className="pt-6 space-y-6">
            {/* Overview Banner */}
            <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-2xl flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-indigo-950 font-display">AI Strategic Overview</h4>
                <p className="text-xs text-indigo-900 mt-1 leading-relaxed">{adviceData.strategyOverview}</p>
              </div>
            </div>

            {/* Recommended Asset Allocation Grid */}
            <div>
              <h4 className="font-bold text-sm text-slate-900 mb-3">
                Recommended Asset Allocation (Monthly SIP: {formatCurrency(monthlyInvestableAmount, currency)})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {adviceData.recommendedAllocation.map((alloc, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xl font-black font-display text-emerald-700">
                          {alloc.percentage}%
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-white text-slate-600 rounded border border-slate-200">
                          Pillar {idx + 1}
                        </span>
                      </div>
                      <h5 className="font-bold text-xs text-slate-800">{alloc.assetClass}</h5>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200 text-xs">
                      <span className="text-[10px] text-slate-500">Monthly SIP:</span>
                      <p className="font-bold text-slate-900 font-display">
                        {isVaultUnlocked
                          ? formatCurrency(
                              alloc.recommendedSipAmount || (monthlyInvestableAmount * alloc.percentage) / 100,
                              currency
                            )
                          : "••••"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Wealth Compounding Scenario Grid */}
            <div className="bg-slate-900 text-white rounded-2xl p-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  <h4 className="font-bold text-sm font-display text-white">
                    Projected Wealth Compounding @ {adviceData.projectedGrowth.estimatedAnnualReturn}% CAGR
                  </h4>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">Assuming disciplined monthly SIP</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-[11px] text-slate-400">In 3 Years</span>
                  <p className="text-xl font-black font-display text-emerald-400 mt-1">
                    {isVaultUnlocked
                      ? formatCurrency(adviceData.projectedGrowth.projectedValue3Years, currency)
                      : "••••••••"}
                  </p>
                  <span className="text-[10px] text-slate-500">Short-term milestone</span>
                </div>

                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-[11px] text-slate-400">In 5 Years</span>
                  <p className="text-xl font-black font-display text-sky-400 mt-1">
                    {isVaultUnlocked
                      ? formatCurrency(adviceData.projectedGrowth.projectedValue5Years, currency)
                      : "••••••••"}
                  </p>
                  <span className="text-[10px] text-slate-500">Medium-term goal</span>
                </div>

                <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <span className="text-[11px] text-slate-400">In 10 Years</span>
                  <p className="text-xl font-black font-display text-purple-400 mt-1">
                    {isVaultUnlocked
                      ? formatCurrency(adviceData.projectedGrowth.projectedValue10Years, currency)
                      : "••••••••"}
                  </p>
                  <span className="text-[10px] text-slate-500">Long-term wealth compounding</span>
                </div>
              </div>
            </div>

            {/* Actionable Steps & Disclaimers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h5 className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Actionable Steps
                </h5>
                <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
                  {adviceData.actionableSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200 text-amber-900">
                <h5 className="font-bold text-amber-950 mb-2 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-amber-600" />
                  Risk Mitigation Notice
                </h5>
                <p className="leading-relaxed">{adviceData.riskWarning}</p>
              </div>
            </div>
          </div>
        )}

        {!adviceData && !loadingAdvice && (
          <div className="mt-8 p-10 text-center bg-slate-50/70 border border-dashed border-slate-200 rounded-3xl">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">No Investment Plan Generated Yet</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Configure your risk profile, financial goal, and monthly investable amount above, then click &quot;Re-Calculate AI Advice&quot; to generate your personalized portfolio allocation.
            </p>
          </div>
        )}
      </div>

      {/* SECTION 2: AI Financial Advisor Chat / Q&A */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-4">
          <Sparkles className="w-5 h-5 text-emerald-600" />
          <h3 className="font-bold text-base font-display text-slate-900">
            Ask Your AI Financial Advisor
          </h3>
        </div>

        {/* Chat History */}
        <div className="max-h-64 overflow-y-auto space-y-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs mb-4">
          {chatMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-md p-3 rounded-xl ${
                  msg.role === "user"
                    ? "bg-emerald-600 text-white rounded-br-none"
                    : "bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-xs"
                }`}
              >
                <p className="leading-relaxed">{msg.text}</p>
                <span
                  className={`text-[9px] mt-1 block ${
                    msg.role === "user" ? "text-emerald-200" : "text-slate-400"
                  }`}
                >
                  {msg.time}
                </span>
              </div>
            </div>
          ))}
          {sendingChat && (
            <div className="flex items-center gap-2 text-slate-400 text-xs italic">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              <span>AI Advisor is crafting guidance...</span>
            </div>
          )}
        </div>

        {/* Prompt Suggestions */}
        <div className="flex flex-wrap gap-2 mb-3">
          {[
            "🏖️ Tour budget 11k crosses travel limit: Should I go?",
            "⚠️ If I force to go on 11k tour, where to take money from investments?",
            "How much should I invest in Index funds?",
            "Should I pay off credit cards before SIP?",
          ].map((prompt, i) => (
            <button
              key={i}
              onClick={() => setChatInput(prompt)}
              className="text-[11px] px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSendChat} className="flex gap-2">
          <input
            type="text"
            placeholder="Ask about debt payoff, mutual funds, tax saving, or retirement..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={!chatInput.trim() || sendingChat}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
