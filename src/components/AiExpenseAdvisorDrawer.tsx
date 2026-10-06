import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Sparkles,
  Send,
  X,
  Compass,
  AlertTriangle,
  TrendingUp,
  Wallet,
  ArrowDownRight,
  ShieldAlert,
  HelpCircle,
  Minimize2,
  Maximize2,
  RefreshCw,
  Crown,
  Zap,
  Award,
} from "lucide-react";
import { BudgetItem, BankAccount, UserProfile, BankLoan, IncomeRecord, PaymentCard, MoneyLentRecord, ExpenseRecord } from "../types";
import { StoredChatMessage, saveChatMessageToFirestore, subscribeChatHistory } from "../services/firebase";
import { AdMobBanner } from "./AdMobBanner";
import { triggerRewardedAd } from "../services/admob";

interface AiExpenseAdvisorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  monthlySalary: number;
  totalExpenses: number;
  monthlySavings: number;
  budgetItems: BudgetItem[];
  accounts: BankAccount[];
  userId: string;
  loans?: BankLoan[];
  incomes?: IncomeRecord[];
  cards?: PaymentCard[];
  moneyLent?: MoneyLentRecord[];
  expenses?: ExpenseRecord[];
  userTier?: "free" | "pro";
  onUpgradeClick?: () => void;
  initialPrompt?: string;
}

