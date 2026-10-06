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
  Copy,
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
  Globe,
} from "lucide-react";
import { formatCurrency } from "../utils/finance";
import { UserProfile } from "../types";
import { useLanguage } from "../i18n/LanguageContext";

interface LandingPageProps {
  onLaunchApp: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onOpenPushManager: () => void;
  userProfile: UserProfile;
  currentUser?: any;
  currency: string;
  onOpenLanguageModal?: () => void;
}

export interface ShowcaseScreenItem {
  id: string;
  num: string;
  tag: string;
  category: string;
  shortTitle: string;
  accentBorder: string;
  accentGlow: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  title: string;
  prompt: string;
  image: string;
  url: string;
  builds: string;
  highlights: string[];
}

export const SHOWCASE_SCREENS: ShowcaseScreenItem[] = [
  {
    id: "dashboard",
    num: "01",
    tag: "LIQUID CASH COMMAND",
    category: "Command Center",
    shortTitle: "Command Center",
    accentBorder: "border-emerald-500",
    accentGlow: "bg-emerald-500/20",
    badgeBg: "bg-emerald-500/10",
    badgeText: "text-emerald-400",
    badgeBorder: "border-emerald-500/30",
    title: "Total Assets, Safe Spend & Budget Command",
    prompt: "Show my net liquid balance, upcoming salary inflow, 50/30/20 monthly budget snapshot, and daily safe spend allowance.",
    image: "/showcase/voultix-dashboard.png",
    url: "https://voultix.app/app/dashboard",
    builds: "Unified financial command center displaying Available Liquid Cash (৳21,000), monthly salary inflow (৳35,000), dynamic Safe Spend (৳690/day), real-time financial health score (50/100 Fair), monthly budget progress bar, and instant 1-tap receipt OCR logging.",
    highlights: ["Available Liquid: ৳21,000", "Daily Safe Spend: ৳690", "Health Score: 50/100 Fair", "50/30/20 Budget Bar"],
  },
  {
    id: "currency-setup",
    num: "02",
    tag: "GLOBAL CURRENCY ENGINE",
    category: "Currency Vault",
    shortTitle: "Currency Vault",
    accentBorder: "border-teal-500",
    accentGlow: "bg-teal-500/20",
    badgeBg: "bg-teal-500/10",
    badgeText: "text-teal-400",
    badgeBorder: "border-teal-500/30",
    title: "One-Tap Multi-Currency Vault & Envelopes",
    prompt: "Set up my financial identity in Bangladeshi Taka (৳ BDT) with a monthly salary of ৳30,000 and custom budgeting envelopes.",
    image: "/showcase/voultix-currency-setup.png",
    url: "https://voultix.app/app/setup/currency",
    builds: "4-step essential setup modal with instant one-tap currency selection across INR (₹), USD ($), EUR (€), GBP (£), BDT (৳), AED, JPY (¥), CAD, AUD, SGD, SAR, CHF, and custom currency symbols with encrypted local vault storage.",
    highlights: ["Global Currency Matrix", "Live Profile Preview", "Custom Currency Symbol", "Encrypted Vault Storage"],
  },
  {
    id: "biometric-vault",
    num: "03",
    tag: "ZERO-TRUST BIOMETRICS",
    category: "Zero-Trust Biometrics",
    shortTitle: "Zero-Trust",
    accentBorder: "border-indigo-500",
    accentGlow: "bg-indigo-500/20",
    badgeBg: "bg-indigo-500/10",
    badgeText: "text-indigo-400",
    badgeBorder: "border-indigo-500/30",
    title: "Hardware Enclave Passkey & Face ID Security",
    prompt: "Lock all confidential balances and account numbers behind WebAuthn biometric sensors and client-side face vectors.",
    image: "/showcase/voultix-biometric-vault.png",
    url: "https://voultix.app/app/vault/security",
    builds: "Zero-Trust Biometric Security shield supporting hardware Touch ID / Passkey authentication, on-device facial verification via WebAssembly, and emergency Master PIN fallback with zero credential storage on remote servers.",
    highlights: ["Touch ID / Passkey Sensor", "On-Device Face ID", "Security Master PIN", "Zero Remote Storage"],
  },
  {
    id: "ai-guide",
    num: "04",
    tag: "24/7 FIDUCIARY INTELLIGENCE",
    category: "Gemini Fiduciary AI",
    shortTitle: "Gemini AI",
    accentBorder: "border-purple-500",
    accentGlow: "bg-purple-500/20",
    badgeBg: "bg-purple-500/10",
    badgeText: "text-purple-400",
    badgeBorder: "border-purple-500/30",
    title: "Personalized Gemini 1.8 Flash Financial Counsel",
    prompt: "Audit my monthly investment capacity, verify if I can afford a ৳11k travel budget, and advise how to safely draw from savings.",
    image: "/showcase/voultix-ai-guide.png",
    url: "https://voultix.app/app/guide/gemini-ai",
    builds: "Live Gemini Multimodal AI Financial Guide side drawer, featuring real-time conversational intelligence, quick financial scenario simulations (Travel limits, emergency fund withdrawals, gadget sinking funds), and investment portfolio guidance.",
    highlights: ["Gemini 1.8 Flash AI", "Travel Budget Affordability", "Instant Scenarios Simulation", "Fiduciary Guardrails"],
  },
  {
    id: "expense-advisor",
    num: "05",
    tag: "CASH-FLOW DIAGNOSTICS",
    category: "Cash-Flow Diagnostics",
    shortTitle: "Expense Audit",
    accentBorder: "border-amber-500",
    accentGlow: "bg-amber-500/20",
    badgeBg: "bg-amber-500/10",
    badgeText: "text-amber-400",
    badgeBorder: "border-amber-500/30",
    title: "Multi-Dimensional Spending & Debt Diagnostics",
    prompt: "Analyze my monthly expenditure ratio, calculate debt-to-income burden, and find hidden cutback opportunities.",
    image: "/showcase/voultix-expense-advisor.png",
    url: "https://voultix.app/app/advisor/expense-audit",
    builds: "Comprehensive AI Expense & Cash-Flow Advisor matrix computing Expense Discipline Score (72/100), Expense Ratio (42.86%), Debt Burden (0%), Free Cash Flow (৳20,000), and projected Annual Cutback Upside (৳2,40,000/yr).",
    highlights: ["Discipline Score 72/100", "Expense Ratio 42.86%", "Free Cash Flow ৳20,000", "Cutback Upside ৳2,40,000/yr"],
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  onOpenAuth,
  onOpenAdmin,
  onOpenPushManager,
  userProfile,
  currentUser,
  currency,
  onOpenLanguageModal,
}) => {
  const { currentLanguage, t } = useLanguage();
  // Showcase Lightbox & Filter State
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showVideoModal, setShowVideoModal] = useState<boolean>(false);
  const [activeShowcaseFilter, setActiveShowcaseFilter] = useState<string>("all");
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);

  const copyPrompt = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId(null), 2000);
  };

  const filteredScreens = useMemo(() => {
    if (activeShowcaseFilter === "all") return SHOWCASE_SCREENS;
    return SHOWCASE_SCREENS.filter((s) => s.id === activeShowcaseFilter);
  }, [activeShowcaseFilter]);

  // Responsive Viewport Detection (Mobile & Tablet < 1024px vs Laptop & Desktop >= 1024px)
  const [isSmallScreen, setIsSmallScreen] = useState<boolean>(() => {
    return typeof window !== "undefined" ? window.innerWidth < 1024 : false;
  });
  const [mobileShowcaseView, setMobileShowcaseView] = useState<"carousel" | "feed">("carousel");
  const touchStartXRef = useRef<number>(0);

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth < 1024);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Pinned Sticky Showcase Cards State & Refs (cep5ilse stack architecture for Desktop/Laptop)
  const stackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [activeStackIndex, setActiveStackIndex] = useState<number>(0);
  const activeIndexRef = useRef<number>(0);

  const scrollToCard = (index: number) => {
    if (isSmallScreen) {
      setActiveStackIndex(index);
      return;
    }
    if (!stackRef.current) return;
    const header = document.querySelector("header");
    const headerH = header ? header.offsetHeight : 64;
    const stackTop = stackRef.current.getBoundingClientRect().top + window.scrollY - headerH;
    const slot = Math.max(window.innerHeight - headerH, 620);
    window.scrollTo({ top: Math.round(stackTop + index * slot), behavior: "smooth" });
  };

  const nextShowcaseCard = () => {
    setActiveStackIndex((prev) => (prev < filteredScreens.length - 1 ? prev + 1 : 0));
  };

  const prevShowcaseCard = () => {
    setActiveStackIndex((prev) => (prev > 0 ? prev - 1 : filteredScreens.length - 1));
  };

  useEffect(() => {
    const stackEl = stackRef.current;
    const stageEl = stageRef.current;
    
    // Only run pinned sticky animation on desktop/laptop (>= 1024px) and when all screens are shown
    if (!stackEl || !stageEl || activeShowcaseFilter !== "all" || isSmallScreen) {
      if (stackEl) {
        stackEl.style.removeProperty("height");
        delete stackEl.dataset.mode;
      }
      if (stageEl) {
        const cards = Array.from(stageEl.children) as HTMLElement[];
        cards.forEach((c) => {
          c.style.removeProperty("--card-y");
          c.style.removeProperty("--card-scale");
          c.style.removeProperty("--card-brightness");
          c.style.removeProperty("z-index");
          c.style.removeProperty("transform");
          c.style.removeProperty("filter");
        });
      }
      return;
    }

    const cards = Array.from(stageEl.children) as HTMLElement[];
    const count = cards.length;
    if (count < 2) return;

    let slot = 0;
    let headerH = 64;
    let rafId = 0;
    let snapTimeout = 0;

    const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);

    const getStackTop = () => {
      const header = document.querySelector("header");
      const hHeight = header ? header.offsetHeight : headerH;
      return stackEl.getBoundingClientRect().top + window.scrollY - hHeight;
    };

    const updateCards = () => {
      rafId = 0;
      if (slot <= 0) return;
      const stackTop = getStackTop();
      const progress = clamp((window.scrollY - stackTop) / slot, 0, count - 1);
      const floorProgress = Math.floor(progress);

      const roundedProgress = Math.round(progress);
      if (roundedProgress !== activeIndexRef.current) {
        activeIndexRef.current = roundedProgress;
        setActiveStackIndex(roundedProgress);
      }

      const maxCardHeight = Math.max(...cards.map((c) => c.offsetHeight || 0), 540);
      const cardScale = Math.min(1, Math.max(0.80, (slot - 28) / maxCardHeight));

      cards.forEach((card, idx) => {
        const translateY = idx > progress
          ? 32 + slot * Math.min(idx - progress, 1.1)
          : 12 * clamp(3 - (progress - idx), 0, 3);

        let depthScale = 1;
        let brightness = 1;

        if (idx < floorProgress) {
          const depth = floorProgress - idx;
          depthScale = Math.max(0.93, 1 - depth * 0.028);
          brightness = Math.max(0.65, 1 - depth * 0.12);
        }

        const totalScale = depthScale * cardScale;
        card.style.setProperty("--card-y", `${translateY.toFixed(1)}px`);
        card.style.setProperty("--card-scale", totalScale.toFixed(4));
        card.style.setProperty("--card-brightness", brightness.toFixed(3));
        card.style.zIndex = String(idx + 10);
      });
    };

    const requestUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateCards);
      }
    };

    const recalculateDimensions = () => {
      const header = document.querySelector("header");
      headerH = header ? header.offsetHeight : 64;
      // Fits 768px/800px laptops comfortably
      slot = Math.max(window.innerHeight - headerH - 20, 620);

      stackEl.style.setProperty("--slot", `${slot}px`);
      stackEl.style.setProperty("--count", String(count));
      stackEl.style.height = `calc(${slot}px * ${count})`;
      stackEl.dataset.mode = "pinned";

      requestUpdate();
    };

    const handleSnapScroll = () => {
      window.clearTimeout(snapTimeout);
      snapTimeout = window.setTimeout(() => {
        if (slot <= 0) return;
        const stackTop = getStackTop();
        const currentProgress = (window.scrollY - stackTop) / slot;
        if (currentProgress <= 0 || currentProgress >= count - 1) return;

        const base = Math.floor(currentProgress);
        const sub = currentProgress - base;
        const nextIdx = sub > 0.42 ? base + 1 : base;
        const snapY = stackTop + nextIdx * slot;

        if (Math.abs(window.scrollY - snapY) > 5) {
          window.scrollTo({ top: snapY, behavior: "smooth" });
        }
      }, 250);
    };

    recalculateDimensions();

    const resizeObserver = new ResizeObserver(recalculateDimensions);
    cards.forEach((c) => resizeObserver.observe(c));

    window.addEventListener("resize", recalculateDimensions);
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("scroll", handleSnapScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(snapTimeout);
      resizeObserver.disconnect();
      window.removeEventListener("resize", recalculateDimensions);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("scroll", handleSnapScroll);
      delete stackEl.dataset.mode;
      stackEl.style.removeProperty("height");
      cards.forEach((c) => {
        c.style.removeProperty("transform");
        c.style.removeProperty("filter");
        c.style.removeProperty("z-index");
      });
    };
  }, [activeShowcaseFilter, filteredScreens.length, isSmallScreen]);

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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
        setShowVideoModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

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


  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const isLoggedIn = !!currentUser && !currentUser.isAnonymous;

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 font-sans selection:bg-emerald-500 selection:text-white relative overflow-x-clip">
      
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
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Left: Brand Mark */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-950/50 border border-emerald-400/30">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-sm sm:text-base font-black tracking-tight text-white font-display">
                  Voultix <span className="text-emerald-400 font-bold">AI</span>
                </span>
                <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  v2.4
                </span>
              </div>
            </div>
          </div>

          {/* Center: Navigation Segments (Desktop & Laptop >= 1024px) */}
          <nav className="hidden lg:flex items-center gap-1 text-xs font-semibold text-slate-300 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            <a href="#see-in-action" className="px-3 py-1.5 rounded-lg text-emerald-400 bg-emerald-500/10 font-bold hover:text-emerald-300 transition-colors flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Showcase</span>
            </a>
            <a href="#why-voultix" className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-slate-800/50 transition-colors">
              Why Voultix
            </a>
            <a href="#how-we-work" className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-slate-800/50 transition-colors">
              Architecture
            </a>
            <a href="#pricing" className="px-3 py-1.5 rounded-lg hover:text-white hover:bg-slate-800/50 transition-colors">
              Pricing
            </a>
          </nav>

          {/* Right Action Tools Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {isLoggedIn ? (
              <button
                type="button"
                id="landing-header-user-btn"
                onClick={onLaunchApp}
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs text-slate-200 transition-colors cursor-pointer"
              >
                <img
                  src={userProfile.avatarUrl}
                  alt={userProfile.name}
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span className="font-bold hidden sm:inline max-w-[100px] md:max-w-[120px] truncate">
                  {userProfile.name}
                </span>
              </button>
            ) : (
              <button
                type="button"
                id="landing-header-signin-btn"
                onClick={onOpenAuth}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800/80 rounded-xl border border-slate-800 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

            {/* Language Selector Button */}
            {onOpenLanguageModal && (
              <button
                type="button"
                id="landing-language-btn"
                onClick={onOpenLanguageModal}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-slate-800/90 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs text-slate-200 font-bold transition-all active:scale-95 cursor-pointer"
                title="Select Interface Language"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                <span>{currentLanguage.flag}</span>
                <span className="hidden sm:inline">{currentLanguage.nativeName}</span>
              </button>
            )}

            <button
              type="button"
              id="landing-header-launch-app-btn"
              onClick={onLaunchApp}
              className="flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-950/50 transition-all active:scale-95 cursor-pointer"
            >
              <span>Launch /app</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Mobile & Tablet Menu Toggle */}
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

        {/* Collapsible Mobile/Tablet Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-800/80 bg-slate-900/95 backdrop-blur-2xl px-4 py-4 space-y-3 transition-all animate-fadeIn max-h-[calc(100vh-64px)] overflow-y-auto">
            {isLoggedIn && (
              <div className="flex items-center gap-3 p-3 bg-slate-800/70 border border-slate-700/60 rounded-xl">
                <img
                  src={userProfile.avatarUrl}
                  alt={userProfile.name}
                  className="w-9 h-9 rounded-full object-cover border border-emerald-400/40"
                />
                <div className="min-w-0">
                  <div className="font-bold text-white text-sm truncate">{userProfile.name}</div>
                  <div className="text-[11px] text-emerald-400 font-mono">Active Session</div>
                </div>
              </div>
            )}

            <nav className="flex flex-col space-y-1.5 text-sm font-medium text-slate-200">
              <a
                href="#see-in-action"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl text-emerald-400 bg-emerald-500/10 hover:bg-slate-800/80 font-bold transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <span>Production Showcase</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">5 SCREENS</span>
              </a>
              <a
                href="#why-voultix"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Why Use Voultix</span>
                <span className="text-xs text-slate-500 font-mono">01</span>
              </a>
              <a
                href="#how-we-work"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Architecture (4 Steps)</span>
                <span className="text-xs text-slate-500 font-mono">02</span>
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Core 6 Engines</span>
                <span className="text-xs text-slate-500 font-mono">03</span>
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>Pricing Plans</span>
                <span className="text-xs text-slate-500 font-mono">04</span>
              </a>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl hover:bg-slate-800/80 hover:text-emerald-400 transition-colors flex items-center justify-between"
              >
                <span>FAQ & Guides</span>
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
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-950/40 cursor-pointer active:scale-95"
              >
                <span>Launch Voultix Platform</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {!isLoggedIn && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sign In / Create Account</span>
                </button>
              )}

              <div className="flex items-center justify-between pt-1 px-1 text-xs text-slate-400">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="hover:text-emerald-400 cursor-pointer text-[11px]"
                >
                  Admin Control Portal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenPushManager();
                  }}
                  className="hover:text-emerald-400 cursor-pointer text-[11px]"
                >
                  Push Notification Setup
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION (Mobbin Style) */}
      <section className="relative pt-10 pb-14 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          {/* Header Pill */}
          <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-[11px] sm:text-xs font-semibold text-slate-300 mb-5 sm:mb-6 shadow-sm max-w-full">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-emerald-400 font-bold shrink-0">Voultix Design System</span>
            <span className="text-slate-600 hidden sm:inline">•</span>
            <span className="hidden sm:inline">Discover 10+ Interactive Mobile UI Screens & Wealth Engines</span>
            <span className="sm:hidden text-slate-400">10+ Interactive Screens</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight max-w-4xl mx-auto leading-[1.18] sm:leading-tight font-display">
            The World’s Most Private & Intelligent{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400">
              Personal Wealth Platform
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-4 sm:mt-5 text-xs sm:text-base md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed px-2">
            Engineered with Google Gemini multimodal OCR, zero-trust client biometric security,
            automated 50/30/20 budget allocation, and cross-platform push notifications.
          </p>

          {/* Dual Action Hero CTAs */}
          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-3.5 max-w-md sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={onLaunchApp}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl sm:rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-emerald-950/60 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <span>Launch Live /app Platform</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#video-walkthrough"
              onClick={() => setShowVideoModal(true)}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl sm:rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-xs sm:text-sm border border-slate-700 shadow-lg flex items-center justify-center gap-2.5 transition-all cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
              <span>Watch 4K Video Tour</span>
            </a>
          </div>

          {/* Quick Stats Banner */}
          <div className="mt-10 sm:mt-12 pt-6 sm:pt-8 border-t border-slate-800/60 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 max-w-4xl mx-auto text-left">
            <div className="p-3 sm:p-3.5 bg-slate-900/60 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
              <div className="text-base sm:text-lg md:text-xl font-black text-white font-mono truncate">10+ Hubs</div>
              <div className="text-[10px] sm:text-[11px] text-slate-400 truncate">Full Mobile App Suite</div>
            </div>
            <div className="p-3 sm:p-3.5 bg-slate-900/60 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
              <div className="text-base sm:text-lg md:text-xl font-black text-emerald-400 font-mono truncate">&lt; 800ms</div>
              <div className="text-[10px] sm:text-[11px] text-slate-400 truncate">Gemini Multimodal OCR</div>
            </div>
            <div className="p-3 sm:p-3.5 bg-slate-900/60 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
              <div className="text-base sm:text-lg md:text-xl font-black text-indigo-400 font-mono truncate">Zero-Trust</div>
              <div className="text-[10px] sm:text-[11px] text-slate-400 truncate">On-Device Face Vectors</div>
            </div>
            <div className="p-3 sm:p-3.5 bg-slate-900/60 rounded-xl sm:rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors">
              <div className="text-base sm:text-lg md:text-xl font-black text-amber-400 font-mono truncate">50/30/20</div>
              <div className="text-[10px] sm:text-[11px] text-slate-400 truncate">Automated Wealth Rule</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 CORE SCREENS, 5 PROMPTS: "SEE VOULTIX IN ACTION" SHOWCASE (CEP5ILSE ARCHITECTURE) */}
      <section id="see-in-action" className="py-14 sm:py-20 lg:py-28 bg-[#070A12] border-b border-slate-800/80 relative overflow-visible">
        
        {/* Modern Dot Matrix Grid Background with Radial Fade */}
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,#000_70%,transparent_100%)] pointer-events-none opacity-40 -z-10" />

        {/* Ambient Top Spotlight Cone */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[500px] bg-gradient-to-b from-emerald-500/15 via-teal-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/3 -right-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none -z-10" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none -z-10" />

        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
          
          {/* Section Head: Title, Pill & Directives Pitch */}
          <div className="text-center max-w-4xl mx-auto mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-slate-900/90 border border-emerald-500/30 text-[11px] sm:text-xs font-mono font-semibold text-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.18)] mb-3 sm:mb-4 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>Zero-Trust Production Suite</span>
              <span className="text-slate-600 hidden sm:inline">•</span>
              <span className="text-slate-400 font-sans font-normal hidden sm:inline">5 Interactive Stages</span>
            </div>
            
            <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tight font-display leading-[1.1] sm:leading-[1.08]">
              See <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-300">Voultix in Action</span>
            </h2>
            
            <p className="mt-3 sm:mt-5 text-xs sm:text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed px-2">
              Every screen below is real production Voultix in action — synthesized directly from user directives, autonomous 50/30/20 math, and zero-trust biometric encryption.
            </p>

            {/* Quick Action Navigation Bar */}
            <div className="mt-5 sm:mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setShowVideoModal(true)}
                className="px-3.5 sm:px-4 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-700/80 hover:border-emerald-500/50 text-xs font-bold transition-all flex items-center gap-2 shadow-lg hover:shadow-emerald-500/10 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current text-emerald-400" />
                <span>Watch 4K Video Tour</span>
              </button>

              <button
                type="button"
                onClick={onLaunchApp}
                className="px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-950/60 active:scale-95 cursor-pointer"
              >
                <span>Launch All 5 Screens in /app</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Ultra-Modern Segmented Floating Island Dock (Scrollable on Mobile & Tablet) */}
            <div className="mt-6 sm:mt-9 flex flex-col items-center justify-center gap-3 w-full">
              <div className="w-full overflow-x-auto no-scrollbar py-1 px-1">
                <div className="p-1 sm:p-1.5 bg-[#090D16]/90 backdrop-blur-2xl border border-white/10 rounded-2xl sm:rounded-full shadow-[0_16px_50px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.05)] flex items-center justify-start sm:justify-center gap-1 sm:gap-1.5 min-w-max mx-auto">
                  {SHOWCASE_SCREENS.map((item, idx) => {
                    const isActive = activeShowcaseFilter === "all" 
                      ? activeStackIndex === idx 
                      : activeShowcaseFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (activeShowcaseFilter !== "all") {
                            setActiveShowcaseFilter("all");
                          }
                          scrollToCard(idx);
                        }}
                        className={`group relative px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-full text-[11px] sm:text-xs font-mono font-bold transition-all duration-300 flex items-center gap-1.5 sm:gap-2 cursor-pointer ${
                          isActive
                            ? "bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-400 text-slate-950 shadow-[0_4px_18px_rgba(16,185,129,0.35)] scale-[1.02]"
                            : "text-slate-400 hover:text-white hover:bg-white/[0.06]"
                        }`}
                      >
                        <span className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] font-black transition-colors ${
                          isActive ? "bg-slate-950/25 text-slate-950" : "bg-slate-800 text-slate-400 group-hover:text-white"
                        }`}>
                          {item.num}
                        </span>
                        <span className="font-sans font-semibold tracking-tight">{item.shortTitle}</span>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-pulse ml-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5-Step Segmented Scrub Progress Indicator */}
              <div className="flex items-center gap-3 text-xs font-mono text-slate-400 mt-1 sm:mt-2">
                <div className="flex items-center gap-1.5">
                  {SHOWCASE_SCREENS.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => scrollToCard(i)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        i === activeStackIndex
                          ? "w-8 bg-gradient-to-r from-emerald-400 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.6)]"
                          : i < activeStackIndex
                          ? "w-4 bg-emerald-500/50 hover:bg-emerald-400"
                          : "w-4 bg-slate-800 hover:bg-slate-700"
                      }`}
                      aria-label={`Jump to screen ${i + 1}`}
                    />
                  ))}
                </div>
                <span className="text-slate-600">•</span>
                <span className="text-[11px] text-slate-400 font-medium">Stage {activeStackIndex + 1} of 5</span>

                {/* Mobile / Tablet Feed vs Carousel Mode Switcher */}
                {isSmallScreen && activeShowcaseFilter === "all" && (
                  <>
                    <span className="text-slate-600">•</span>
                    <button
                      type="button"
                      onClick={() => setMobileShowcaseView(mobileShowcaseView === "carousel" ? "feed" : "carousel")}
                      className="text-[10px] text-emerald-400 hover:text-emerald-300 underline underline-offset-2 cursor-pointer font-sans"
                    >
                      {mobileShowcaseView === "carousel" ? "View all 5" : "Swipe mode"}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Cards Showcase: Responsive Mode Handling */}
          {/* A: Mobile & Tablet Swipeable Carousel (< 1024px) */}
          {isSmallScreen && activeShowcaseFilter === "all" && mobileShowcaseView === "carousel" ? (
            <div className="w-full max-w-4xl mx-auto space-y-4">
              {(() => {
                const item = filteredScreens[activeStackIndex] || filteredScreens[0];
                return (
                  <div
                    key={item.id}
                    onTouchStart={(e) => {
                      touchStartXRef.current = e.touches[0].clientX;
                    }}
                    onTouchEnd={(e) => {
                      const touchEndX = e.changedTouches[0].clientX;
                      const diff = touchStartXRef.current - touchEndX;
                      if (diff > 45) {
                        nextShowcaseCard();
                      } else if (diff < -45) {
                        prevShowcaseCard();
                      }
                    }}
                    className="w-full rounded-2xl sm:rounded-3xl bg-[#0A0E18]/95 backdrop-blur-3xl border border-white/[0.08] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9)] overflow-hidden p-4 sm:p-6 md:p-7 relative transition-all duration-300 animate-fadeIn"
                  >
                    {/* Top Edge Specular Hairline */}
                    <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/60 via-teal-300/40 to-transparent pointer-events-none" />
                    
                    {/* Background Watermark Numeral */}
                    <div className="absolute top-2 right-4 text-7xl sm:text-8xl font-black font-mono tracking-tighter text-white/[0.03] select-none pointer-events-none">
                      {item.num}
                    </div>

                    <div className="relative z-10 flex flex-col gap-3.5 sm:gap-4">
                      {/* Top Header Row (Title & AI Directive Capsule) */}
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 text-left">
                        <div className="min-w-0 flex-1">
                          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider mb-1.5 bg-white/[0.04] border border-white/[0.08] text-slate-300 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-emerald-400">{item.tag}</span>
                            <span className="text-slate-600">•</span>
                            <span className="text-slate-400">Step {item.num}</span>
                          </div>
                          <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight font-display leading-tight">
                            {item.title}
                          </h3>
                        </div>

                        {/* Modern AI Directive Capsule */}
                        <div className="bg-[#060911]/90 backdrop-blur-md border border-white/[0.08] hover:border-emerald-500/40 rounded-xl sm:rounded-2xl p-3 sm:p-3.5 md:max-w-sm w-full text-left shadow-inner transition-all relative overflow-hidden">
                          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-emerald-500/40 via-teal-400/20 to-transparent pointer-events-none" />
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-extrabold flex items-center gap-1.5">
                              <Bot className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
                              <span>AI User Directive</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyPrompt(item.id, item.prompt)}
                              className="text-[9px] sm:text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.06] transition-colors cursor-pointer"
                              title="Copy prompt"
                            >
                              {copiedPromptId === item.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400 font-bold">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-slate-400" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="text-xs sm:text-[13px] font-medium text-slate-200 italic leading-relaxed">
                            "{item.prompt}"
                          </p>
                          <div className="mt-2 pt-1.5 border-t border-white/[0.05] flex items-center justify-between text-[9px] sm:text-[10px] font-mono text-slate-500">
                            <span>Gemini Multimodal</span>
                            <span className="text-emerald-400/80">Autonomous Rule</span>
                          </div>
                        </div>
                      </div>

                      {/* Browser Mockup Window Frame */}
                      <div
                        onClick={() => setLightboxIndex(SHOWCASE_SCREENS.findIndex((s) => s.id === item.id))}
                        className="rounded-xl sm:rounded-2xl border border-white/[0.08] bg-[#070A12] overflow-hidden shadow-2xl relative group/frame cursor-pointer transition-all duration-300 hover:border-emerald-500/50"
                      >
                        {/* macOS Style Chrome Bar */}
                        <div className="px-3 sm:px-4 py-2 bg-slate-900/90 border-b border-white/[0.06] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1">
                              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                            </div>
                            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-white/[0.08] text-[10px] font-mono text-slate-300">
                              <Lock className="w-2.5 h-2.5 text-emerald-400" />
                              <span className="truncate max-w-[150px] sm:max-w-none">{item.url}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] sm:text-[10px] font-mono font-bold uppercase">
                              4K Preview
                            </span>
                            <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                          </div>
                        </div>

                        {/* Screenshot Image Viewport */}
                        <div className="relative bg-[#070A12] flex items-center justify-center overflow-hidden max-h-[190px] sm:max-h-[260px] md:max-h-[320px]">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full max-h-[190px] sm:max-h-[260px] md:max-h-[320px] object-contain object-top"
                            loading="lazy"
                          />
                        </div>
                      </div>

                      {/* Bottom Information & Action Tray */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
                        <div className="flex-1 bg-white/[0.02] border border-white/[0.07] rounded-xl sm:rounded-2xl p-3 text-left flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                            <Zap className="w-3.5 h-3.5 text-emerald-400" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-emerald-400 mb-0.5">
                              Autonomous Output & Logic
                            </div>
                            <p className="text-slate-300 text-[11px] sm:text-xs leading-relaxed line-clamp-2 sm:line-clamp-none">
                              {item.builds}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={onLaunchApp}
                            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                          >
                            <span>Launch in /app</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Touch Carousel Navigation Bar (Prev / Next & Swipe Hint) */}
              <div className="flex items-center justify-between gap-2 p-2 bg-slate-900/80 border border-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={prevShowcaseCard}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-emerald-400" />
                  <span>Prev</span>
                </button>

                <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                  <span>👈 Swipe or tap tabs 👉</span>
                </div>

                <button
                  type="button"
                  onClick={nextShowcaseCard}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4 text-emerald-400" />
                </button>
              </div>
            </div>
          ) : !isSmallScreen && activeShowcaseFilter === "all" ? (
            /* B: Desktop & Laptop Pinned Sticky Deck (>= 1024px) */
            <div
              ref={stackRef}
              data-mode="pinned"
              className="showcase-stack w-full relative"
              style={{ minHeight: "100vh" }}
            >
              <div
                ref={stageRef}
                data-stage="true"
                className="showcase-stage sticky top-[76px] w-full block overflow-visible"
              >
                {filteredScreens.map((item, idx) => (
                  <div
                    key={item.id}
                    data-card-index={idx}
                    className="showcase-card absolute inset-x-0 top-0 mx-auto w-full max-w-5xl rounded-[28px] sm:rounded-[36px] bg-[#0A0E18]/95 backdrop-blur-3xl border border-white/[0.08] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.04)] transition-[box-shadow,border-color] duration-300 origin-top will-change-transform group overflow-hidden"
                    style={{
                      transformOrigin: "top center",
                      zIndex: idx + 10,
                      transform: `translate3d(0, var(--card-y, ${idx === 0 ? "28px" : "1200px"}), 0) scale(var(--card-scale, 1))`,
                      filter: "brightness(var(--card-brightness, 1))",
                    }}
                  >
                    {/* Specular Top Edge Hairline */}
                    <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/60 via-teal-300/40 to-transparent pointer-events-none" />

                    {/* Subtle Inner Ambient Glow Aura */}
                    <div className={`absolute -top-24 -right-24 w-80 h-80 rounded-full blur-[110px] pointer-events-none opacity-20 ${item.accentGlow}`} />

                    {/* Background Watermark Numeral */}
                    <div className="absolute top-3 right-8 text-8xl sm:text-9xl font-black font-mono tracking-tighter text-white/[0.035] select-none pointer-events-none">
                      {item.num}
                    </div>

                    <div className="p-5 sm:p-6 lg:p-7 xl:p-8 relative z-10 flex flex-col gap-3.5 sm:gap-4">
                      {/* Top Header Row (Title & Prompt Capsule) */}
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
                        <div className="min-w-0 max-w-xl text-left">
                          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider mb-2 bg-white/[0.04] border border-white/[0.08] text-slate-300 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-emerald-400">{item.tag}</span>
                            <span className="text-slate-600">•</span>
                            <span className="text-slate-400">Step {item.num}</span>
                          </div>
                          <h3 className="text-xl sm:text-2xl md:text-3xl lg:text-[30px] font-extrabold text-white tracking-tight font-display leading-tight">
                            {item.title}
                          </h3>
                        </div>

                        {/* Modern AI Directive Capsule */}
                        <div className="bg-[#060911]/90 backdrop-blur-md border border-white/[0.08] hover:border-emerald-500/40 rounded-2xl p-3.5 sm:p-4 max-w-md w-full text-left shadow-inner transition-all group/prompt relative overflow-hidden">
                          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-emerald-500/40 via-teal-400/20 to-transparent pointer-events-none" />
                          
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-extrabold flex items-center gap-1.5">
                              <Bot className="w-3.5 h-3.5 text-emerald-400" />
                              <span>AI User Directive</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyPrompt(item.id, item.prompt)}
                              className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-colors cursor-pointer"
                              title="Copy prompt"
                            >
                              {copiedPromptId === item.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400 font-bold">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-slate-400" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="text-xs sm:text-[13px] font-medium text-slate-200 italic leading-relaxed">
                            "{item.prompt}"
                          </p>
                          <div className="mt-2 pt-1.5 border-t border-white/[0.05] flex items-center justify-between text-[10px] font-mono text-slate-500">
                            <span>Gemini Multimodal</span>
                            <span className="text-emerald-400/80">Autonomous Rule Applied</span>
                          </div>
                        </div>
                      </div>

                      {/* Browser Mockup Window Frame */}
                      <div
                        onClick={() => setLightboxIndex(SHOWCASE_SCREENS.findIndex((s) => s.id === item.id))}
                        className="rounded-2xl border border-white/[0.08] bg-[#070A12] overflow-hidden shadow-2xl relative group/frame cursor-pointer transition-all duration-300 hover:border-emerald-500/50 hover:shadow-[0_20px_50px_rgba(16,185,129,0.18)]"
                      >
                        {/* macOS Style Chrome Bar */}
                        <div className="px-4 py-2.5 bg-slate-900/90 border-b border-white/[0.06] flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                              <div className="w-3 h-3 rounded-full bg-rose-500/80 border border-rose-600/40" />
                              <div className="w-3 h-3 rounded-full bg-amber-500/80 border border-amber-600/40" />
                              <div className="w-3 h-3 rounded-full bg-emerald-500/80 border border-emerald-600/40" />
                            </div>
                            
                            {/* Pill URL Bar */}
                            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/80 border border-white/[0.08] text-[11px] font-mono text-slate-300">
                              <Lock className="w-3 h-3 text-emerald-400" />
                              <span>{item.url}</span>
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-1" />
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-mono font-bold tracking-wider uppercase">
                              Ultra-HD 4K Preview
                            </span>
                            <span className="text-slate-400 group-hover/frame:text-white flex items-center gap-1 text-xs font-mono transition-colors">
                              <Maximize2 className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Expand</span>
                            </span>
                          </div>
                        </div>

                        {/* Screenshot Image Viewport */}
                        <div className="relative bg-[#070A12] flex items-center justify-center overflow-hidden max-h-[300px] lg:max-h-[350px] xl:max-h-[400px]">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full max-h-[300px] lg:max-h-[350px] xl:max-h-[400px] object-contain object-top transition-transform duration-500 group-hover/frame:scale-[1.015]"
                            loading="lazy"
                          />

                          {/* Hover Shimmer & Action Pill */}
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent opacity-0 group-hover/frame:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                            <span className="px-5 py-2.5 rounded-full bg-emerald-500 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-2xl flex items-center gap-2 transform group-hover/frame:scale-105 transition-transform">
                              <Eye className="w-4 h-4" />
                              <span>Click to Expand Full-Screen (4K)</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Information & Action Tray */}
                      <div className="pt-1 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 text-xs sm:text-sm">
                        {/* Engine Output Box */}
                        <div className="flex-1 bg-white/[0.02] border border-white/[0.07] rounded-2xl p-3 sm:p-3.5 text-left flex items-start gap-3">
                          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                            <Zap className="w-4 h-4 text-emerald-400" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 mb-0.5">
                              Autonomous Output & Logic
                            </div>
                            <p className="text-slate-300 text-xs sm:text-[13px] leading-relaxed line-clamp-2">
                              {item.builds}
                            </p>
                          </div>
                        </div>

                        {/* Highlights Pills & Launch Button */}
                        <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
                          <div className="hidden sm:flex flex-wrap items-center gap-1.5">
                            {item.highlights.slice(0, 2).map((h, i) => (
                              <span
                                key={i}
                                className="px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-[11px] font-mono text-slate-300 flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                <span>{h}</span>
                              </span>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={onLaunchApp}
                            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-[0_4px_20px_rgba(16,185,129,0.35)] active:scale-95 cursor-pointer"
                          >
                            <span>Launch in /app</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* C: Linear Feed Mode (for Filtered or Mobile Feed) */
            <div className="w-full max-w-5xl mx-auto space-y-6 sm:space-y-10">
              {filteredScreens.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl sm:rounded-[32px] bg-[#0A0E18]/95 backdrop-blur-3xl border border-white/[0.08] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9)] overflow-hidden p-4 sm:p-6 lg:p-8 relative"
                >
                  {/* Specular Top Edge Hairline */}
                  <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/60 via-teal-300/40 to-transparent pointer-events-none" />

                  {/* Header Row */}
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 sm:gap-4 mb-3 sm:mb-4">
                    <div className="min-w-0 max-w-xl text-left">
                      <div className="inline-flex items-center gap-2 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider mb-2 bg-white/[0.04] border border-white/[0.08] text-slate-300 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-emerald-400">{item.tag}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-slate-400">Step {item.num}</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight font-display leading-tight">
                        {item.title}
                      </h3>
                    </div>

                    {/* AI Prompt Box */}
                    <div className="bg-[#060911]/90 backdrop-blur-md border border-white/[0.08] hover:border-emerald-500/40 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:max-w-md w-full text-left shadow-inner transition-all group/prompt relative overflow-hidden">
                      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-emerald-500/40 via-teal-400/20 to-transparent pointer-events-none" />
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-extrabold flex items-center gap-1.5">
                          <Bot className="w-3.5 h-3.5 text-emerald-400" />
                          <span>AI User Directive</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyPrompt(item.id, item.prompt)}
                          className="text-[10px] font-mono text-slate-400 hover:text-white flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] transition-colors cursor-pointer"
                        >
                          {copiedPromptId === item.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400 font-bold">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-slate-400" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs sm:text-[13px] font-medium text-slate-200 italic leading-relaxed">
                        "{item.prompt}"
                      </p>
                      <div className="mt-2 pt-1.5 border-t border-white/[0.05] flex items-center justify-between text-[10px] font-mono text-slate-500">
                        <span>Gemini Multimodal</span>
                        <span className="text-emerald-400/80">Autonomous Rule Applied</span>
                      </div>
                    </div>
                  </div>

                  {/* Browser Mockup Frame */}
                  <div
                    onClick={() => setLightboxIndex(SHOWCASE_SCREENS.findIndex((s) => s.id === item.id))}
                    className="rounded-xl sm:rounded-2xl border border-white/[0.08] bg-[#070A12] overflow-hidden shadow-2xl relative group/frame cursor-pointer transition-all duration-300 hover:border-emerald-500/50 my-3 sm:my-4"
                  >
                    <div className="px-3 sm:px-4 py-2 sm:py-2.5 bg-slate-900/90 border-b border-white/[0.06] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-500/80" />
                          <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-500/80" />
                          <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500/80" />
                        </div>
                        <div className="flex items-center gap-1.5 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-slate-950/80 border border-white/[0.08] text-[10px] sm:text-[11px] font-mono text-slate-300">
                          <Lock className="w-3 h-3 text-emerald-400" />
                          <span className="truncate max-w-[140px] sm:max-w-none">{item.url}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] sm:text-[10px] font-bold">
                          Ultra-HD 4K Preview
                        </span>
                        <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </div>

                    <div className="relative bg-[#070A12] flex items-center justify-center overflow-hidden min-h-[190px] sm:min-h-[280px] md:min-h-[350px]">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full max-h-[380px] object-contain transition-transform duration-500 group-hover/frame:scale-[1.015]"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  {/* Highlights Pills Row */}
                  <div className="hidden sm:flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
                    {item.highlights.map((h, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-[10px] sm:text-[11px] font-mono text-slate-300 flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
                        <span>{h}</span>
                      </span>
                    ))}
                  </div>

                  {/* Bottom Deliverable Summary */}
                  <div className="pt-3 sm:pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs sm:text-sm">
                    <div className="flex-1 bg-white/[0.02] border border-white/[0.07] rounded-xl sm:rounded-2xl p-3 sm:p-4 text-left flex items-start gap-3">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                        <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 mb-0.5">
                          Autonomous Output & Logic
                        </div>
                        <p className="text-slate-300 text-xs sm:text-[13px] leading-relaxed">
                          {item.builds}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onLaunchApp}
                      className="shrink-0 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                    >
                      <span>Launch in /app</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* SECTION 3: WHY USE THIS APP (COMPARISON MATRIX & VALUE PROPOSITION) */}
      <section id="why-voultix" className="py-14 sm:py-20 bg-[#080B11] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-xs font-bold text-teal-400 uppercase tracking-widest mb-3">
              <Scale className="w-3.5 h-3.5" />
              <span>Unmatched Advantage</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight font-display">
              Why Use Voultix AI Over Everything Else?
            </h2>
            <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed px-2">
              Traditional banking apps sell your financial data to advertisers, while manual spreadsheets take hours of painful data entry. Voultix provides complete privacy and autonomous speed.
            </p>
          </div>

          {/* Deep Side-by-Side Comparison Matrix with Sticky Capability Column */}
          <div className="bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 overflow-hidden shadow-2xl max-w-5xl mx-auto">
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full min-w-[580px] sm:min-w-[620px] text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-950/90 border-b border-slate-800 text-slate-300">
                    <th className="p-3.5 sm:p-5 font-bold uppercase tracking-wider text-[10px] sm:text-[11px] w-2/5 sm:w-1/3 sticky left-0 bg-slate-950/95 backdrop-blur-md z-10 shadow-[4px_0_12px_rgba(0,0,0,0.6)]">
                      Platform Capability
                    </th>
                    <th className="p-3.5 sm:p-5 font-black text-emerald-400 text-xs sm:text-sm bg-emerald-950/30 border-x border-emerald-500/30 text-center w-1/4">
                      <div className="flex items-center justify-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Voultix AI</span>
                      </div>
                    </th>
                    <th className="p-3.5 sm:p-5 font-bold text-slate-400 text-center w-1/5 text-[11px] sm:text-xs">Traditional Banks</th>
                    <th className="p-3.5 sm:p-5 font-bold text-slate-400 text-center w-1/5 text-[11px] sm:text-xs">Excel / Sheets</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  
                  <tr>
                    <td className="p-3.5 sm:p-5 font-semibold text-white sticky left-0 bg-slate-900/95 backdrop-blur-md z-10 shadow-[4px_0_12px_rgba(0,0,0,0.6)]">
                      <div className="text-xs sm:text-sm">Multimodal Receipt OCR</div>
                      <div className="text-[10px] text-slate-400 line-clamp-1 sm:line-clamp-none">Gemini 2.5 Flash itemized extraction & tax recognition</div>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px] sm:text-xs">
                        <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>&lt;800ms Auto</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium text-[11px] sm:text-xs">
                        <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>None</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium text-[11px] sm:text-xs">
                        <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Manual typing</span>
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-3.5 sm:p-5 font-semibold text-white sticky left-0 bg-slate-900/95 backdrop-blur-md z-10 shadow-[4px_0_12px_rgba(0,0,0,0.6)]">
                      <div className="text-xs sm:text-sm">Zero-Trust Privacy & Biometrics</div>
                      <div className="text-[10px] text-slate-400 line-clamp-1 sm:line-clamp-none">Local face vectors, PIN protection, zero data sold</div>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px] sm:text-xs">
                        <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>100% On-Device</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-amber-400 font-medium text-[11px] sm:text-xs">
                        <MinusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Data shared</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium text-[11px] sm:text-xs">
                        <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Unencrypted</span>
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-3.5 sm:p-5 font-semibold text-white sticky left-0 bg-slate-900/95 backdrop-blur-md z-10 shadow-[4px_0_12px_rgba(0,0,0,0.6)]">
                      <div className="text-xs sm:text-sm">50/30/20 Wealth Guardrails</div>
                      <div className="text-[10px] text-slate-400 line-clamp-1 sm:line-clamp-none">Envelopes for Needs (50%), Wants (30%), Savings (20%)</div>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px] sm:text-xs">
                        <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Autonomous</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium text-[11px] sm:text-xs">
                        <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Basic charts</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-amber-400 font-medium text-[11px] sm:text-xs">
                        <MinusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Formulas only</span>
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-3.5 sm:p-5 font-semibold text-white sticky left-0 bg-slate-900/95 backdrop-blur-md z-10 shadow-[4px_0_12px_rgba(0,0,0,0.6)]">
                      <div className="text-xs sm:text-sm">W3C WebPush Proactive Alarms</div>
                      <div className="text-[10px] text-slate-400 line-clamp-1 sm:line-clamp-none">PC & Mobile native alerts when 85% budget is reached</div>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px] sm:text-xs">
                        <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Desktop & Mobile</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium text-[11px] sm:text-xs">
                        <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Marketing spam</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium text-[11px] sm:text-xs">
                        <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Zero alerts</span>
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-3.5 sm:p-5 font-semibold text-white sticky left-0 bg-slate-900/95 backdrop-blur-md z-10 shadow-[4px_0_12px_rgba(0,0,0,0.6)]">
                      <div className="text-xs sm:text-sm">100% Offline Local-First Engine</div>
                      <div className="text-[10px] text-slate-400 line-clamp-1 sm:line-clamp-none">IndexedDB local storage with automatic Firestore sync</div>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px] sm:text-xs">
                        <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Full Offline Mode</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium text-[11px] sm:text-xs">
                        <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Network crash</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-amber-400 font-medium text-[11px] sm:text-xs">
                        <MinusCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Sync conflicts</span>
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="p-3.5 sm:p-5 font-semibold text-white sticky left-0 bg-slate-900/95 backdrop-blur-md z-10 shadow-[4px_0_12px_rgba(0,0,0,0.6)]">
                      <div className="text-xs sm:text-sm">24/7 Fiduciary AI Financial Advisor</div>
                      <div className="text-[10px] text-slate-400 line-clamp-1 sm:line-clamp-none">Context-aware advice on affordability, runway & debt payoff</div>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center bg-emerald-950/20 border-x border-emerald-500/30">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold text-[11px] sm:text-xs">
                        <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Included 24/7</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium text-[11px] sm:text-xs">
                        <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Scripted bot</span>
                      </span>
                    </td>
                    <td className="p-3.5 sm:p-5 text-center text-slate-500">
                      <span className="inline-flex items-center gap-1 text-rose-400 font-medium text-[11px] sm:text-xs">
                        <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>None</span>
                      </span>
                    </td>
                  </tr>

                </tbody>
              </table>
            </div>
            <div className="sm:hidden p-2 text-center text-[10px] font-mono text-slate-400 border-t border-slate-800 bg-slate-950/80">
              👈 Swipe horizontally to compare columns 👉
            </div>
          </div>

          {/* 4 Value Cards */}
          <div className="mt-8 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto">
            <div className="p-4 bg-slate-900/60 rounded-xl sm:rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
              <div className="text-emerald-400 font-bold text-xs sm:text-sm mb-1">⏱️ Save 4+ Hours / Mo</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">Zero manual bookkeeping. Scan receipts and let Gemini categorize everything instantly.</p>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl sm:rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
              <div className="text-teal-400 font-bold text-xs sm:text-sm mb-1">🛡️ Total Peace of Mind</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">Your bank credentials are never stored. No third-party data aggregator connections.</p>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl sm:rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
              <div className="text-indigo-400 font-bold text-xs sm:text-sm mb-1">📈 Compound Wealth</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">Automated 20% savings sweeps ensure emergency runway expands month over month.</p>
            </div>
            <div className="p-4 bg-slate-900/60 rounded-xl sm:rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
              <div className="text-amber-400 font-bold text-xs sm:text-sm mb-1">📱 Works on Any Device</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">Responsive native-feel app on iPhone, iPad, Android, MacBook, and Windows PC.</p>
            </div>
          </div>

        </div>
      </section>

      {/* HOW WE WORK • 4-STEP WEALTH EXECUTION ARCHITECTURE */}
      <section id="how-we-work" className="py-12 sm:py-16 md:py-20 bg-[#070A10] border-b border-slate-800/80 scroll-reveal relative overflow-hidden">
        
        {/* Ambient radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-emerald-500/5 rounded-full blur-[140px] pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12 text-left">
          
          {/* Section Header */}
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 sm:gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-2">
                <Activity className="w-3.5 h-3.5" />
                <span>Engineering Architecture</span>
              </div>
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight font-display">
                HOW WE WORK • <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">4-Step Wealth Execution</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl leading-relaxed">
                How Voultix coordinates biometric security, Gemini AI OCR extraction, autonomous guardrails, and compound runway intelligence into a seamless daily workflow.
              </p>
            </div>

            <button
              type="button"
              onClick={onLaunchApp}
              className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0"
            >
              <span>Explore Full Execution Flow</span>
              <ArrowRight className="w-4 h-4 text-emerald-400" />
            </button>
          </div>

          {/* 4-Step Process Cards (Softvence "choose--card" Layout) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            {/* STEP 1: CONNECT & BIOMETRIC HARDENING */}
            <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#0A0E17] to-slate-950 p-5 sm:p-6 border-2 border-slate-800 hover:border-emerald-500/60 transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-950/40 flex flex-col justify-between overflow-hidden">
              {/* Softvence Ghost Giant Number */}
              <div className="absolute right-4 top-2 text-5xl sm:text-6xl font-mono font-black text-slate-800/30 select-none group-hover:text-emerald-500/20 transition-colors">
                01
              </div>

              <div className="space-y-3 sm:space-y-4 relative z-10">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform">
                  <Lock className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <div className="text-[10px] sm:text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider mb-1">
                    Step 01 • Security First
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-white font-display">
                    Biometric Hardening & Vector Masking
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Lock your financial footprint locally with Face ID / Touch ID. Live balances are masked on-device using AES-256 zero-trust vectors.
                  </p>
                </div>
              </div>

              <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800/80 space-y-1.5 sm:space-y-2 relative z-10">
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
            <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#0A0E17] to-slate-950 p-5 sm:p-6 border-2 border-slate-800 hover:border-teal-500/60 transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-teal-950/40 flex flex-col justify-between overflow-hidden">
              {/* Softvence Ghost Giant Number */}
              <div className="absolute right-4 top-2 text-5xl sm:text-6xl font-mono font-black text-slate-800/30 select-none group-hover:text-teal-500/20 transition-colors">
                02
              </div>

              <div className="space-y-3 sm:space-y-4 relative z-10">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20 group-hover:scale-110 transition-transform">
                  <ScanLine className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <div className="text-[10px] sm:text-[11px] font-mono font-bold text-teal-400 uppercase tracking-wider mb-1">
                    Step 02 • Zero Data Entry
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-white font-display">
                    Gemini OCR & 1-Tap Ingestion
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Snap paper receipts, invoices, or utility bills. Gemini 2.5 Flash extracts totals, taxes, and merchant line items in under 800ms.
                  </p>
                </div>
              </div>

              <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800/80 space-y-1.5 sm:space-y-2 relative z-10">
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
            <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#0A0E17] to-slate-950 p-5 sm:p-6 border-2 border-slate-800 hover:border-indigo-500/60 transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-950/40 flex flex-col justify-between overflow-hidden">
              {/* Softvence Ghost Giant Number */}
              <div className="absolute right-4 top-2 text-5xl sm:text-6xl font-mono font-black text-slate-800/30 select-none group-hover:text-indigo-500/20 transition-colors">
                03
              </div>

              <div className="space-y-3 sm:space-y-4 relative z-10">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 group-hover:scale-110 transition-transform">
                  <PieChart className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <div className="text-[10px] sm:text-[11px] font-mono font-bold text-indigo-400 uppercase tracking-wider mb-1">
                    Step 03 • Real-Time Discipline
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-white font-display">
                    50/30/20 Guardrails & Runway
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Dynamic envelope thresholds flag discretionary lifestyle creep before it happens, calculating your true survival runway in exact months.
                  </p>
                </div>
              </div>

              <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800/80 space-y-1.5 sm:space-y-2 relative z-10">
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
            <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#0A0E17] to-slate-950 p-5 sm:p-6 border-2 border-slate-800 hover:border-purple-500/60 transition-all duration-300 group hover:-translate-y-1 hover:shadow-2xl hover:shadow-purple-950/40 flex flex-col justify-between overflow-hidden">
              {/* Softvence Ghost Giant Number */}
              <div className="absolute right-4 top-2 text-5xl sm:text-6xl font-mono font-black text-slate-800/30 select-none group-hover:text-purple-500/20 transition-colors">
                04
              </div>

              <div className="space-y-3 sm:space-y-4 relative z-10">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <div className="text-[10px] sm:text-[11px] font-mono font-bold text-purple-400 uppercase tracking-wider mb-1">
                    Step 04 • Compounding Velocity
                  </div>
                  <h4 className="text-base sm:text-lg font-bold text-white font-display">
                    Fiduciary AI & Debt Payoff
                  </h4>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Continuous wealth compounding through 24/7 fiduciary AI prompts, automated loan amortization sweeps, and recurring subscription tracking.
                  </p>
                </div>
              </div>

              <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800/80 space-y-1.5 sm:space-y-2 relative z-10">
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
      <section id="features" className="py-12 sm:py-16 md:py-20 bg-[#0B0F17] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16 scroll-reveal">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Engineered for Precision
            </h2>
            <p className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight font-display">
              Six Powerful Engines in One Autonomous Platform
            </p>
            <p className="mt-3 text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
              Every detail is calibrated to eliminate financial anxiety, catch budget leakage early,
              and build long-term personal wealth.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Feature 1: Multimodal OCR Scanner */}
            <div className="p-5 sm:p-6 bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "100ms" }}>
              <div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 mb-4 sm:mb-5 group-hover:scale-110 transition-transform">
                  <Camera className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white mb-2">
                  Multimodal Receipt OCR & Extraction
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Snap or drop grocery receipts, restaurant bills, and fuel invoices. Powered by Gemini,
                  it instantly detects merchants, line items, taxes, and categorizes them automatically.
                </p>
              </div>
              <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                <span>Auto-categorization</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 2: Zero-Trust Biometric Security */}
            <div className="p-5 sm:p-6 bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 hover:border-teal-500/40 hover:shadow-xl hover:shadow-teal-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "180ms" }}>
              <div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20 mb-4 sm:mb-5 group-hover:scale-110 transition-transform">
                  <Lock className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white mb-2">
                  Zero-Trust Biometric & PIN Vault
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Protect sensitive financial balances and cards from prying eyes. Uses client-side face
                  detection embeddings and PIN fail-safe without ever transmitting biometric vectors off your device.
                </p>
              </div>
              <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-teal-400 font-semibold">
                <span>Local vector comparison</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 3: Cross-Platform Web Push */}
            <div className="p-5 sm:p-6 bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "260ms" }}>
              <div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 mb-4 sm:mb-5 group-hover:scale-110 transition-transform">
                  <BellRing className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white mb-2">
                  PC & Mobile Web Push Alerts
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Real W3C WebPush background service worker alerts. Receive native desktop corner banners
                  and mobile shade notifications for 85% budget limits, payday deposits, and bill due dates.
                </p>
              </div>
              <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-indigo-400 font-semibold">
                <span>Service Worker v1.0</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 4: 50/30/20 Smart Rule & Runway */}
            <div className="p-5 sm:p-6 bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 hover:border-amber-500/40 hover:shadow-xl hover:shadow-amber-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "340ms" }}>
              <div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 mb-4 sm:mb-5 group-hover:scale-110 transition-transform">
                  <Percent className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white mb-2">
                  50/30/20 Allocation & Runway Shield
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Mathematically divides income into Needs (50%), Wants (30%), and Future Savings (20%).
                  Computes your exact emergency burn-rate runway in months to ensure rock-solid financial peace.
                </p>
              </div>
              <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-amber-400 font-semibold">
                <span>Dynamic rebalancing</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 5: Multi-Bank & Card Management */}
            <div className="p-5 sm:p-6 bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 hover:border-rose-500/40 hover:shadow-xl hover:shadow-rose-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "420ms" }}>
              <div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20 mb-4 sm:mb-5 group-hover:scale-110 transition-transform">
                  <CreditCard className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white mb-2">
                  Unified Cards & Multi-Bank Accounts
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Track credit limits, billing statement cycles, APR percentages, and interest charges.
                  Monitor checking, emergency savings, and investment demat accounts in one live view.
                </p>
              </div>
              <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-rose-400 font-semibold">
                <span>Billing cycle alerts</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Feature 6: 24/7 AI Fiduciary Advisor */}
            <div className="p-5 sm:p-6 bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between scroll-reveal group" style={{ transitionDelay: "500ms" }}>
              <div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 mb-4 sm:mb-5 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white mb-2">
                  24/7 Fiduciary AI Financial Advisor
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Ask real questions: "Can I afford a new laptop this month?", "How do I cut down dining expenses?",
                  or "What should my emergency fund size be?". Get real mathematically grounded counsel.
                </p>
              </div>
              <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                <span>Personalized guidance</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ZERO-TRUST SECURITY ARCHITECTURE */}
      <section id="security" className="py-12 sm:py-16 md:py-20 bg-[#0B0F17] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16 scroll-reveal">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 mx-auto mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Privacy by Design
            </h2>
            <p className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight font-display">
              Zero-Trust Architecture for Absolute Financial Privacy
            </p>
            <p className="mt-3 text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
              No financial aggregator access. No third-party data selling. Your biometric data never leaves your browser.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-5 sm:p-6 bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 scroll-reveal" style={{ transitionDelay: "100ms" }}>
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20 mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white mb-2">Local Biometric Vectors</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Biometric face embeddings and verification checks execute entirely inside client browser Web Workers. Raw facial matrices are never transmitted over network sockets.
              </p>
            </div>

            <div className="p-5 sm:p-6 bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 scroll-reveal" style={{ transitionDelay: "200ms" }}>
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 mb-4">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white mb-2">Encrypted Vault Synchronization</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Multi-device persistence powered by Google Cloud Firestore with granular user-isolated security rules and offline IndexedDB fallback caches.
              </p>
            </div>

            <div className="p-5 sm:p-6 bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 scroll-reveal sm:col-span-2 lg:col-span-1" style={{ transitionDelay: "300ms" }}>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20 mb-4">
                <BellRing className="w-5 h-5" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white mb-2">Native W3C WebPush</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Receive proactive budget threshold alerts, salary deposit notices, and bill due reminders directly to your PC desktop and mobile shade without keeping tabs open.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING & TIERS */}
      <section id="pricing" className="py-12 sm:py-16 md:py-20 bg-[#080B11] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16 scroll-reveal">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
              Transparent Pricing
            </h2>
            <p className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight font-display">
              Simple, Honest Wealth Management
            </p>
            <p className="mt-3 text-xs sm:text-sm text-slate-400">
              Start completely free. Upgrade anytime for unlimited multimodal OCR scans and continuous AI advisory tokens.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
            {/* Free Tier */}
            <div className="p-5 sm:p-7 md:p-8 bg-slate-900/90 rounded-2xl sm:rounded-3xl border border-slate-800 flex flex-col justify-between scroll-reveal">
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-slate-800 text-slate-300 border border-slate-700">
                  Standard Vault
                </span>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black text-white font-mono">Free</span>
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
                className="mt-6 sm:mt-8 w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-all active:scale-95 cursor-pointer"
              >
                Launch Free Vault
              </button>
            </div>

            {/* Pro Tier */}
            <div className="p-5 sm:p-7 md:p-8 bg-gradient-to-br from-emerald-950/70 via-slate-900 to-teal-950/70 rounded-2xl sm:rounded-3xl border-2 border-emerald-500/60 shadow-2xl relative flex flex-col justify-between scroll-reveal">
              <div className="absolute -top-3.5 right-6 px-3 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-500 text-slate-950 tracking-wider shadow-md">
                Recommended
              </div>

              <div>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Pro Guardian
                </span>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black text-white font-mono">₹499</span>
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
                className="mt-6 sm:mt-8 w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg transition-all active:scale-95 cursor-pointer"
              >
                Upgrade to Pro Guardian
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="py-12 sm:py-16 md:py-20 bg-[#0B0F17] border-b border-slate-800/80 scroll-reveal">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12 scroll-reveal">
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
                  className="bg-slate-900/90 rounded-xl sm:rounded-2xl border border-slate-800 overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="w-full p-3.5 sm:p-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-white hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180 text-emerald-400" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-3.5 sm:px-4 pb-3.5 sm:pb-4 text-xs text-slate-400 leading-relaxed border-t border-slate-800/60 pt-3">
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
      <section className="py-12 sm:py-16 bg-[#080B11] text-center scroll-reveal">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-6 sm:p-10 md:p-12 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/60 rounded-2xl sm:rounded-3xl border border-emerald-500/30 shadow-2xl relative overflow-hidden">
            <div className="relative z-10 space-y-4">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight font-display">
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
      <footer className="bg-[#06080D] border-t border-slate-800/80 py-10 sm:py-12 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-8 sm:mb-10 text-left">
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
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 animate-in fade-in zoom-in-95 duration-200">
          <button
            type="button"
            onClick={scrollToTop}
            className="group flex items-center gap-1.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 shadow-xl backdrop-blur-md transition-all active:scale-95 cursor-pointer text-xs font-bold"
            title="Scroll to top"
          >
            <ArrowUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 group-hover:-translate-y-0.5 transition-transform" />
            <span className="text-[10px] sm:text-[11px] font-mono">{Math.round(scrollProgress)}%</span>
          </button>

          <button
            type="button"
            onClick={onLaunchApp}
            className="flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xl shadow-emerald-950/50 transition-all active:scale-95 cursor-pointer"
          >
            <span>Launch App</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 animate-fadeIn"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Lightbox Header */}
          <div
            className="flex items-center justify-between gap-4 max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${SHOWCASE_SCREENS[lightboxIndex].badgeBg} ${SHOWCASE_SCREENS[lightboxIndex].badgeText} ${SHOWCASE_SCREENS[lightboxIndex].badgeBorder}`}>
                {SHOWCASE_SCREENS[lightboxIndex].tag}
              </span>
              <span className="text-white font-bold text-sm hidden sm:inline truncate max-w-md">
                {SHOWCASE_SCREENS[lightboxIndex].title}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-slate-400">
                {lightboxIndex + 1} / {SHOWCASE_SCREENS.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                title="Close Lightbox (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Center Image with Prev / Next */}
          <div
            className="relative flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex - 1 + SHOWCASE_SCREENS.length) % SHOWCASE_SCREENS.length)
              }
              className="absolute left-1 sm:left-4 z-10 p-2 sm:p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-slate-700 shadow-xl transition-all cursor-pointer backdrop-blur-sm"
              title="Previous screen"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <img
              src={SHOWCASE_SCREENS[lightboxIndex].image}
              alt={SHOWCASE_SCREENS[lightboxIndex].title}
              className="max-h-[55vh] sm:max-h-[72vh] w-auto max-w-full object-contain rounded-xl border border-slate-800 shadow-2xl"
            />

            <button
              type="button"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % SHOWCASE_SCREENS.length)}
              className="absolute right-1 sm:right-4 z-10 p-2 sm:p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-white border border-slate-700 shadow-xl transition-all cursor-pointer backdrop-blur-sm"
              title="Next screen"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          {/* Footer Bar */}
          <div
            className="max-w-6xl w-full mx-auto bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-slate-300 text-left">
              <span className="text-emerald-400 font-bold uppercase mr-2">Prompt:</span>
              <span className="italic">"{SHOWCASE_SCREENS[lightboxIndex].prompt}"</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLightboxIndex(null);
                onLaunchApp();
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer shadow-lg shadow-emerald-950/50"
            >
              <span>Launch /app</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 4K PRODUCTION VIDEO MODAL */}
      {showVideoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 animate-fadeIn"
          onClick={() => setShowVideoModal(false)}
        >
          <div
            className="max-w-5xl w-full bg-slate-950 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-emerald-400" />
                <span className="text-white font-bold text-sm">Voultix Production 4K Video Tour</span>
              </div>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Container */}
            <div className="aspect-video bg-black flex items-center justify-center">
              <video
                ref={videoRef}
                controls
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              >
                <source src="/videos/voultix-app-walkthrough.mp4" type="video/mp4" />
                <source src="/0a978256fd1344fb969168847e452ed5.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
