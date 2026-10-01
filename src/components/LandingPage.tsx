import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Lock,
  LockOpen,
  Camera,
  Bell,
  BellRing,
  Wallet,
  CreditCard,
  Building2,
  TrendingUp,
  TrendingDown,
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
  Search,
  Eye,
  Filter,
  Maximize2,
  Tag,
  Compass,
  Activity,
  Landmark,
  Repeat,
  Share2,
  Check,
  SlidersHorizontal,
  Bot,
  ScanLine,
  Receipt,
  Scale,
  FileSpreadsheet,
  Play,
  Pause,
  ChevronLeft,
  CheckSquare,
  FileText,
  RefreshCw,
  SlidersVertical,
  CheckCircle,
  XCircle,
  MinusCircle,
  SmartphoneNfc,
  PieChart,
  MousePointer,
  MoveHorizontal,
  Hand,
  Volume2,
  VolumeX,
  Video,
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
  // Live /app Interactive Preview State
  const [activeAppTab, setActiveAppTab] = useState<"overview" | "ocr" | "budget" | "cards" | "ai">("overview");
  const [previewVaultLocked, setPreviewVaultLocked] = useState<boolean>(false);
  const [previewOcrState, setPreviewOcrState] = useState<"idle" | "scanning" | "scanned">("scanned");
  const [previewAiPromptIndex, setPreviewAiPromptIndex] = useState<number>(0);
  const [previewBudgetCategory, setPreviewBudgetCategory] = useState<"needs" | "wants" | "savings">("needs");
  const [previewCardIndex, setPreviewCardIndex] = useState<number>(0);
  const [previewSimulatedTransactions, setPreviewSimulatedTransactions] = useState([
    { id: 1, title: "Whole Foods Market", cat: "Needs • Groceries", amt: -3450, time: "Today, 2:15 PM", icon: "🛒" },
    { id: 2, title: "Monthly Tech Salary", cat: "Income • Primary", amt: 85000, time: "Yesterday", icon: "💰" },
    { id: 3, title: "Netflix 4K Ultra Plan", cat: "Wants • Entertainment", amt: -649, time: "3 days ago", icon: "🎬" },
    { id: 4, title: "Fuel & Shell Petrol", cat: "Needs • Commute", amt: -1800, time: "4 days ago", icon: "⛽" },
  ]);
  const [previewActionToast, setPreviewActionToast] = useState<string | null>(null);

  const logPreviewTransaction = (title: string, cat: string, amt: number, icon: string) => {
    const newTx = {
      id: Date.now(),
      title,
      cat,
      amt,
      time: "Just now",
      icon,
    };
    setPreviewSimulatedTransactions((prev) => [newTx, ...prev.slice(0, 5)]);
    setPreviewActionToast(`Simulated: ${title} (${amt > 0 ? "+" : ""}${formatCurrency(amt, currency)})`);
    setTimeout(() => setPreviewActionToast(null), 3000);
  };

  // Interactive Calculator State
  const [calcIncome, setCalcIncome] = useState<number>(50000);
  const [calcExpenses, setCalcExpenses] = useState<number>(32000);
  const [calcSavingsBalance, setCalcSavingsBalance] = useState<number>(120000);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Scroll Animations & Parallax State
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [scrollY, setScrollY] = useState<number>(0);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);

      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const progress = Math.min(100, Math.max(0, (currentScrollY / totalHeight) * 100));
        setScrollProgress(progress);
      }

      setShowScrollTop(currentScrollY > 350);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    // IntersectionObserver for smooth scroll reveals
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    const revealElements = document.querySelectorAll(".scroll-reveal");
    revealElements.forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Video Walkthrough Player State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(true);
  const [isVideoMuted, setIsVideoMuted] = useState<boolean>(true);

  const toggleVideoPlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsVideoPlaying(true);
      } else {
        videoRef.current.pause();
        setIsVideoPlaying(false);
      }
    }
  };

  const toggleVideoMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsVideoMuted(videoRef.current.muted);
    }
  };

  // Derived calculations for Interactive Calculator
  const netSavings = Math.max(0, calcIncome - calcExpenses);
  const savingsRate = calcIncome > 0 ? Math.round((netSavings / calcIncome) * 100) : 0;
  const runwayMonths = calcExpenses > 0 ? (calcSavingsBalance / calcExpenses).toFixed(1) : "12+";

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const isLoggedIn = !!currentUser && !currentUser.isAnonymous;

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 font-sans selection:bg-emerald-500 selection:text-white relative overflow-x-hidden">
      
      {/* Mobbin Signature Top Scroll Progress Indicator */}
      <div
        className="fixed top-0 left-0 h-[2.5px] bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-500 z-50 transition-all duration-75 shadow-sm shadow-emerald-500/50"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Dynamic Parallax Ambient Glow Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div
          className="absolute top-1/6 left-1/2 w-[700px] h-[350px] bg-emerald-500/10 rounded-full blur-[120px] transition-transform duration-700 ease-out"
          style={{ transform: `translate(-50%, ${scrollY * 0.12}px)` }}
        />
        <div
          className="absolute top-1/2 right-4 w-96 h-96 bg-teal-500/10 rounded-full blur-[140px] transition-transform duration-700 ease-out"
          style={{ transform: `translateY(${scrollY * -0.08}px)` }}
        />
        <div
          className="absolute top-3/4 left-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-[140px] transition-transform duration-700 ease-out"
          style={{ transform: `translateY(${scrollY * 0.06}px)` }}
        />
      </div>

      {/* Top Marketing Navigation Header (Mobbin Style) */}
      <header className="sticky top-0 z-40 bg-[#0B0F17]/90 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Left: Brand Mark */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-950/50 border border-emerald-400/30">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black tracking-tight text-white font-display">
                  Voultix <span className="text-emerald-400 font-bold">AI</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  v2.4
                </span>
              </div>
            </div>
          </div>

          {/* Center: Navigation Segments (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 text-xs font-semibold text-slate-300 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            <a href="#video-walkthrough" className="px-3 py-1.5 rounded-lg text-emerald-400 bg-emerald-500/10 font-bold hover:text-emerald-300 transition-colors flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5" />
              <span>Video Tour</span>
            </a>
            <a href="#app-preview" className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-slate-800/50 transition-colors flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>Inside /app</span>
            </a>
            <a href="#how-to-manage" className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-slate-800/50 transition-colors">
              How to Manage
            </a>
            <a href="#why-voultix" className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-slate-800/50 transition-colors">
              Why Voultix
            </a>
            <a href="#how-we-work" className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-slate-800/50 transition-colors">
              Architecture
            </a>
            <a href="#calculator" className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-slate-800/50 transition-colors">
              Simulator
            </a>
            <a href="#pricing" className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-slate-800/50 transition-colors">
              Pricing
            </a>
          </nav>

          {/* Right Action Tools Cluster */}
          <div className="flex items-center gap-2.5 shrink-0">
            {isLoggedIn ? (
              <button
                type="button"
                id="landing-header-user-btn"
                onClick={onLaunchApp}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs text-slate-200 transition-colors cursor-pointer"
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
            ) : (
              <button
                type="button"
                id="landing-header-signin-btn"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-xl border border-slate-800 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            <button
              type="button"
              id="landing-header-launch-app-btn"
              onClick={onLaunchApp}
              className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-950/50 transition-all active:scale-95 cursor-pointer"
            >
              <span>Launch /app</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              id="landing-mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-emerald-400" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-800/80 bg-slate-900/95 backdrop-blur-xl px-4 py-4 space-y-3 transition-all animate-fadeIn">
            <nav className="flex flex-col space-y-2 text-sm font-medium text-slate-200">
              <a
                href="#video-walkthrough"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-emerald-400 bg-emerald-500/10 hover:bg-slate-800/80 font-bold transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-emerald-400" />
                  <span>4K Video Tour</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">DEMO</span>
              </a>
              <a
                href="#app-preview"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Live Inside /app Hub</span>
                <span className="text-xs font-mono text-teal-400">LIVE</span>
              </a>
              <a
                href="#how-to-manage"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>How to Manage App</span>
                <span className="text-xs text-slate-500 font-mono">01</span>
              </a>
              <a
                href="#why-voultix"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Why Use Voultix</span>
                <span className="text-xs text-slate-500 font-mono">02</span>
              </a>
              <a
                href="#how-we-work"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Architecture (4 Steps)</span>
                <span className="text-xs text-slate-500 font-mono">03</span>
              </a>
              <a
                href="#calculator"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Runway Simulator</span>
                <span className="text-xs text-slate-500 font-mono">04</span>
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Pricing Plans</span>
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
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-950/40 cursor-pointer"
              >
                <span>Launch Voultix Platform</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION (Mobbin Style) */}
      <section className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          {/* Header Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 mb-6 shadow-sm">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-emerald-400 font-bold">Voultix Design System</span>
            <span className="text-slate-600">•</span>
            <span>Discover 10+ Interactive Mobile UI Screens & Wealth Engines</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight max-w-4xl mx-auto leading-tight font-display">
            The World’s Most Private & Intelligent{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400">
              Personal Wealth Platform
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-5 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Engineered with Google Gemini multimodal OCR, zero-trust client biometric security,
            automated 50/30/20 budget allocation, and cross-platform push notifications.
          </p>

          {/* Dual Action Hero CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={onLaunchApp}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xl shadow-emerald-950/60 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <span>Launch Live /app Platform</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#video-walkthrough"
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-sm border border-slate-700 shadow-lg flex items-center justify-center gap-2.5 transition-all cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
              <span>Watch 4K Video Tour</span>
            </a>
          </div>

          {/* Quick Stats Banner */}
          <div className="mt-12 pt-8 border-t border-slate-800/60 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto text-left">
            <div className="p-3.5 bg-slate-900/60 rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
              <div className="text-lg sm:text-xl font-black text-white font-mono">10+ Hubs</div>
              <div className="text-[11px] text-slate-400">Full Mobile App Suite</div>
            </div>
            <div className="p-3.5 bg-slate-900/60 rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
              <div className="text-lg sm:text-xl font-black text-emerald-400 font-mono">&lt; 800ms</div>
              <div className="text-[11px] text-slate-400">Gemini Multimodal OCR</div>
            </div>
            <div className="p-3.5 bg-slate-900/60 rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
              <div className="text-lg sm:text-xl font-black text-indigo-400 font-mono">Zero-Trust</div>
              <div className="text-[11px] text-slate-400">On-Device Face Vectors</div>
            </div>
            <div className="p-3.5 bg-slate-900/60 rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
              <div className="text-lg sm:text-xl font-black text-amber-400 font-mono">50/30/20</div>
              <div className="text-[11px] text-slate-400">Automated Wealth Rule</div>
            </div>
          </div>
        </div>
      </section>

      {/* CINEMATIC /APP VIDEO WALKTHROUGH SECTION (User Provided Video) */}
      <section id="video-walkthrough" className="py-20 bg-gradient-to-b from-[#080B11] via-[#0D121F] to-[#080B11] border-b border-slate-800/80 relative overflow-hidden">
        
        {/* Parallax Radial Lights */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[450px] bg-emerald-500/10 rounded-full blur-[160px] pointer-events-none -z-10" />
        <div className="absolute -top-24 right-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-[130px] pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3 shadow-lg shadow-emerald-950/30">
              <Video className="w-3.5 h-3.5 animate-pulse" />
              <span>Official Video Walkthrough & Tour</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-display">
              See <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400">Voultix in Action</span>
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed max-w-2xl mx-auto">
              Watch our full production walkthrough demonstrating instantaneous receipt OCR scanning, biometric security locks, 50/30/20 envelope calculations, and automated financial intelligence.
            </p>
          </div>

          {/* Cinematic Video Player Container */}
          <div className="max-w-5xl mx-auto">
            <div className="relative rounded-3xl bg-slate-950/90 border-2 border-slate-800 hover:border-emerald-500/50 shadow-2xl shadow-emerald-950/40 overflow-hidden transition-all group">
              
              {/* Top Browser / App Window Chrome Bar */}
              <div className="px-4 sm:px-6 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="text-xs font-mono text-slate-400 ml-2 hidden sm:inline">
                    https://voultix.app/app
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    <span>4K PRODUCTION DEMO</span>
                  </span>
                </div>
              </div>

              {/* Video Player Frame */}
              <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  src="/videos/voultix-app-walkthrough.mp4"
                  autoPlay
                  loop
                  muted={isVideoMuted}
                  playsInline
                  onPlay={() => setIsVideoPlaying(true)}
                  onPause={() => setIsVideoPlaying(false)}
                  className="w-full h-full object-cover sm:object-contain"
                >
                  <source src="/videos/voultix-app-walkthrough.mp4" type="video/mp4" />
                  <source src="/0a978256fd1344fb969168847e452ed5.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>

                {/* Video Interactive Overlay Controls */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 sm:p-6 pointer-events-none">
                  
                  {/* Top Bar inside Video */}
                  <div className="flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700 text-xs text-white font-mono">
                      <span className="text-emerald-400 font-bold">Voultix Production Build</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={toggleVideoMute}
                        className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 backdrop-blur-md border border-slate-700 text-white transition-all cursor-pointer shadow-lg"
                        title={isVideoMuted ? "Unmute Audio" : "Mute Audio"}
                      >
                        {isVideoMuted ? <VolumeX className="w-4 h-4 text-amber-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                      </button>
                    </div>
                  </div>

                  {/* Center Play/Pause Large Floating Button */}
                  <div className="flex justify-center items-center pointer-events-auto">
                    <button
                      type="button"
                      onClick={toggleVideoPlay}
                      className="w-16 h-16 rounded-full bg-emerald-500/90 hover:bg-emerald-400 text-white flex items-center justify-center shadow-2xl shadow-emerald-950/80 hover:scale-110 active:scale-95 transition-all cursor-pointer backdrop-blur-sm"
                      title={isVideoPlaying ? "Pause Video" : "Play Video"}
                    >
                      {isVideoPlaying ? (
                        <Pause className="w-7 h-7 fill-current" />
                      ) : (
                        <Play className="w-7 h-7 fill-current ml-1" />
                      )}
                    </button>
                  </div>

                  {/* Bottom Bar inside Video with Chapters & Direct Action */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pointer-events-auto">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300">
                      <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 font-mono">
                        01. Biometric Vault
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 font-mono">
                        02. Gemini OCR
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 font-mono">
                        03. 50/30/20 Budget
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 font-mono">
                        04. AI Advisor
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={onLaunchApp}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                    >
                      <span>Try this Live in /app</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>

              </div>

              {/* Bottom Feature Pill Row */}
              <div className="p-4 sm:p-5 bg-slate-900/90 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                <div className="flex items-center gap-3 p-3 bg-slate-950/70 rounded-2xl border border-slate-800">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Live Client Environment</div>
                    <div className="text-[11px] text-slate-400">Captured from actual /app session</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-950/70 rounded-2xl border border-slate-800">
                  <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center shrink-0 border border-teal-500/20">
                    <ScanLine className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Gemini 2.5 Flash OCR</div>
                    <div className="text-[11px] text-slate-400">Line-item AI parsing in action</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-950/70 rounded-2xl border border-slate-800">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-500/20">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Zero-Trust Biometrics</div>
                    <div className="text-[11px] text-slate-400">Face ID on-device encryption</div>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* SECTION 1: LIVE INTERACTIVE /APP INSIDE VIEWS SHOWCASE */}
      <section id="app-preview" className="py-24 bg-gradient-to-b from-[#080C14] via-[#0D121F] to-[#080C14] border-b border-slate-800/80 scroll-reveal relative overflow-hidden">
        
        {/* Ambient Neon Lighting */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-emerald-500/10 rounded-full blur-[170px] pointer-events-none -z-10" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-teal-500/10 rounded-full blur-[140px] pointer-events-none -z-10" />
        <div className="absolute top-10 left-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-4 shadow-lg shadow-emerald-950/40">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>Interactive Live Preview • Real-Time Engine</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-display">
              Step Inside the <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400">/app</span> Platform
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed max-w-2xl mx-auto">
              Test-drive actual workflows right here before logging in. Switch between live hubs, simulate 1-tap receipt OCR, test 50/30/20 envelopes, and toggle privacy locks.
            </p>
          </div>

          {/* Floating Segmented Navigation Bar */}
          <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-8">
            {[
              { id: "overview", label: "Executive Dashboard", icon: Wallet, badge: "Live Sync", accent: "from-emerald-500 to-teal-600" },
              { id: "ocr", label: "Gemini AI OCR Scanner", icon: Camera, badge: "<480ms", accent: "from-teal-500 to-emerald-600" },
              { id: "budget", label: "50/30/20 Budget Planner", icon: Percent, badge: "Smart Rule", accent: "from-indigo-500 to-teal-600" },
              { id: "cards", label: "Multi-Bank & Cards Deck", icon: CreditCard, badge: "APR Hub", accent: "from-rose-500 to-indigo-600" },
              { id: "ai", label: "24/7 AI Spending Advisor", icon: Bot, badge: "Fiduciary", accent: "from-purple-500 to-indigo-600" },
            ].map((tab) => {
              const isActive = activeAppTab === tab.id;
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveAppTab(tab.id as any)}
                  className={`group relative flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-300 border cursor-pointer ${
                    isActive
                      ? "bg-slate-900 text-white border-emerald-500/50 shadow-xl shadow-emerald-950/60 scale-[1.03]"
                      : "bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border-slate-800"
                  }`}
                >
                  <div className={`w-7 h-7 rounded-xl flex items-center justify-center transition-colors ${
                    isActive ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30" : "bg-slate-800 text-slate-400 group-hover:text-white"
                  }`}>
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <span>{tab.label}</span>
                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold tracking-tight ${
                    isActive ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-slate-800/80 text-slate-500"
                  }`}>
                    {tab.badge}
                  </span>
                  {isActive && (
                    <div className="absolute -bottom-[1px] left-4 right-4 h-[2px] bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Interactive Mock Terminal / App Container Frame */}
          <div className="bg-[#0B101D] rounded-3xl border-2 border-slate-800 hover:border-slate-700/90 shadow-[0_25px_80px_-20px_rgba(16,185,129,0.18)] overflow-hidden max-w-5xl mx-auto transition-all">
            
            {/* Top Mock Window Chrome Header */}
            <div className="bg-slate-950/95 px-4 sm:px-6 py-3.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80 hover:bg-rose-500 transition-colors" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/80 hover:bg-amber-500 transition-colors" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80 hover:bg-emerald-500 transition-colors" />
                </div>

                <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 font-mono shadow-inner">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>https://voultix.ai/app?hub={activeAppTab}</span>
                </div>

                <div className="hidden md:flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>12ms Latency</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {/* Interactive Vault Lock Toggle in Preview */}
                <button
                  type="button"
                  onClick={() => setPreviewVaultLocked(!previewVaultLocked)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border shadow-sm ${
                    previewVaultLocked
                      ? "bg-amber-500/10 text-amber-300 border-amber-500/40 shadow-amber-950/40"
                      : "bg-emerald-500/10 text-emerald-300 border-emerald-500/40 shadow-emerald-950/40"
                  }`}
                  title="Click to toggle Privacy Lock Simulation across all balances"
                >
                  {previewVaultLocked ? (
                    <>
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Privacy Mask: Active (••••)</span>
                    </>
                  ) : (
                    <>
                      <LockOpen className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Privacy Mask: Unlocked</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onLaunchApp}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-950/50 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Open in /app</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Layout: SaaS Left Micro-Dock + Interactive Canvas */}
            <div className="grid grid-cols-1 md:grid-cols-[70px_1fr] min-h-[500px]">
              
              {/* Left SaaS Micro-Dock */}
              <div className="hidden md:flex flex-col items-center justify-between py-6 border-r border-slate-800/80 bg-slate-950/50">
                <div className="space-y-4">
                  {[
                    { id: "overview", icon: Wallet, title: "Dashboard" },
                    { id: "ocr", icon: Camera, title: "OCR Scanner" },
                    { id: "budget", icon: Percent, title: "50/30/20 Rules" },
                    { id: "cards", icon: CreditCard, title: "Accounts Deck" },
                    { id: "ai", icon: Bot, title: "Fiduciary AI" },
                  ].map((item) => {
                    const isActive = activeAppTab === item.id;
                    const IconComp = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveAppTab(item.id as any)}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer relative ${
                          isActive
                            ? "bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/40"
                            : "text-slate-400 hover:text-white hover:bg-slate-900"
                        }`}
                        title={item.title}
                      >
                        <IconComp className="w-4 h-4" />
                        {isActive && (
                          <div className="absolute -left-1 top-2.5 bottom-2.5 w-1 bg-emerald-400 rounded-r-full" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400">
                  AI
                </div>
              </div>

              {/* Main Content Area */}
              <div className="p-4 sm:p-7 flex flex-col justify-between space-y-6">
                
                {/* Simulated Action Toast Feedback */}
                {previewActionToast && (
                  <div className="p-3 bg-emerald-950/90 border border-emerald-500/50 rounded-2xl text-xs font-bold text-emerald-300 flex items-center justify-between shadow-xl animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
                      <span>{previewActionToast}</span>
                    </div>
                    <span className="text-[10px] font-mono bg-emerald-500/20 px-2 py-0.5 rounded text-emerald-200">LEDGER SYNCED</span>
                  </div>
                )}

                {/* TAB 1: EXECUTIVE DASHBOARD OVERVIEW */}
                {activeAppTab === "overview" && (
                  <div className="space-y-6 animate-fadeIn">
                    
                    {/* Hero Metric Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      
                      {/* Metric 1: Net Worth */}
                      <div className="p-5 bg-gradient-to-br from-slate-900/90 via-[#0E1424] to-slate-900/90 rounded-2xl border border-slate-800 hover:border-emerald-500/30 transition-all shadow-lg group">
                        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                          <span className="font-semibold">Total Net Worth</span>
                          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                            <TrendingUp className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight">
                          {previewVaultLocked ? "••••••••" : formatCurrency(284500, currency)}
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-slate-800/80">
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <span>↑ +14.2%</span>
                          </span>
                          <span className="text-slate-500 font-mono">vs Prev Month</span>
                        </div>
                      </div>

                      {/* Metric 2: Monthly Outflow */}
                      <div className="p-5 bg-gradient-to-br from-slate-900/90 via-[#0E1424] to-slate-900/90 rounded-2xl border border-slate-800 hover:border-rose-500/30 transition-all shadow-lg group">
                        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                          <span className="font-semibold">Monthly Outflow</span>
                          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
                            <TrendingDown className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-rose-400 font-mono tracking-tight">
                          {previewVaultLocked ? "••••••••" : formatCurrency(38400, currency)}
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-slate-800/80">
                          <span className="text-slate-400">50/30/20 Cap:</span>
                          <span className="text-slate-300 font-mono font-bold">
                            {previewVaultLocked ? "••••••••" : formatCurrency(50000, currency)}
                          </span>
                        </div>
                      </div>

                      {/* Metric 3: Emergency Shield */}
                      <div className="p-5 bg-gradient-to-br from-slate-900/90 via-[#0E1424] to-slate-900/90 rounded-2xl border border-slate-800 hover:border-indigo-500/30 transition-all shadow-lg group">
                        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                          <span className="font-semibold">Emergency Shield</span>
                          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-indigo-400 font-mono tracking-tight">
                          7.4 Months
                        </div>
                        <div className="mt-3 flex items-center justify-between text-[11px] pt-2 border-t border-slate-800/80">
                          <span className="text-emerald-400 font-bold">Status: Robust</span>
                          <span className="text-slate-500 font-mono">Zero Debt Risk</span>
                        </div>
                      </div>

                    </div>

                    {/* Interactive 1-Tap Outflow Simulator Bar */}
                    <div className="p-4 bg-slate-950/90 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-md">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shrink-0">
                          <Zap className="w-4 h-4" />
                        </div>
                        <div className="text-left">
                          <div className="text-xs font-bold text-white">Interactive 1-Tap Outflow Simulator</div>
                          <div className="text-[11px] text-slate-400">Click a button to test instantaneous ledger updates:</div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => logPreviewTransaction("Blue Tokai Espresso", "Wants • Coffee", -280, "☕")}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 hover:border-rose-500/50"
                        >
                          <span>☕ + Espresso (-₹280)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => logPreviewTransaction("Consulting Retainer", "Income • Secondary", 45000, "💰")}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                        >
                          <span>💰 + Retainer (+₹45,000)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => logPreviewTransaction("Amazon Prime Grocery", "Needs • Groceries", -1450, "🛒")}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 hover:border-amber-500/50"
                        >
                          <span>🛒 + Groceries (-₹1,450)</span>
                        </button>
                      </div>
                    </div>

                    {/* Live Dynamic Transaction Feed */}
                    <div className="p-4 sm:p-5 bg-slate-900/80 rounded-2xl border border-slate-800 text-left">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                          <span>Live Ledger Stream</span>
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">Real-Time IndexedDB Cache</span>
                      </div>

                      <div className="space-y-2">
                        {previewSimulatedTransactions.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 hover:bg-slate-950 border border-slate-800/80 transition-all text-xs group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-sm shrink-0">
                                {item.icon}
                              </div>
                              <div>
                                <div className="font-bold text-white group-hover:text-emerald-300 transition-colors">
                                  {item.title}
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  {item.cat} • <span className="text-slate-400">{item.time}</span>
                                </div>
                              </div>
                            </div>

                            <div className="text-right">
                              <div className={`font-mono font-bold text-xs ${item.amt > 0 ? "text-emerald-400" : "text-slate-200"}`}>
                                {previewVaultLocked ? "••••••••" : (item.amt > 0 ? `+${formatCurrency(item.amt, currency)}` : formatCurrency(Math.abs(item.amt), currency))}
                              </div>
                              <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                                item.amt > 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-800 text-slate-400"
                              }`}>
                                {item.amt > 0 ? "INCOME" : "EXPENSE"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                )}

                {/* TAB 2: GEMINI MULTIMODAL OCR SCANNER */}
                {activeAppTab === "ocr" && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                      
                      {/* Visual OCR Viewfinder HUD */}
                      <div className="p-6 bg-slate-950 rounded-2xl border-2 border-dashed border-emerald-500/40 relative overflow-hidden flex flex-col items-center justify-center text-center min-h-[340px] shadow-2xl group">
                        
                        {/* Target HUD Corners */}
                        <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-emerald-400" />
                        <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-emerald-400" />
                        <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-emerald-400" />
                        <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-emerald-400" />

                        {/* Animated Laser Scanning Line */}
                        <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#10b981] animate-bounce top-10" />

                        {/* Simulated Camera Feed / Document Icon */}
                        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/30 mb-3 group-hover:scale-110 transition-transform shadow-lg shadow-emerald-950/50">
                          <ScanLine className="w-8 h-8" />
                        </div>

                        <div className="text-sm font-bold text-white font-display">Google Gemini 2.5 Flash OCR</div>
                        <div className="text-xs text-slate-400 max-w-xs mt-1.5 leading-relaxed">
                          Captures receipts, invoices, and petrol bills. Itemizes merchant, tax rates, and categorizes automatically.
                        </div>

                        {/* OCR Trigger Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewOcrState("scanning");
                            setTimeout(() => {
                              setPreviewOcrState("scanned");
                              setPreviewActionToast("OCR Extracted: Starbucks Reserve (₹780.00) in 420ms");
                              setTimeout(() => setPreviewActionToast(null), 3000);
                            }, 600);
                          }}
                          className="mt-5 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-950/60 cursor-pointer flex items-center gap-2 active:scale-95 transition-all"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${previewOcrState === "scanning" ? "animate-spin" : ""}`} />
                          <span>{previewOcrState === "scanning" ? "Parsing Multimodal Matrix..." : "Simulate Instant Receipt Scan"}</span>
                        </button>
                      </div>

                      {/* Extracted JSON / Form Output */}
                      <div className="p-5 sm:p-6 bg-slate-900 rounded-2xl border border-slate-800 space-y-4 text-left flex flex-col justify-between shadow-xl">
                        <div>
                          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <span className="text-xs font-bold text-slate-200">Extracted Bill Intelligence</span>
                            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 font-bold">
                              ⚡ Latency: 420ms
                            </span>
                          </div>

                          <div className="mt-3 space-y-2 text-xs">
                            <div className="flex justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                              <span className="text-slate-400">Merchant:</span>
                              <span className="font-bold text-white">Starbucks Reserve Roastery</span>
                            </div>
                            <div className="flex justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                              <span className="text-slate-400">Total Bill Amount:</span>
                              <span className="font-bold font-mono text-emerald-400">{formatCurrency(780, currency)}</span>
                            </div>
                            <div className="flex justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                              <span className="text-slate-400">Itemized Tax / GST:</span>
                              <span className="font-medium text-slate-300">₹39.00 (5% CGST + SGST)</span>
                            </div>
                            <div className="flex justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80">
                              <span className="text-slate-400">Auto 50/30/20 Bucket:</span>
                              <span className="font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                                Wants (Dining & Lifestyle)
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={onLaunchApp}
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all active:scale-95"
                        >
                          Try with Your Own Camera in /app
                        </button>
                      </div>

                    </div>
                  </div>
                )}

                {/* TAB 3: 50/30/20 BUDGET PLANNER */}
                {activeAppTab === "budget" && (
                  <div className="space-y-6 animate-fadeIn">
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                      
                      {/* Needs 50% */}
                      <div
                        className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                          previewBudgetCategory === "needs"
                            ? "bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950/30 border-emerald-500/60 shadow-xl"
                            : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                        }`}
                        onClick={() => setPreviewBudgetCategory("needs")}
                      >
                        <div className="flex justify-between items-center text-xs mb-2">
                          <span className="font-bold text-emerald-400">Needs (50%)</span>
                          <span className="text-[10px] text-slate-400 font-mono">Rent, Food, EMI</span>
                        </div>
                        <div className="text-xl font-black text-white font-mono">
                          {previewVaultLocked ? "••••••••" : formatCurrency(22500, currency)}{" "}
                          <span className="text-xs text-slate-500 font-normal">/ {formatCurrency(25000, currency)}</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full mt-3 overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full w-[90%]" />
                        </div>
                        <div className="text-[11px] text-emerald-400 mt-2 font-semibold flex items-center justify-between">
                          <span>90% Utilized</span>
                          <span className="text-slate-400">₹2,500 Buffer</span>
                        </div>
                      </div>

                      {/* Wants 30% */}
                      <div
                        className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                          previewBudgetCategory === "wants"
                            ? "bg-gradient-to-b from-slate-900 via-slate-900 to-amber-950/30 border-amber-500/60 shadow-xl"
                            : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                        }`}
                        onClick={() => setPreviewBudgetCategory("wants")}
                      >
                        <div className="flex justify-between items-center text-xs mb-2">
                          <span className="font-bold text-amber-400">Wants (30%)</span>
                          <span className="text-[10px] text-slate-400 font-mono">Dining, Travel, OTT</span>
                        </div>
                        <div className="text-xl font-black text-white font-mono">
                          {previewVaultLocked ? "••••••••" : formatCurrency(9800, currency)}{" "}
                          <span className="text-xs text-slate-500 font-normal">/ {formatCurrency(15000, currency)}</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full mt-3 overflow-hidden">
                          <div className="h-full bg-amber-500 rounded-full w-[65%]" />
                        </div>
                        <div className="text-[11px] text-amber-400 mt-2 font-semibold flex items-center justify-between">
                          <span>65% Utilized</span>
                          <span className="text-slate-400">₹5,200 Cushion</span>
                        </div>
                      </div>

                      {/* Savings 20% */}
                      <div
                        className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                          previewBudgetCategory === "savings"
                            ? "bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950/30 border-indigo-500/60 shadow-xl"
                            : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                        }`}
                        onClick={() => setPreviewBudgetCategory("savings")}
                      >
                        <div className="flex justify-between items-center text-xs mb-2">
                          <span className="font-bold text-indigo-400">Savings & SIP (20%)</span>
                          <span className="text-[10px] text-slate-400 font-mono">Emergency, Index</span>
                        </div>
                        <div className="text-xl font-black text-white font-mono">
                          {previewVaultLocked ? "••••••••" : formatCurrency(12000, currency)}{" "}
                          <span className="text-xs text-slate-500 font-normal">/ {formatCurrency(10000, currency)}</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full mt-3 overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full w-full" />
                        </div>
                        <div className="text-[11px] text-indigo-400 mt-2 font-semibold flex items-center justify-between">
                          <span>120% Target Achieved</span>
                          <span className="text-emerald-400">Auto-Sweep ON</span>
                        </div>
                      </div>

                    </div>

                    <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2 text-left">
                        <BellRing className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="text-slate-300">
                          W3C WebPush Proactive Alert: Alarm trigger configured at 85% threshold to eliminate budget leakage.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onLaunchApp}
                        className="text-emerald-400 font-bold hover:underline cursor-pointer shrink-0"
                      >
                        Configure Guardrails in /app →
                      </button>
                    </div>

                  </div>
                )}

                {/* TAB 4: CARDS & MULTI-BANK DECK */}
                {activeAppTab === "cards" && (
                  <div className="space-y-6 animate-fadeIn text-left">
                    
                    {/* Card Selector Chips */}
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                      {[
                        { title: "HDFC Regalia Gold (Credit)", bank: "HDFC" },
                        { title: "ICICI Direct Wealth (Savings)", bank: "ICICI" },
                        { title: "Axis Liquid Demat (Investments)", bank: "Axis" },
                      ].map((c, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setPreviewCardIndex(i)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                            previewCardIndex === i
                              ? "bg-slate-800 text-white border-emerald-400"
                              : "bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
                          }`}
                        >
                          {c.title}
                        </button>
                      ))}
                    </div>

                    {/* Realistic Holographic Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Card 1: Platinum Credit Card */}
                      <div className="p-6 rounded-3xl bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 border-2 border-indigo-500/40 relative overflow-hidden shadow-2xl group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                        
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <div className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider">Primary Credit Line</div>
                            <div className="text-base font-black text-white font-display">HDFC Regalia Gold</div>
                          </div>
                          <CreditCard className="w-6 h-6 text-indigo-400" />
                        </div>

                        <div className="text-sm font-mono tracking-widest text-slate-300 mb-6 flex items-center gap-2">
                          <span>•••• •••• •••• 8842</span>
                          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">NFC</span>
                        </div>

                        <div className="flex justify-between text-xs pt-3 border-t border-indigo-500/20">
                          <div>
                            <span className="text-[9px] text-slate-400 block font-medium">Available Limit</span>
                            <span className="font-bold text-white font-mono text-sm">
                              {previewVaultLocked ? "••••••••" : formatCurrency(280000, currency)}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] text-slate-400 block font-medium">Statement Cycle Due</span>
                            <span className="font-bold text-amber-300 text-xs">18th Oct (6 Days)</span>
                          </div>
                        </div>
                      </div>

                      {/* Card 2: Emerald High-Yield Savings */}
                      <div className="p-6 rounded-3xl bg-gradient-to-tr from-slate-950 via-slate-900 to-teal-950 border-2 border-teal-500/40 relative overflow-hidden shadow-2xl group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <div className="text-[10px] uppercase font-bold text-teal-300 tracking-wider">Liquid High-Yield Savings</div>
                            <div className="text-base font-black text-white font-display">ICICI Direct Wealth</div>
                          </div>
                          <Building2 className="w-6 h-6 text-teal-400" />
                        </div>

                        <div className="text-sm font-mono tracking-widest text-slate-300 mb-6 flex items-center gap-2">
                          <span>A/C •••••••• 4109</span>
                          <span className="text-[10px] font-mono text-teal-400 bg-teal-500/10 px-1.5 py-0.5 rounded">7.1% p.a.</span>
                        </div>

                        <div className="flex justify-between text-xs pt-3 border-t border-teal-500/20">
                          <div>
                            <span className="text-[9px] text-slate-400 block font-medium">Liquid Balance</span>
                            <span className="font-bold text-emerald-400 font-mono text-sm">
                              {previewVaultLocked ? "••••••••" : formatCurrency(145000, currency)}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] text-slate-400 block font-medium">Monthly Interest</span>
                            <span className="font-bold text-white text-xs">+₹857 / Mo</span>
                          </div>
                        </div>
                      </div>

                    </div>

                    <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 text-center text-xs text-slate-400">
                      Consolidated portfolio tracking checking accounts, emergency reserves, demat stock holdings, and personal loan EMIs.
                    </div>

                  </div>
                )}

                {/* TAB 5: 24/7 AI SPENDING ADVISOR */}
                {activeAppTab === "ai" && (
                  <div className="space-y-4 animate-fadeIn text-left">
                    <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center justify-between">
                      <span>Interactive Fiduciary AI Prompts:</span>
                      <span className="text-[10px] font-mono text-purple-400">Gemini 2.5 Flash Thinking</span>
                    </div>

                    {/* Prompt Selector Pills */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {previewAiPrompts.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPreviewAiPromptIndex(idx)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                            previewAiPromptIndex === idx
                              ? "bg-purple-600 text-white border-purple-400 font-bold shadow-lg shadow-purple-950/50"
                              : "bg-slate-900 text-slate-400 hover:text-white border-slate-800"
                          }`}
                        >
                          "{p.q}"
                        </button>
                      ))}
                    </div>

                    {/* Interactive Chat Bubble */}
                    <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3.5 shadow-inner">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-white shrink-0">
                          You
                        </div>
                        <div className="p-3.5 bg-slate-900 rounded-2xl text-xs text-slate-200 border border-slate-800 font-medium">
                          {previewAiPrompts[previewAiPromptIndex].q}
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center text-xs font-bold shrink-0">
                          <Bot className="w-4 h-4" />
                        </div>
                        <div className="p-4 bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-900 rounded-2xl text-xs text-slate-200 border border-purple-500/30 leading-relaxed shadow-lg">
                          <div className="font-bold text-purple-300 mb-1.5 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Voultix Fiduciary AI Counsel</span>
                          </div>
                          <p className="text-slate-300 leading-relaxed">
                            {previewAiPrompts[previewAiPromptIndex].a}
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* Bottom Quick Launch Bar inside Frame */}
                <div className="pt-5 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-slate-400 text-center sm:text-left">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Zero banking login credentials required • 100% Client-Side Privacy</span>
                  </div>
                  <button
                    type="button"
                    onClick={onLaunchApp}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/50 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
                  >
                    <span>Launch /app Platform Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>

            </div>

          </div>
        </div>
      </section>

      {/* SECTION 2: HOW CAN USER MANAGE THE APP (4-STEP GUIDED LIFECYCLE) */}
      <section id="how-to-manage" className="py-20 bg-[#0B0F17] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3">
              <Compass className="w-3.5 h-3.5" />
              <span>Step-by-Step Mastery</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-display">
              How You Manage Your Finances with Voultix
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed">
              Managing your entire financial lifecycle takes less than 2 minutes a day through our 4-step autonomous system.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Step 1 */}
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between scroll-reveal group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 group-hover:scale-110 transition-transform">
                    <SlidersHorizontal className="w-6 h-6" />
                  </div>
                  <span className="text-2xl font-black font-mono text-slate-700 group-hover:text-emerald-500/60 transition-colors">01</span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">1-Minute Vault Setup</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Input your monthly income, set your preferred currency (₹, $, €, £), and register initial liquid bank balances or credit limits.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-emerald-400 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Zero financial bank linking required</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-teal-500/40 transition-all flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "100ms" }}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20 group-hover:scale-110 transition-transform">
                    <Camera className="w-6 h-6" />
                  </div>
                  <span className="text-2xl font-black font-mono text-slate-700 group-hover:text-teal-500/60 transition-colors">02</span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">Instant OCR & 1-Tap Log</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Snap store receipts with your camera or drop digital bills. Gemini multimodal AI extracts line items, taxes, and categorizes automatically in &lt;800ms.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-teal-400 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Auto-categorizes Needs vs Wants</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-indigo-500/40 transition-all flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "200ms" }}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 group-hover:scale-110 transition-transform">
                    <Percent className="w-6 h-6" />
                  </div>
                  <span className="text-2xl font-black font-mono text-slate-700 group-hover:text-indigo-500/60 transition-colors">03</span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">50/30/20 Guardrails</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Real-time mathematical envelopes track your 50% Needs and 30% Wants caps. Receive instant W3C WebPush alarms before exceeding 85% limits.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-indigo-400 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Proactive desktop & phone alerts</span>
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "300ms" }}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform">
                    <Lock className="w-6 h-6" />
                  </div>
                  <span className="text-2xl font-black font-mono text-slate-700 group-hover:text-amber-500/60 transition-colors">04</span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">Biometric Lock & AI Sweeps</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Mask balances behind on-device Face ID / PIN security. Consult the 24/7 AI advisor to auto-sweep month-end surplus into high-yield savings.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-amber-400 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Zero-Trust client face vectors</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 3: WHY USE THIS APP (COMPARISON MATRIX & VALUE PROPOSITION) */}
      <section id="why-voultix" className="py-20 bg-[#080B11] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-xs font-bold text-teal-400 uppercase tracking-widest mb-3">
              <Scale className="w-3.5 h-3.5" />
              <span>Unmatched Advantage</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-display">
              Why Use Voultix AI Over Everything Else?
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed">
              Traditional banking apps sell your financial data to advertisers, while manual spreadsheets take hours of painful data entry. Voultix provides complete privacy and autonomous speed.
            </p>
          </div>

          {/* Deep Side-by-Side Comparison Matrix */}
          <div className="bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 overflow-hidden shadow-2xl max-w-5xl mx-auto">
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full min-w-[620px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950/90 border-b border-slate-800 text-slate-300">
                    <th className="p-4 sm:p-5 font-bold uppercase tracking-wider text-[11px] w-1/3">Platform Capability</th>
                    <th className="p-4 sm:p-5 font-black text-emerald-400 text-sm bg-emerald-950/30 border-x border-emerald-500/30 text-center w-1/4">
                      <div className="flex items-center justify-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Voultix AI</span>
                      </div>
                    </th>
                    <th className="p-4 sm:p-5 font-bold text-slate-400 text-center w-1/5">Traditional Banks</th>
                    <th className="p-4 sm:p-5 font-bold text-slate-400 text-center w-1/5">Excel / Sheets</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  
                  <tr>
                    <td className="p-4 sm:p-5 font-semibold text-white">
                      <div>Multimodal Receipt OCR</div>
                      <div className="text-[10px] text-slate-500">Gemini 2.5 Flash itemized extraction & tax recognition</div>
                    </td>
                    <td className="p-4 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                        <CheckCircle className="w-4 h-4" />
                        <span>&lt;800ms Auto</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                        <XCircle className="w-4 h-4" />
                        <span>None</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                        <XCircle className="w-4 h-4" />
                        <span>Manual typing</span>
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 font-semibold text-white">
                      <div>Zero-Trust Privacy & Biometrics</div>
                      <div className="text-[10px] text-slate-500">Local face vectors, PIN protection, zero data sold</div>
                    </td>
                    <td className="p-4 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                        <CheckCircle className="w-4 h-4" />
                        <span>100% On-Device</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                        <MinusCircle className="w-4 h-4" />
                        <span>Data shared with ad brokers</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                        <XCircle className="w-4 h-4" />
                        <span>Unencrypted file</span>
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 font-semibold text-white">
                      <div>50/30/20 Wealth Guardrails</div>
                      <div className="text-[10px] text-slate-500">Envelopes for Needs (50%), Wants (30%), Savings (20%)</div>
                    </td>
                    <td className="p-4 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                        <CheckCircle className="w-4 h-4" />
                        <span>Autonomous</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                        <XCircle className="w-4 h-4" />
                        <span>Basic pie charts</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                        <MinusCircle className="w-4 h-4" />
                        <span>Complex formulas</span>
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 font-semibold text-white">
                      <div>W3C WebPush Proactive Alarms</div>
                      <div className="text-[10px] text-slate-500">PC & Mobile native alerts when 85% budget is reached</div>
                    </td>
                    <td className="p-4 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                        <CheckCircle className="w-4 h-4" />
                        <span>Desktop & Mobile</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                        <XCircle className="w-4 h-4" />
                        <span>Marketing spam only</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                        <XCircle className="w-4 h-4" />
                        <span>Zero alerts</span>
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 font-semibold text-white">
                      <div>100% Offline Local-First Engine</div>
                      <div className="text-[10px] text-slate-500">IndexedDB local storage with automatic Firestore sync</div>
                    </td>
                    <td className="p-4 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                        <CheckCircle className="w-4 h-4" />
                        <span>Full Offline Mode</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                        <XCircle className="w-4 h-4" />
                        <span>Network error crash</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                        <MinusCircle className="w-4 h-4" />
                        <span>Version conflict</span>
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-4 sm:p-5 font-semibold text-white">
                      <div>24/7 Fiduciary AI Financial Advisor</div>
                      <div className="text-[10px] text-slate-500">Context-aware advice on affordability, runway & debt payoff</div>
                    </td>
                    <td className="p-4 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                        <CheckCircle className="w-4 h-4" />
                        <span>Included 24/7</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                        <XCircle className="w-4 h-4" />
                        <span>Scripted chatbot</span>
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                        <XCircle className="w-4 h-4" />
                        <span>None</span>
                      </span>
                    </td>
                  </tr>

                </tbody>
              </table>
            </div>
            <div className="sm:hidden p-2 text-center text-[10px] font-mono text-slate-500 border-t border-slate-800 bg-slate-950/60">
              👈 Swipe horizontally to view full comparison matrix 👉
            </div>
          </div>

          {/* 4 Value Cards */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
              <div className="text-emerald-400 font-bold text-sm mb-1">⏱️ Save 4+ Hours / Mo</div>
              <p className="text-[11px] text-slate-400">Zero manual bookkeeping. Scan receipts and let Gemini categorize everything instantly.</p>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
              <div className="text-teal-400 font-bold text-sm mb-1">🛡️ Total Peace of Mind</div>
              <p className="text-[11px] text-slate-400">Your bank credentials are never stored. No third-party data aggregator connections.</p>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
              <div className="text-indigo-400 font-bold text-sm mb-1">📈 Compound Wealth</div>
              <p className="text-[11px] text-slate-400">Automated 20% savings sweeps ensure emergency runway expands month over month.</p>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-800">
              <div className="text-amber-400 font-bold text-sm mb-1">📱 Works on Any Device</div>
              <p className="text-[11px] text-slate-400">Responsive native-feel app on iPhone, iPad, Android, MacBook, and Windows PC.</p>
            </div>
          </div>

        </div>
      </section>

      {/* HOW WE WORK • 4-STEP WEALTH EXECUTION ARCHITECTURE */}
      <section id="how-we-work" className="py-20 bg-[#070A10] border-b border-slate-800/80 scroll-reveal relative overflow-hidden">
        
        {/* Ambient radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-emerald-500/5 rounded-full blur-[140px] pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 text-left">
          
          {/* Section Header */}
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-2">
                <Activity className="w-3.5 h-3.5" />
                <span>Engineering Architecture</span>
              </div>
              <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-display">
                HOW WE WORK • <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">4-Step Wealth Execution</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl leading-relaxed">
                How Voultix coordinates biometric security, Gemini AI OCR extraction, autonomous guardrails, and compound runway intelligence into a seamless daily workflow.
              </p>
            </div>

            <button
              type="button"
              onClick={onLaunchApp}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0"
            >
              <span>Explore Full Execution Flow</span>
              <ArrowRight className="w-4 h-4 text-emerald-400" />
            </button>
          </div>

          {/* 4-Step Process Cards (Softvence "choose--card" Layout) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* STEP 1: CONNECT & BIOMETRIC HARDENING */}
            <div className="relative rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#0A0E17] to-slate-950 p-6 border-2 border-slate-800 hover:border-emerald-500/60 transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-950/40 flex flex-col justify-between overflow-hidden">
              {/* Softvence Ghost Giant Number */}
              <div className="absolute right-4 top-2 text-6xl font-mono font-black text-slate-800/30 select-none group-hover:text-emerald-500/20 transition-colors">
                01
              </div>

              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider mb-1">
                    Step 01 • Security First
                  </div>
                  <h4 className="text-lg font-bold text-white font-display">
                    Biometric Hardening & Vector Masking
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Lock your financial footprint locally with Face ID / Touch ID. Live balances are masked on-device using AES-256 zero-trust vectors.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-2 relative z-10">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>On-Device Vector Shield</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Instant Camouflage Mode</span>
                </div>
              </div>
            </div>

            {/* STEP 2: AUTONOMOUS INGESTION & OCR */}
            <div className="relative rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#0A0E17] to-slate-950 p-6 border-2 border-slate-800 hover:border-teal-500/60 transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-teal-950/40 flex flex-col justify-between overflow-hidden">
              {/* Softvence Ghost Giant Number */}
              <div className="absolute right-4 top-2 text-6xl font-mono font-black text-slate-800/30 select-none group-hover:text-teal-500/20 transition-colors">
                02
              </div>

              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20 group-hover:scale-110 transition-transform">
                  <ScanLine className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold text-teal-400 uppercase tracking-wider mb-1">
                    Step 02 • Zero Data Entry
                  </div>
                  <h4 className="text-lg font-bold text-white font-display">
                    Gemini OCR & 1-Tap Ingestion
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Snap paper receipts, invoices, or utility bills. Gemini 2.5 Flash extracts totals, taxes, and merchant line items in under 800ms.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-2 relative z-10">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                  <Check className="w-3.5 h-3.5 text-teal-400" />
                  <span>Sub-800ms Multi-line Parsing</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                  <Check className="w-3.5 h-3.5 text-teal-400" />
                  <span>Auto 50/30/20 Classification</span>
                </div>
              </div>
            </div>

            {/* STEP 3: AUTONOMOUS GUARDRAILS & RUNWAY */}
            <div className="relative rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#0A0E17] to-slate-950 p-6 border-2 border-slate-800 hover:border-indigo-500/60 transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-950/40 flex flex-col justify-between overflow-hidden">
              {/* Softvence Ghost Giant Number */}
              <div className="absolute right-4 top-2 text-6xl font-mono font-black text-slate-800/30 select-none group-hover:text-indigo-500/20 transition-colors">
                03
              </div>

              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 group-hover:scale-110 transition-transform">
                  <PieChart className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold text-indigo-400 uppercase tracking-wider mb-1">
                    Step 03 • Real-Time Discipline
                  </div>
                  <h4 className="text-lg font-bold text-white font-display">
                    50/30/20 Guardrails & Runway
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Dynamic envelope thresholds flag discretionary lifestyle creep before it happens, calculating your true survival runway in exact months.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-2 relative z-10">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                  <Check className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Survival Runway Projection</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                  <Check className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Hard Overspending Circuit Breakers</span>
                </div>
              </div>
            </div>

            {/* STEP 4: CONTINUOUS WEALTH COMPOUNDING */}
            <div className="relative rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#0A0E17] to-slate-950 p-6 border-2 border-slate-800 hover:border-purple-500/60 transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-purple-950/40 flex flex-col justify-between overflow-hidden">
              {/* Softvence Ghost Giant Number */}
              <div className="absolute right-4 top-2 text-6xl font-mono font-black text-slate-800/30 select-none group-hover:text-purple-500/20 transition-colors">
                04
              </div>

              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold text-purple-400 uppercase tracking-wider mb-1">
                    Step 04 • Compounding Velocity
                  </div>
                  <h4 className="text-lg font-bold text-white font-display">
                    Fiduciary AI & Debt Payoff
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Continuous wealth compounding through 24/7 fiduciary AI prompts, automated loan amortization sweeps, and recurring subscription tracking.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-2 relative z-10">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                  <Check className="w-3.5 h-3.5 text-purple-400" />
                  <span>24/7 Contextual Fiduciary Advice</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-300 font-semibold">
                  <Check className="w-3.5 h-3.5 text-purple-400" />
                  <span>Automated Loan Payoff Velocity</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* CORE SIX ENGINES SECTION */}
      <section id="features" className="py-20 bg-[#0B0F17] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 scroll-reveal">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Engineered for Precision
            </h2>
            <p className="text-2xl sm:text-4xl font-black text-white tracking-tight font-display">
              Six Powerful Engines in One Autonomous Platform
            </p>
            <p className="mt-3 text-sm text-slate-400">
              Every detail is calibrated to eliminate financial anxiety, catch budget leakage early,
              and build long-term personal wealth.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1: Multimodal OCR Scanner */}
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "100ms" }}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 mb-5 group-hover:scale-110 transition-transform">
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
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 2: Zero-Trust Biometric Security */}
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-teal-500/40 hover:shadow-xl hover:shadow-teal-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "180ms" }}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20 mb-5 group-hover:scale-110 transition-transform">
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
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 3: Cross-Platform Web Push */}
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "260ms" }}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 mb-5 group-hover:scale-110 transition-transform">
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
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 4: 50/30/20 Smart Rule & Runway */}
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-amber-500/40 hover:shadow-xl hover:shadow-amber-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "340ms" }}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 mb-5 group-hover:scale-110 transition-transform">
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
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 5: Multi-Bank & Card Management */}
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-rose-500/40 hover:shadow-xl hover:shadow-rose-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "420ms" }}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20 mb-5 group-hover:scale-110 transition-transform">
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
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 6: 24/7 AI Fiduciary Advisor */}
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "500ms" }}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 mb-5 group-hover:scale-110 transition-transform">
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
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE FINANCIAL HEALTH SIMULATOR */}
      <section id="calculator" className="py-20 bg-[#080B11] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 scroll-reveal">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Interactive Simulator
            </h2>
            <p className="text-2xl sm:text-3xl font-black text-white font-display">
              Instant Emergency Runway & Budget Health Estimator
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Adjust your monthly income, living expenses, and liquid savings to test your financial stability.
            </p>
          </div>

          <div className="max-w-4xl mx-auto p-6 sm:p-8 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-2xl scroll-reveal">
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
              <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4 text-left">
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
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 block font-medium">Monthly Savings</span>
                    <span className="text-sm font-bold font-mono text-emerald-400">
                      {formatCurrency(netSavings, currency)}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 block font-medium">Savings Rate</span>
                    <span className="text-sm font-bold font-mono text-indigo-400">
                      {savingsRate}%
                    </span>
                  </div>
                </div>

                {/* 50/30/20 Breakdown */}
                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Needs (50%):</span>
                    <span className="font-bold text-slate-200">{formatCurrency(Math.round(calcIncome * 0.5), currency)}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Wants (30%):</span>
                    <span className="font-bold text-slate-200">{formatCurrency(Math.round(calcIncome * 0.3), currency)}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400">Savings (20%):</span>
                    <span className="font-bold text-emerald-400">{formatCurrency(Math.round(calcIncome * 0.2), currency)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onLaunchApp}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Set This Strategy in App
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ZERO-TRUST SECURITY ARCHITECTURE */}
      <section id="security" className="py-20 bg-[#0B0F17] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 scroll-reveal">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 mx-auto mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Privacy by Design
            </h2>
            <p className="text-2xl sm:text-4xl font-black text-white tracking-tight font-display">
              Zero-Trust Architecture for Absolute Financial Privacy
            </p>
            <p className="mt-3 text-sm text-slate-400">
              No financial aggregator access. No third-party data selling. Your biometric data never leaves your browser.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 scroll-reveal" style={{ transitionDelay: "100ms" }}>
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20 mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Local Biometric Vectors</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Biometric face embeddings and verification checks execute entirely inside client browser Web Workers. Raw facial matrices are never transmitted over network sockets.
              </p>
            </div>

            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 scroll-reveal" style={{ transitionDelay: "200ms" }}>
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 mb-4">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Encrypted Vault Synchronization</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Multi-device persistence powered by Google Cloud Firestore with granular user-isolated security rules and offline IndexedDB fallback caches.
              </p>
            </div>

            <div className="p-6 bg-slate-900/90 rounded-3xl border border-slate-800 scroll-reveal" style={{ transitionDelay: "300ms" }}>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 mb-4">
                <BellRing className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Native W3C WebPush</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Receive proactive budget threshold alerts, salary deposit notices, and bill due reminders directly to your PC desktop and mobile shade without keeping tabs open.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING & TIERS */}
      <section id="pricing" className="py-20 bg-[#080B11] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 scroll-reveal">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Transparent Pricing
            </h2>
            <p className="text-2xl sm:text-4xl font-black text-white tracking-tight font-display">
              Simple, Honest Wealth Management
            </p>
            <p className="mt-3 text-sm text-slate-400">
              Start completely free. Upgrade anytime for unlimited multimodal OCR scans and continuous AI advisory tokens.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Tier */}
            <div className="p-8 bg-slate-900/90 rounded-3xl border border-slate-800 flex flex-col justify-between scroll-reveal">
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-slate-800 text-slate-300 border border-slate-700">
                  Standard Vault
                </span>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white font-mono">Free</span>
                  <span className="text-xs text-slate-400">Forever</span>
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  Essential personal finance, monthly 50/30/20 budgeting, and standard OCR scans.
                </p>

                <ul className="mt-6 space-y-3 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Up to 10 Gemini OCR receipt scans per month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Complete 50/30/20 budget planner & category limits</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Zero-trust biometric face & PIN lock</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Web push notification alerts</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={onLaunchApp}
                className="mt-8 w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-all active:scale-95 cursor-pointer"
              >
                Launch Free Vault
              </button>
            </div>

            {/* Pro Tier */}
            <div className="p-8 bg-gradient-to-br from-emerald-950/70 via-slate-900 to-teal-950/70 rounded-3xl border-2 border-emerald-500/60 shadow-2xl relative flex flex-col justify-between scroll-reveal">
              <div className="absolute -top-3.5 right-6 px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-500 text-slate-950 tracking-wider shadow-md">
                Recommended
              </div>

              <div>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Pro Guardian
                </span>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white font-mono">₹499</span>
                  <span className="text-xs text-slate-400">/ month</span>
                </div>
                <p className="mt-2 text-xs text-emerald-200/80">
                  Unlimited AI multimodal tokens, ad-free experience, and dedicated 24/7 AI investment advisor.
                </p>

                <ul className="mt-6 space-y-3 text-xs text-slate-200">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Unlimited multimodal Gemini receipt scans</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>100% Ad-Free uninterrupted workflow</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>24/7 Conversational AI financial advisor (2,000 tokens)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>High-priority multi-device Firestore cloud sync</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={onLaunchApp}
                className="mt-8 w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg transition-all active:scale-95 cursor-pointer"
              >
                Upgrade to Pro Guardian
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="py-20 bg-[#0B0F17] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 scroll-reveal">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Common Questions
            </h2>
            <p className="text-2xl sm:text-3xl font-black text-white font-display">
              Everything You Need to Know
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "How does the multimodal receipt scanner work?",
                a: "You can upload a receipt photo or capture one using your device camera. Our pipeline runs the image through Google Gemini multimodal AI to extract merchant names, line items, taxes, dates, and automatically assigns budget categories in seconds.",
              },
              {
                q: "Is my biometric and banking data secure?",
                a: "Yes. Voultix adheres to a strict Zero-Trust philosophy. Face authentication vectors are extracted and verified client-side using browser AI embeddings. Your raw images or biometric vectors are never sent to our servers.",
              },
              {
                q: "How do PC and Mobile push notifications work?",
                a: "Voultix uses standard W3C WebPush with a registered background service worker. When your budget reaches 85% or an expense is logged, an instant OS notification is displayed on your Mac, Windows, iPhone, or Android device.",
              },
              {
                q: "Can I use Voultix offline?",
                a: "Yes. Voultix features a full local-first architecture with IndexedDB offline caches and mutation queues. When internet connection drops, you can continue viewing and managing records in read-only mode, and changes automatically resync once reconnected.",
              },
            ].map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  className="bg-slate-900/90 rounded-2xl border border-slate-800 overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-white hover:text-emerald-400 transition-colors cursor-pointer"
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

      {/* FINAL CALL TO ACTION BANNER */}
      <section className="py-16 bg-[#080B11] text-center scroll-reveal">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/60 rounded-3xl border border-emerald-500/30 shadow-2xl relative overflow-hidden">
            <div className="relative z-10 space-y-4">
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-display">
                Ready to Master Your Personal Finances?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
                Join thousands building financial freedom with automated 50/30/20 wealth rules and AI receipt scanning.
              </p>
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  id="final-cta-launch-btn"
                  onClick={onLaunchApp}
                  className="w-full sm:w-auto px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
                >
                  Launch Voultix Platform
                </button>
                <button
                  type="button"
                  id="final-cta-signin-btn"
                  onClick={onOpenAuth}
                  className="w-full sm:w-auto px-6 py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm rounded-xl border border-slate-700 transition-all cursor-pointer"
                >
                  Create Account / Sign In
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MARKETING FOOTER (Mobbin Minimalist Style) */}
      <footer className="bg-[#06080D] border-t border-slate-800/80 py-12 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-4 gap-8 mb-10 text-left">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white text-sm font-display">Voultix AI</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Curated financial UI, automated wealth engines, and zero-trust biometric security.
            </p>
          </div>

          {/* Col 2 */}
          <div className="space-y-2">
            <div className="font-bold text-white text-xs uppercase tracking-wider">Features & Screens</div>
            <ul className="space-y-1.5 text-[11px] text-slate-400">
              <li>
                <button type="button" onClick={onLaunchApp} className="hover:text-emerald-400 cursor-pointer">
                  Multimodal Receipt OCR
                </button>
              </li>
              <li>
                <button type="button" onClick={onLaunchApp} className="hover:text-emerald-400 cursor-pointer">
                  50/30/20 Budget Planner
                </button>
              </li>
              <li>
                <button type="button" onClick={onLaunchApp} className="hover:text-emerald-400 cursor-pointer">
                  Emergency Shield Runway
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenPushManager} className="hover:text-emerald-400 cursor-pointer">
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
                <button type="button" onClick={onLaunchApp} className="hover:text-emerald-400 cursor-pointer">
                  Web App Dashboard (/app)
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenAuth} className="hover:text-emerald-400 cursor-pointer">
                  Sign In / Register
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenAdmin} className="hover:text-emerald-400 cursor-pointer">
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
            <button type="button" onClick={onOpenAdmin} className="hover:text-slate-400 cursor-pointer">
              Admin Portal
            </button>
            <span>•</span>
            <button type="button" onClick={onLaunchApp} className="hover:text-slate-400 cursor-pointer">
              Web App
            </button>
          </div>
        </div>
      </footer>

      {/* FLOATING SCROLL-TO-TOP & QUICK LAUNCH WIDGET */}
      {showScrollTop && (
        <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2 animate-in fade-in zoom-in-95 duration-200">
          <button
            type="button"
            onClick={scrollToTop}
            className="group flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 shadow-xl backdrop-blur-md transition-all active:scale-95 cursor-pointer text-xs font-bold"
            title="Scroll to top"
          >
            <ArrowUp className="w-4 h-4 text-emerald-400 group-hover:-translate-y-0.5 transition-transform" />
            <span className="text-[11px] font-mono">{Math.round(scrollProgress)}%</span>
          </button>

          <button
            type="button"
            onClick={onLaunchApp}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xl shadow-emerald-950/50 transition-all active:scale-95 cursor-pointer"
          >
            <span>Launch App</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