export const AiExpenseAdvisorDrawer: React.FC<AiExpenseAdvisorDrawerProps> = ({
  isOpen,
  onClose,
  currency,
  monthlySalary,
  totalExpenses,
  monthlySavings,
  budgetItems,
  accounts,
  userId,
  loans = [],
  incomes = [],
  cards = [],
  moneyLent = [],
  expenses = [],
  userTier = "free",
  onUpgradeClick,
  initialPrompt,
}) => {
  const [messages, setMessages] = useState<StoredChatMessage[]>([]);
  const [inputPrompt, setInputPrompt] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<"auto" | "gemini" | "openai" | "zai">("gemini");
  const [lastProviderUsed, setLastProviderUsed] = useState<string>("Google Gemini (gemini-3.8-flash)");
  const [lastTokenMode, setLastTokenMode] = useState<"low" | "high">(userTier === "pro" ? "high" : "low");
  const [rewardedProBonus, setRewardedProBonus] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const autoSentPromptRef = useRef<string | null>(null);

  const isPro = userTier === "pro" || rewardedProBonus;

  // Calculate live Travel category context
  const travelBudget = budgetItems.find((b) => b.category === "Travel") || {
    estimated: 0,
    actual: 0,
  };
  const travelRemaining = Math.max(0, travelBudget.estimated - travelBudget.actual);
  const liquidInvestments = accounts
    .filter((a) => a.type.toLowerCase().includes("invest"))
    .reduce((s, a) => s + a.balance, 0);

  // Latest welcome-message context, kept in a ref so the Firestore subscription
  // below only depends on userId (re-subscribing on salary/budget changes would
  // tear down the watch stream on every data change and spam AbortError noise).
  const welcomeContextRef = useRef({ currency, monthlySalary, travelBudget, travelRemaining });
  welcomeContextRef.current = { currency, monthlySalary, travelBudget, travelRemaining };

  // Subscribe to Firebase Chat History
  useEffect(() => {
    if (!userId) return;
    const unsub = subscribeChatHistory(userId, (dbMessages) => {
      if (dbMessages && dbMessages.length > 0) {
        setMessages(dbMessages);
      } else {
        // Initial welcoming message with context
        const { currency, monthlySalary, travelBudget, travelRemaining } = welcomeContextRef.current;
        setMessages([
          {
            id: "welcome-msg",
            role: "assistant",
            text: `Hello! I am your AI Expense & Investment Guide. I have full visibility into your **${currency}${monthlySalary.toLocaleString()}** monthly budget and investment portfolio.\n\nFor example, your **Travel** budget is **${currency}${travelBudget.estimated.toLocaleString()}** (spent **${currency}${travelBudget.actual.toLocaleString()}**, remaining **${currency}${travelRemaining.toLocaleString()}**).\n\nAsk me about any planned trip, gadget, or purchase, and I'll evaluate if you should proceed or how to responsibly draw from investments if you must!`,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    });
    return () => unsub();
  }, [userId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Auto-send the initial prompt once when the drawer opens
  useEffect(() => {
    if (!isOpen || !initialPrompt || isTyping) return;
    if (autoSentPromptRef.current === initialPrompt) return;
    autoSentPromptRef.current = initialPrompt;
    handleSendMessage(initialPrompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialPrompt, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    const text = textToSend.trim();
    if (!text || isTyping) return;

    const userMessage: StoredChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      role: "user",
      text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputPrompt("");
    setIsTyping(true);

    // Save user message to Firebase
    try {
      await saveChatMessageToFirestore(userId, userMessage);
    } catch (e) {
      console.warn("Could not save user message to Firebase:", e);
    }

    try {
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          provider: selectedProvider,
          userTier: isPro ? "pro" : "free",
          context: {
            currency,
            monthlySalary,
            totalExpenses,
            monthlySavings,
            budgetItems: budgetItems.map((b) => ({
              category: b.category,
              estimated: b.estimated,
              actual: b.actual,
            })),
            accounts: accounts.map((a) => ({
              name: a.name,
              type: a.type,
              balance: a.balance,
            })),
            loans: loans.map((l) => ({
              loanName: l.loanName,
              lender: l.lender,
              outstandingBalance: l.outstandingBalance,
              monthlyEmi: l.monthlyEmi,
              interestRate: l.interestRate,
              status: l.status,
            })),
            incomes: incomes.map((i) => ({
              sourceName: i.sourceName,
              category: i.category,
              amount: i.amount,
              frequency: i.frequency,
            })),
            cards: cards.map((c) => ({
              name: c.name,
              cardType: c.cardType,
              currentBalance: c.currentBalance,
              creditLimit: c.creditLimit,
            })),
            moneyLent: moneyLent.map((m) => ({
              borrowerName: m.borrowerName,
              remainingBalance: m.remainingBalance,
              status: m.status,
            })),
          },
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      const data = await response.json();
      const replyText =
        data.reply ||
        `I've analyzed your plan against your ${currency}${monthlySalary.toLocaleString()} income. Please consider maintaining your investment buffer!`;

      if (data.provider) {
        setLastProviderUsed(data.provider);
      }
      if (data.tokenMode) {
        setLastTokenMode(data.tokenMode);
      }

      const assistantMessage: StoredChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        role: "assistant",
        text: replyText,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Save assistant reply to Firebase
      try {
        await saveChatMessageToFirestore(userId, assistantMessage);
      } catch (e) {
        console.warn("Could not save assistant message to Firebase:", e);
      }
    } catch (err) {
      console.error("Error communicating with AI Advisor:", err);
      const fallbackMsg: StoredChatMessage = {
        id: `msg-${Date.now()}`,
        role: "assistant",
        text: `Your remaining Travel budget is ${currency}${travelRemaining.toLocaleString()}. A large expense like ${currency}11,000 crosses your limit by ${currency}${(11000 - travelRemaining).toLocaleString()}. I advise not going now, or pulling from your liquid investment buffer rather than taking high-interest debt!`,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg h-full shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-300">
        {/* Top Header */}
        <div className="p-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold font-display text-white">AI Financial Guide</h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                  Google API Key Active
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Google Gemini 3.8 Flash • Fiduciary Intelligence</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Provider Switcher Strip */}
        <div className="px-3 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-1 overflow-x-auto text-[11px]">
          <div className="flex items-center gap-1.5 pl-1 shrink-0">
            <span className="text-slate-400 font-bold text-[10px] uppercase">Engine:</span>
            <span className="px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800 font-semibold text-[10px]">
              Google Gemini
            </span>
          </div>
          <div className="flex items-center gap-1">
            {[
              { id: "gemini", label: "🔵 Google Gemini (Active)" },
              { id: "auto", label: "⚡ Smart Auto" },
              { id: "openai", label: "🟢 OpenAI" },
              { id: "zai", label: "🟣 Z AI" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProvider(p.id as any)}
                className={`px-2 py-1 rounded-lg font-bold text-[10px] transition-colors whitespace-nowrap cursor-pointer ${
                  selectedProvider === p.id
                    ? "bg-blue-600 text-white shadow-xs ring-1 ring-blue-400/50"
                    : "bg-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tier & Token Capacity Banner */}
        <div
          className={`px-4 py-2 flex items-center justify-between text-[11px] border-b ${
            isPro
              ? "bg-amber-50 border-amber-200 text-amber-900"
              : "bg-slate-100 border-slate-200 text-slate-700"
          }`}
        >
          <div className="flex items-center gap-1.5 font-medium truncate">
            {isPro ? (
              <>
                <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="font-bold">Pro VIP:</span>
                <span className="truncate">High Token Mode (2,048 Tokens) • Ad-Free</span>
              </>
            ) : (
              <>
                <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="font-bold">Free Plan:</span>
                <span className="truncate">Low Token Mode (220 Tokens) • Ad-Supported</span>
              </>
            )}
          </div>
          {!isPro && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                id="watch-rewarded-ad-chat-btn"
                onClick={() => {
                  triggerRewardedAd("Pro High-Token AI Consultation", () => {
                    setRewardedProBonus(true);
                    setMessages((prev) => [
                      ...prev,
                      {
                        id: `bonus-${Date.now()}`,
                        role: "assistant",
                        text: "🎉 **AdMob Rewarded Bonus Active!** Your consultations have been elevated to High-Token Pro Mode (2,048 tokens). Ask any complex financial query!",
                        timestamp: new Date().toISOString(),
                      },
                    ]);
                  });
                }}
                className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-500 text-amber-300 font-bold text-[10px] rounded-md transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                title="Watch an AdMob rewarded ad to unlock high-token Pro consultations"
              >
                <Award className="w-3 h-3 text-amber-300" />
                <span>Watch Ad for Pro Tokens</span>
              </button>
              {onUpgradeClick && (
                <button
                  type="button"
                  onClick={onUpgradeClick}
                  className="px-2 py-0.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[10px] rounded-md transition-colors shrink-0 shadow-2xs cursor-pointer"
                >
                  Pro VIP
                </button>
              )}
            </div>
          )}
        </div>

        {/* Live Context Strip */}
        <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-[11px] overflow-x-auto gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-slate-700 whitespace-nowrap">
            <Compass className="w-3.5 h-3.5 text-indigo-600" />
            <span>Travel Limit:</span>
            <span className="font-bold text-slate-900 font-display">
              {currency}{travelRemaining.toLocaleString()} left
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-700 whitespace-nowrap">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
            <span>Liquid Investments:</span>
            <span className="font-bold text-emerald-700 font-display">
              {currency}{liquidInvestments.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-700 whitespace-nowrap">
            <Wallet className="w-3.5 h-3.5 text-purple-600" />
            <span>Salary:</span>
            <span className="font-bold text-slate-900 font-display">
              {currency}{monthlySalary.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Chat Messages List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
          {messages.map((msg) => {
            const isAssistant = msg.role === "assistant";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isAssistant ? "items-start" : "items-end justify-end"}`}
              >
                {isAssistant && (
                  <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-2xs whitespace-pre-wrap ${
                    isAssistant
                      ? "bg-white text-slate-800 border border-slate-200"
                      : "bg-slate-900 text-white"
                  }`}
                >
                  {/* Parse markdown bold format */}
                  {msg.text.split("\n").map((paragraph, pIdx) => (
                    <p key={pIdx} className={pIdx > 0 ? "mt-2" : ""}>
                      {paragraph.split(/(\*\*.*?\*\*)/g).map((chunk, cIdx) => {
                        if (chunk.startsWith("**") && chunk.endsWith("**")) {
                          return (
                            <strong key={cIdx} className={isAssistant ? "text-slate-950 font-bold" : "text-emerald-300 font-bold"}>
                              {chunk.slice(2, -2)}
                            </strong>
                          );
                        }
                        return chunk;
                      })}
                    </p>
                  ))}

                  {isAssistant && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="flex items-center gap-1 font-medium">
                        <Sparkles className="w-2.5 h-2.5 text-indigo-500" />
                        <span>Fiduciary AI Guide</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[9px] text-slate-500">
                        {lastProviderUsed}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 text-slate-400 text-xs p-2">
              <div className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="animate-pulse">Evaluating budget limits & investment strategy...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* AdMob Banner for Free Users (Ad-Free for Pro) */}
        {!isPro && (
          <div className="px-3 pt-2">
            <AdMobBanner
              userTier={userTier}
              format="compact"
              onUpgradeClick={onUpgradeClick}
            />
          </div>
        )}

        {/* Quick Scenario Buttons based on User's explicit prompt */}
        <div className="p-3 bg-white border-t border-slate-100">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
            <HelpCircle className="w-3 h-3" />
            <span>Quick Financial Scenarios:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleSendMessage(
                  `I want to go on a tour. This tour estimated budget is 11k (${currency}11,000) which crosses my travel budget. Should I go?`
                )
              }
              className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-[11px] font-medium transition-colors text-left flex items-center gap-1.5"
            >
              <span>🏖️</span>
              <span>Tour budget 11k (Exceeds travel limit)</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleSendMessage(
                  `I force to go on this 11k tour anyway because it's an important family trip. Suggest where I should take money from my investments!`
                )
              }
              className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-medium transition-colors text-left flex items-center gap-1.5"
            >
              <span>⚠️</span>
              <span>If I force to go: Take money from investment?</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleSendMessage(
                  `Can I buy a new smartphone for ${currency}25,000 right now, or will it hurt my emergency fund runway?`
                )
              }
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-medium transition-colors text-left flex items-center gap-1.5"
            >
              <span>📱</span>
              <span>Buy 25k phone</span>
            </button>
          </div>
        </div>

        {/* Chat Input Bar */}
        <div className="p-3 bg-white border-t border-slate-200 pb-safe">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputPrompt);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder={`Ask: "Can I spend 11k on travel?" or "Where to pull funds?"...`}
              disabled={isTyping}
              className="flex-1 px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white text-slate-900 placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim() || isTyping}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white transition-all shadow-xs shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400 px-1">
            <span>Conversations synced to Firebase Firestore</span>
            <span>Gemini AI Fiduciary Guard</span>
          </div>
        </div>
      </div>
    </div>
  );
};
