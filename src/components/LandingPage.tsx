import React, { useState } from "react";
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lock,
  Camera,
  Bell,
  BellRing,
  Wallet,
  CreditCard,
  Building2,
  TrendingUp,
  Percent,
  Sliders,
  DollarSign,
  ChevronRight,
  Layers,
  Smartphone,
  Monitor,
  UserCheck,
  Zap,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  LogIn,
  Crown,
  HeartHandshake,
  Menu,
  X,
} from "lucide-react";
import { formatCurrency } from "../utils/finance";
import { UserProfile } from "../types";

interface LandingPageProps {
  onLaunchApp: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onOpenPushManager: () => void;
  userProfile: UserProfile;
  currentUser?: any;
  currency: string;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  onOpenAuth,
  onOpenAdmin,
  onOpenPushManager,
  userProfile,
  currentUser,
  currency,
}) => {
  // Interactive Calculator State on Landing Page
  const [calcIncome, setCalcIncome] = useState<number>(50000);
  const [calcExpenses, setCalcExpenses] = useState<number>(32000);
  const [calcSavingsBalance, setCalcSavingsBalance] = useState<number>(120000);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Derived calculations for Interactive Calculator
  const netSavings = Math.max(0, calcIncome - calcExpenses);
  const savingsRate = calcIncome > 0 ? Math.round((netSavings / calcIncome) * 100) : 0;
  const runwayMonths = calcExpenses > 0 ? (calcSavingsBalance / calcExpenses).toFixed(1) : "12+";
  const needsBudget = Math.round(calcIncome * 0.5);
  const wantsBudget = Math.round(calcIncome * 0.3);
  const savingsBudget = Math.round(calcIncome * 0.2);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const isLoggedIn = !!currentUser && !currentUser.isAnonymous;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Marketing Navigation Header */}
      <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-md shadow-emerald-950/40 border border-emerald-400/30">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black tracking-tight text-white">
                  Voultix <span className="text-emerald-400 font-normal">AI</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  v2.4
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                Zero-Trust Smart Finance & Wealth Guardian
              </p>
            </div>
          </div>

          {/* Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            <a href="#features" className="hover:text-emerald-400 transition-colors">
              Features
            </a>
            <a href="#security" className="hover:text-emerald-400 transition-colors">
              Security
            </a>
            <a href="#calculator" className="hover:text-emerald-400 transition-colors">
              Runway Calculator
            </a>
            <a href="#pricing" className="hover:text-emerald-400 transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-emerald-400 transition-colors">
              FAQ
            </a>
          </nav>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2.5">
            {isLoggedIn ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="landing-header-user-btn"
                  onClick={onLaunchApp}
                  className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs text-slate-200 transition-colors"
                >
                  <img
                    src={userProfile.avatarUrl}
                    alt={userProfile.name}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  <span className="font-bold hidden sm:inline max-w-[120px] truncate">
                    {userProfile.name}
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                id="landing-header-signin-btn"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-xl border border-slate-800 transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            <button
              type="button"
              id="landing-header-launch-app-btn"
              onClick={onLaunchApp}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-950/40 transition-all active:scale-95"
            >
              <span className="hidden xs:inline sm:inline">Launch App</span>
              <span className="xs:hidden sm:hidden">Launch</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              id="landing-mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-emerald-400" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800/80 bg-slate-900/95 backdrop-blur-xl px-4 py-4 space-y-3 transition-all animate-fadeIn">
            <nav className="flex flex-col space-y-2 text-sm font-medium text-slate-200">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Features</span>
                <span className="text-xs text-slate-500 font-mono">01</span>
              </a>
              <a
                href="#security"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Security & Biometrics</span>
                <span className="text-xs text-slate-500 font-mono">02</span>
              </a>
              <a
                href="#calculator"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Runway Calculator</span>
                <span className="text-xs text-slate-500 font-mono">03</span>
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Pricing Plans</span>
                <span className="text-xs text-slate-500 font-mono">04</span>
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Frequently Asked Questions</span>
                <span className="text-xs text-slate-500 font-mono">05</span>
              </a>
            </nav>

            <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLaunchApp();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-950/40"
              >
                <span>Launch Voultix Platform</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {onOpenPushManager && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPushManager();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700"
                >
                  <Bell className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Configure Push Notifications</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28 border-b border-slate-800">
        {/* Subtle geometric background accents */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 text-xs font-medium text-emerald-400 mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Multimodal Financial Intelligence & Biometric Vault</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-300">PC & Mobile Ready</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight max-w-4xl mx-auto leading-tight">
            Take Intelligent Command of Every{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500">
              Expense, Budget & Investment
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Voultix pairs bank-grade client-side biometric locking with Google Gemini multimodal OCR,
            real-time push notifications across PC and Mobile, and automated 50/30/20 wealth allocation.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              id="hero-launch-app-btn"
              onClick={onLaunchApp}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-950/50 transition-all cursor-pointer"
            >
              <span>Launch Voultix Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              id="hero-push-manager-btn"
              onClick={onOpenPushManager}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 font-bold text-sm rounded-xl border border-slate-700 shadow-sm transition-all"
            >
              <BellRing className="w-4 h-4 text-emerald-400" />
              <span>Configure Push Alerts</span>
            </button>

            <button
              type="button"
              id="hero-signin-btn"
              onClick={onOpenAuth}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3.5 bg-slate-800/60 hover:bg-slate-800 text-slate-300 font-bold text-sm rounded-xl border border-slate-700/60 transition-all"
            >
              <LogIn className="w-4 h-4 text-indigo-400" />
              <span>{isLoggedIn ? "Account Profile" : "Sign In / Register"}</span>
            </button>
          </div>

          {/* Trust Highlights Row */}
          <div className="mt-12 pt-8 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Biometric Vault</div>
                <div className="text-[11px] text-slate-400">Zero-Trust Face Lock</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                <Camera className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Receipt OCR</div>
                <div className="text-[11px] text-slate-400">Multimodal Gemini AI</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                <BellRing className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">OS Web Push</div>
                <div className="text-[11px] text-slate-400">PC & Mobile Alerts</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">Cloud Firestore</div>
                <div className="text-[11px] text-slate-400">Real-time Multi-device</div>
              </div>
            </div>
          </div>

          {/* Interactive Live Vault Preview Card */}
          <div className="mt-14 max-w-5xl mx-auto">
            <div className="p-3 sm:p-5 bg-slate-800/80 rounded-3xl border border-slate-700 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-700/60 text-left">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs font-mono text-slate-400 ml-2">
                    voultix-ai-applet.secure-terminal
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onLaunchApp}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                >
                  <span>Enter Live App</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              {/* Mock Dashboard Preview */}
              <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                {/* Metric 1: Total Liquid Net Worth */}
                <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-700/60">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>Total Vault Assets</span>
                    <span className="text-emerald-400 font-bold">+18.4% this mo</span>
                  </div>
                  <div className="text-2xl font-black text-white font-mono">
                    {formatCurrency(148500, currency)}
                  </div>
                  <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>HDFC Salary + ICICI Emergency Shield</span>
                  </div>
                </div>

                {/* Metric 2: Emergency Runway */}
                <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-700/60">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>Emergency Runway</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      Safe
                    </span>
                  </div>
                  <div className="text-2xl font-black text-emerald-400 font-mono">
                    4.6 <span className="text-sm font-normal text-slate-400">Months</span>
                  </div>
                  <div className="mt-2.5 text-[11px] text-slate-400">
                    Safe runway threshold: minimum 3.0 months
                  </div>
                </div>

                {/* Metric 3: Real-time Budget Status */}
                <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-700/60">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span>Monthly 50/30/20 Rule</span>
                    <span className="text-slate-300 font-mono">68% Used</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden mt-2">
                    <div className="bg-emerald-500 h-full rounded-full w-[68%]" />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Needs: ₹25k</span>
                    <span>Wants: ₹15k</span>
                    <span>Savings: ₹10k</span>
                  </div>
                </div>
              </div>

              {/* Bottom Quick Action bar inside mock */}
              <div className="mt-4 p-3 bg-slate-900/60 rounded-xl border border-slate-700/40 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span className="text-slate-400">AI Advisor Alert:</span>
                  <span className="text-white font-medium truncate max-w-md">
                    "Dining budget has reached 82%. Automated push sent to your mobile device."
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onLaunchApp}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs transition-colors shrink-0"
                >
                  Open Full App
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section id="features" className="py-20 bg-slate-950 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Engineered for Precision
            </h2>
            <p className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Six Powerful Engines in One Autonomous Platform
            </p>
            <p className="mt-3 text-sm text-slate-400">
              Every detail is calibrated to eliminate financial anxiety, catch budget leakage early,
              and build long-term personal wealth.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1: Multimodal OCR Scanner */}
            <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 mb-5">
                  <Camera className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  Multimodal Receipt OCR & Extraction
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Snap or drop grocery receipts, restaurant bills, and fuel invoices. Powered by Gemini,
                  it instantly detects merchants, line items, taxes, and categorizes them automatically.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                <span>Auto-categorization</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 2: Zero-Trust Biometric Security */}
            <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20 mb-5">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  Zero-Trust Biometric & PIN Vault
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Protect sensitive financial balances and cards from prying eyes. Uses client-side face
                  detection embeddings and PIN fail-safe without ever transmitting biometric vectors off your device.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-teal-400 font-semibold">
                <span>Local vector comparison</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 3: Cross-Platform Web Push */}
            <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 mb-5">
                  <BellRing className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  PC & Mobile Web Push Alerts
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Real W3C WebPush background service worker alerts. Receive native desktop corner banners
                  and mobile shade notifications for 85% budget limits, payday deposits, and bill due dates.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-indigo-400 font-semibold">
                <span>Service Worker v1.0</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 4: 50/30/20 Smart Rule & Runway */}
            <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 mb-5">
                  <Percent className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  50/30/20 Allocation & Runway Shield
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Mathematically divides income into Needs (50%), Wants (30%), and Future Savings (20%).
                  Computes your exact emergency burn-rate runway in months to ensure rock-solid financial peace.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-amber-400 font-semibold">
                <span>Dynamic rebalancing</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 5: Multi-Bank & Card Management */}
            <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20 mb-5">
                  <CreditCard className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  Unified Cards & Multi-Bank Accounts
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Track credit limits, billing statement cycles, APR percentages, and interest charges.
                  Monitor checking, emergency savings, and investment demat accounts in one live view.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-rose-400 font-semibold">
                <span>Billing cycle alerts</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Feature 6: 24/7 AI Fiduciary Advisor */}
            <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 mb-5">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">
                  24/7 Fiduciary AI Financial Advisor
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Ask real questions: "Can I afford a new laptop this month?", "How do I cut down dining expenses?",
                  or "What should my emergency fund size be?". Get real mathematically grounded counsel.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                <span>Personalized guidance</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Financial Health & Runway Calculator Tool */}
      <section id="calculator" className="py-20 bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Interactive Simulator
            </h2>
            <p className="text-2xl sm:text-3xl font-black text-white">
              Instant Emergency Runway & Budget Health Estimator
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Adjust your monthly income, living expenses, and liquid savings to test your financial stability.
            </p>
          </div>

          <div className="max-w-4xl mx-auto p-6 sm:p-8 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              {/* Sliders Side */}
              <div className="space-y-5 text-left">
                {/* Monthly Income Slider */}
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className="text-slate-300">Monthly Net Income</span>
                    <span className="text-emerald-400 font-mono text-sm font-bold">
                      {formatCurrency(calcIncome, currency)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10000"
                    max="300000"
                    step="5000"
                    value={calcIncome}
                    onChange={(e) => setCalcIncome(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>₹10,000</span>
                    <span>₹150,000</span>
                    <span>₹300,000</span>
                  </div>
                </div>

                {/* Monthly Expenses Slider */}
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className="text-slate-300">Monthly Living Expenses</span>
                    <span className="text-rose-400 font-mono text-sm font-bold">
                      {formatCurrency(calcExpenses, currency)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5000"
                    max="200000"
                    step="2000"
                    value={calcExpenses}
                    onChange={(e) => setCalcExpenses(Number(e.target.value))}
                    className="w-full accent-rose-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>₹5,000</span>
                    <span>₹100,000</span>
                    <span>₹200,000</span>
                  </div>
                </div>

                {/* Liquid Savings Slider */}
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className="text-slate-300">Liquid Savings / Bank Balance</span>
                    <span className="text-indigo-400 font-mono text-sm font-bold">
                      {formatCurrency(calcSavingsBalance, currency)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10000"
                    max="1000000"
                    step="10000"
                    value={calcSavingsBalance}
                    onChange={(e) => setCalcSavingsBalance(Number(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>₹10,000</span>
                    <span>₹500,000</span>
                    <span>₹1,000,000</span>
                  </div>
                </div>
              </div>

              {/* Output Results Card */}
              <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 space-y-4 text-left">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-xs font-bold text-slate-300">Emergency Shield Runway</span>
                  <span
                    className={`text-sm font-black font-mono px-2.5 py-1 rounded-lg ${
                      Number(runwayMonths) >= 6
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : Number(runwayMonths) >= 3
                        ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                    }`}
                  >
                    {runwayMonths} Months
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">
                      Monthly Surplus
                    </div>
                    <div className="text-base font-bold text-emerald-400 font-mono mt-0.5">
                      {formatCurrency(netSavings, currency)}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">
                      Savings Ratio
                    </div>
                    <div className="text-base font-bold text-white font-mono mt-0.5">
                      {savingsRate}%
                    </div>
                  </div>
                </div>

                {/* 50/30/20 Target Breakdown */}
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 space-y-2">
                  <div className="text-xs font-bold text-slate-300">Optimal 50/30/20 Targets:</div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Needs (50% max):</span>
                    <span className="text-slate-200 font-mono font-bold">
                      {formatCurrency(needsBudget, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Wants (30% max):</span>
                    <span className="text-slate-200 font-mono font-bold">
                      {formatCurrency(wantsBudget, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Invest / Save (20% min):</span>
                    <span className="text-emerald-400 font-mono font-bold">
                      {formatCurrency(savingsBudget, currency)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onLaunchApp}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <span>Apply Targets in Voultix App</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Privacy Architecture */}
      <section id="security" className="py-20 bg-slate-950 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
                <ShieldCheck className="w-4 h-4" />
                <span>Zero-Trust Privacy Architecture</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                Your Financial Secrets Never Leave Your Control
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Most finance apps harvest and sell your transaction data to advertisers.
                Voultix is built on privacy-first foundations: your biometric face scan is calculated
                directly in your browser's WebAssembly sandbox. Raw biometric data is never stored on servers.
              </p>

              <div className="space-y-3.5 pt-2">
                {[
                  "AES-256 client-side encryption for vault keys",
                  "Local face embeddings matched directly on your CPU/GPU",
                  "Encrypted Firestore database rules locked per user UID",
                  "W3C Web Push with zero third-party notification brokers",
                  "One-click complete account and data wipe anytime",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onLaunchApp}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 transition-colors inline-flex items-center gap-2"
                >
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Test Biometric Face Lock in App</span>
                </button>
              </div>
            </div>

            {/* Security Diagram / Visual Card */}
            <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 text-left space-y-4 shadow-xl">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Security Protocol Hierarchy
              </div>
              <div className="space-y-3">
                <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Tier 1: Device Biometrics</div>
                    <div className="text-[11px] text-slate-400">
                      Camera face detection vector embeddings & local 4-digit PIN
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                    <LogIn className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Tier 2: Cloud Authentication</div>
                    <div className="text-[11px] text-slate-400">
                      Google Sign-In, Apple Sign-In & Verified Email Firebase Auth
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Tier 3: Strict Firestore Rules</div>
                    <div className="text-[11px] text-slate-400">
                      Granular request.auth.uid validation blocks cross-tenant leakage
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing & Membership Plans */}
      <section id="pricing" className="py-20 bg-slate-900 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Transparent Membership
            </h2>
            <p className="text-2xl sm:text-4xl font-black text-white">
              Invest in Financial Freedom
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Start 100% free with core budget tracking, or upgrade to Pro for autonomous AI recommendations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Starter Tier */}
            <div className="p-8 bg-slate-950 rounded-3xl border border-slate-800 text-left flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Starter Edition
                </div>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-4xl font-black text-white font-mono">₹0</span>
                  <span className="text-xs text-slate-400">/ forever free</span>
                </div>
                <p className="text-xs text-slate-400 mb-6">
                  Essential tools for personal expense logging, 50/30/20 budget tracking, and biometric lock.
                </p>

                <div className="space-y-3 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Unlimited expense logging</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>50/30/20 budget allocation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Zero-Trust face lock vault</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>PC & Mobile Web Push alerts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Up to 5 OCR receipt scans per month</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onLaunchApp}
                className="w-full mt-8 py-3 bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold text-xs rounded-xl border border-slate-700 transition-all text-center"
              >
                Launch Free Starter
              </button>
            </div>

            {/* Pro AI VIP Tier */}
            <div className="relative p-8 bg-gradient-to-b from-slate-900 to-slate-950 rounded-3xl border-2 border-emerald-500 shadow-2xl text-left flex flex-col justify-between">
              <div className="absolute -top-3 right-6 px-3 py-1 bg-emerald-500 text-slate-950 font-black text-[10px] uppercase tracking-wider rounded-full shadow-md">
                Most Popular
              </div>

              <div>
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Crown className="w-4 h-4" />
                  <span>Voultix Pro AI</span>
                </div>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-4xl font-black text-white font-mono">₹299</span>
                  <span className="text-xs text-slate-400">/ month or ₹999 lifetime</span>
                </div>
                <p className="text-xs text-slate-400 mb-6">
                  Autonomous wealth copilot with unlimited multimodal receipt OCR and fiduciary AI advice.
                </p>

                <div className="space-y-3 text-xs text-slate-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold">Everything in Starter, plus:</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Unlimited multimodal Gemini receipt scanning</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>24/7 Fiduciary AI Financial Advisor chats</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Automated budget rebalancing & leak detection</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>VIP Priority Cloud Sync & Ad-Free Experience</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onLaunchApp}
                className="w-full mt-8 py-3 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-950/40 transition-all text-center"
              >
                Upgrade to Pro AI in App
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faq" className="py-20 bg-slate-950 border-b border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
          <div className="text-center mb-12">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Got Questions?
            </h2>
            <p className="text-2xl sm:text-3xl font-black text-white">
              Frequently Asked Questions
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "How does the Root Landing Page connect to the main Voultix App?",
                a: "This landing page serves as your public marketing showcase. Clicking 'Launch App' or any feature card instantly transitions you into the full-featured Voultix web app dashboard at /app, preserving all your active sessions, state, and cloud databases.",
              },
              {
                q: "Is my biometric face scan sent to remote cloud servers?",
                a: "Never. Voultix executes face detection and vector generation directly inside your local browser client using WebAssembly. The face embeddings remain in your local device memory and are never uploaded to any remote server.",
              },
              {
                q: "How do PC and Mobile push notifications work?",
                a: "Voultix integrates the official W3C Web Push API and a dedicated Service Worker (/sw.js). When permission is granted, your operating system (Windows, macOS, Linux, Android, or iOS PWA) renders native banners for 85% budget limits, payday arrivals, and bill due dates.",
              },
              {
                q: "Can I sign in using Google or Apple accounts?",
                a: "Yes! Click the 'Sign In / Register' button in the top navigation or within the app to authenticate with Google, Apple, or email/password. All your budget data and preferences synchronize in real-time across your phones, tablets, and desktop computers.",
              },
              {
                q: "Can I change my default currency?",
                a: "Absolutely. Voultix natively supports Indian Rupee (INR ₹), US Dollar ($), Euro (€), British Pound (£), UAE Dirham (د.إ), Singapore Dollar (S$), and more, with dynamic symbol formatting across all charts and trackers.",
              },
            ].map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-white hover:text-emerald-400 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180 text-emerald-400" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs text-slate-400 leading-relaxed border-t border-slate-800/60 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Final CTA Banner */}
      <section className="py-16 bg-gradient-to-b from-slate-950 to-slate-900 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/60 rounded-3xl border border-emerald-500/30 shadow-2xl relative overflow-hidden">
            <div className="relative z-10 space-y-4">
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                Ready to Experience Next-Gen Wealth Mastery?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
                No credit card required to start. Open your vault, scan receipts, and watch your emergency runway expand.
              </p>
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  id="final-cta-launch-btn"
                  onClick={onLaunchApp}
                  className="w-full sm:w-auto px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
                >
                  Launch Voultix App Now
                </button>
                <button
                  type="button"
                  id="final-cta-signin-btn"
                  onClick={onOpenAuth}
                  className="w-full sm:w-auto px-6 py-3.5 bg-slate-800/80 hover:bg-slate-700 text-white font-bold text-sm rounded-xl border border-slate-700 transition-all"
                >
                  Create Account / Sign In
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Marketing Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 py-12 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-4 gap-8 mb-10 text-left">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white text-sm">Voultix AI</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Intelligent, private, and automated financial management platform for modern wealth builders.
            </p>
          </div>

          {/* Col 2 */}
          <div className="space-y-2">
            <div className="font-bold text-white text-xs uppercase tracking-wider">Features</div>
            <ul className="space-y-1.5 text-[11px] text-slate-400">
              <li>
                <button type="button" onClick={onLaunchApp} className="hover:text-emerald-400">
                  Multimodal Receipt OCR
                </button>
              </li>
              <li>
                <button type="button" onClick={onLaunchApp} className="hover:text-emerald-400">
                  50/30/20 Budget Engine
                </button>
              </li>
              <li>
                <button type="button" onClick={onLaunchApp} className="hover:text-emerald-400">
                  Emergency Shield Runway
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenPushManager} className="hover:text-emerald-400">
                  PC & Mobile Web Push
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <div className="font-bold text-white text-xs uppercase tracking-wider">Platform & Access</div>
            <ul className="space-y-1.5 text-[11px] text-slate-400">
              <li>
                <button type="button" onClick={onLaunchApp} className="hover:text-emerald-400">
                  App Dashboard (/app)
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenAuth} className="hover:text-emerald-400">
                  Sign In / Register
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenAdmin} className="hover:text-emerald-400">
                  Admin Control Portal (/admin)
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-2">
            <div className="font-bold text-white text-xs uppercase tracking-wider">Privacy & Trust</div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Protected with AES-256 client encryption, client-side face vector embeddings, and zero data-selling policy.
            </p>
            <div className="flex items-center gap-2 pt-1 text-emerald-400 font-semibold text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Zero-Trust Security Compliant</span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-600">
          <div>
            © {new Date().getFullYear()} Voultix AI. All rights reserved. Built with Gemini Multimodal AI.
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={onOpenAdmin} className="hover:text-slate-400">
              Admin Portal
            </button>
            <span>•</span>
            <button type="button" onClick={onLaunchApp} className="hover:text-slate-400">
              Web App
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
