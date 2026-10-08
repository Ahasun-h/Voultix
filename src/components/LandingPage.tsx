import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ShieldCheck,
  ArrowRight,
  ArrowUp,
  Play,
  Menu,
  X,
  Globe,
  LogIn,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lock,
  ScanLine,
  BellRing,
  Percent,
  CreditCard,
  Sparkles,
  TrendingUp,
  Quote,
  Star,
  Copy,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  Zap,
  SlidersHorizontal,
  Eye,
  Layers,
  WifiOff,
  Bot,
  Smartphone,
  Laptop,
  Calendar,
  DollarSign,
  Maximize2,
  ExternalLink,
  MoveHorizontal,
} from "lucide-react";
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
    badgeText: "text-emerald-600 dark:text-emerald-400",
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
    badgeText: "text-teal-600 dark:text-teal-400",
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
    shortTitle: "Zero-Trust Vault",
    accentBorder: "border-indigo-500",
    accentGlow: "bg-indigo-500/20",
    badgeBg: "bg-indigo-500/10",
    badgeText: "text-indigo-600 dark:text-indigo-400",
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
    shortTitle: "Gemini AI Guide",
    accentBorder: "border-purple-500",
    accentGlow: "bg-purple-500/20",
    badgeBg: "bg-purple-500/10",
    badgeText: "text-purple-600 dark:text-purple-400",
    badgeBorder: "border-purple-500/30",
    title: "Personalized Gemini 2.5 Flash Financial Counsel",
    prompt: "Audit my monthly investment capacity, verify if I can afford a ৳11k travel budget, and advise how to safely draw from savings.",
    image: "/showcase/voultix-ai-guide.png",
    url: "https://voultix.app/app/guide/gemini-ai",
    builds: "Live Gemini Multimodal AI Financial Guide side drawer, featuring real-time conversational intelligence, quick financial scenario simulations (Travel limits, emergency fund withdrawals, gadget sinking funds), and investment portfolio guidance.",
    highlights: ["Gemini 2.5 Flash AI", "Travel Budget Affordability", "Instant Scenarios Simulation", "Fiduciary Guardrails"],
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
    badgeText: "text-amber-600 dark:text-amber-400",
    badgeBorder: "border-amber-500/30",
    title: "Multi-Dimensional Spending & Debt Diagnostics",
    prompt: "Analyze my monthly expenditure ratio, calculate debt-to-income burden, and find hidden cutback opportunities.",
    image: "/showcase/voultix-expense-advisor.png",
    url: "https://voultix.app/app/advisor/expense-audit",
    builds: "Comprehensive AI Expense & Cash-Flow Advisor matrix computing Expense Discipline Score (72/100), Expense Ratio (42.86%), Debt Burden (0%), Free Cash Flow (৳20,000), and projected Annual Cutback Upside (৳2,40,000/yr).",
    highlights: ["Discipline Score 72/100", "Expense Ratio 42.86%", "Free Cash Flow ৳20,000", "Cutback Upside ৳2,40,000/yr"],
  },
];

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}> = ({ children, delay = 0, y = 24, className }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-40px" }}
    transition={{ duration: 0.6, delay, ease: EASE }}
  >
    {children}
  </motion.div>
);

const SectionBadge: React.FC<{ label: string; icon?: React.ReactNode }> = ({ label, icon }) => (
  <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[11px] sm:text-xs font-semibold shadow-xs">
    {icon || <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse" />}
    <span>{label}</span>
  </div>
);

type SlideState = "farLeft" | "left" | "center" | "right" | "farRight" | "hidden";

const getSlideState = (i: number, current: number, total: number): SlideState => {
  const rel = (((i - current) % total) + total) % total;
  if (rel === 0) return "center";
  if (rel === 1) return "right";
  if (rel === total - 1) return "left";
  if (rel === 2) return "farRight";
  if (rel === total - 2) return "farLeft";
  return "hidden";
};

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  onOpenAuth,
  onOpenAdmin,
  onOpenPushManager,
  userProfile,
  currentUser,
  currency = "₹",
  onOpenLanguageModal,
}) => {
  const { currentLanguage } = useLanguage();

  // Responsive device width tracking
  const [windowWidth, setWindowWidth] = useState<number>(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = windowWidth < 640;
  const isTablet = windowWidth >= 640 && windowWidth < 1024;
  const isLaptop = windowWidth >= 1024 && windowWidth < 1440;

  // Responsive 3D coverflow carousel configuration
  const carouselPosMap: Record<
    SlideState,
    { x: number; scale: number; rotate: number; opacity: number; z: number }
  > = useMemo(() => {
    if (isMobile) {
      return {
        center: { x: 0, scale: 1, rotate: 0, opacity: 1, z: 6 },
        left: { x: -65, scale: 0.85, rotate: -8, opacity: 0.4, z: 3 },
        right: { x: 65, scale: 0.85, rotate: 8, opacity: 0.4, z: 3 },
        farLeft: { x: -110, scale: 0.7, rotate: 0, opacity: 0, z: 1 },
        farRight: { x: 110, scale: 0.7, rotate: 0, opacity: 0, z: 1 },
        hidden: { x: 160, scale: 0.5, rotate: 0, opacity: 0, z: 0 },
      };
    }
    if (isTablet) {
      return {
        center: { x: 0, scale: 1, rotate: 0, opacity: 1, z: 6 },
        left: { x: -78, scale: 0.84, rotate: -14, opacity: 0.85, z: 4 },
        right: { x: 78, scale: 0.84, rotate: 14, opacity: 0.85, z: 4 },
        farLeft: { x: -135, scale: 0.66, rotate: -6, opacity: 0.35, z: 2 },
        farRight: { x: 135, scale: 0.66, rotate: 6, opacity: 0.35, z: 2 },
        hidden: { x: 200, scale: 0.5, rotate: 0, opacity: 0, z: 0 },
      };
    }
    return {
      center: { x: 0, scale: 1, rotate: 0, opacity: 1, z: 6 },
      left: { x: -88, scale: 0.84, rotate: -18, opacity: 0.95, z: 4 },
      right: { x: 88, scale: 0.84, rotate: 18, opacity: 0.95, z: 4 },
      farLeft: { x: -148, scale: 0.68, rotate: -8, opacity: 0.7, z: 2 },
      farRight: { x: 148, scale: 0.68, rotate: 8, opacity: 0.7, z: 2 },
      hidden: { x: 230, scale: 0.5, rotate: 0, opacity: 0, z: 0 },
    };
  }, [isMobile, isTablet]);

  // Carousel & Modal states
  const [carouselCurrent, setCarouselCurrent] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showVideoModal, setShowVideoModal] = useState<boolean>(false);
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [pricingCycle, setPricingCycle] = useState<"monthly" | "annual">("annual");

  // Tabbed Showcase Explorer state
  const [activeTabShowcase, setActiveTabShowcase] = useState(0);

  // Interactive 50/30/20 Simulator state
  const [simIncome, setSimIncome] = useState<number>(35000);
  const [simSavingsGoal] = useState<number>(20);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const goToCarousel = useCallback(
    (dir: number) => {
      setCarouselCurrent((prev) => (prev + dir + SHOWCASE_SCREENS.length) % SHOWCASE_SCREENS.length);
    },
    []
  );

  // Auto-rotate carousel
  useEffect(() => {
    if (carouselPaused) return;
    const interval = window.setInterval(() => goToCarousel(1), 3400);
    return () => window.clearInterval(interval);
  }, [carouselPaused, goToCarousel]);

  // Scroll listener for progress & back to top
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (y / totalHeight) * 100)));
      }
      setShowScrollTop(y > 450);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Keyboard shortcut for modals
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

  const copyPrompt = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId(null), 2000);
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const isLoggedIn = !!currentUser && !currentUser.isAnonymous;

  // Simulator calculated values
  const simNeeds = useMemo(() => Math.round(simIncome * 0.5), [simIncome]);
  const simWants = useMemo(() => Math.round(simIncome * 0.3), [simIncome]);
  const simSavings = useMemo(() => Math.round(simIncome * (simSavingsGoal / 100)), [simIncome, simSavingsGoal]);
  const simYearlyAccumulation = useMemo(() => simSavings * 12, [simSavings]);
  const simRunwayMonths = useMemo(() => {
    const monthlyBurn = simNeeds + Math.round(simWants * 0.5);
    return monthlyBurn > 0 ? ((simYearlyAccumulation * 0.5) / monthlyBurn).toFixed(1) : "0";
  }, [simNeeds, simWants, simYearlyAccumulation]);

  const marqueeBadges = [
    { icon: ScanLine, label: "Gemini 2.5 Flash Multimodal OCR" },
    { icon: Lock, label: "Zero-Trust Biometric Security" },
    { icon: Percent, label: "Autonomous 50/30/20 Wealth Engine" },
    { icon: BellRing, label: "W3C Background WebPush Alarms" },
    { icon: WifiOff, label: "100% Offline Local-First Database" },
    { icon: Bot, label: "24/7 Fiduciary AI Financial Advisor" },
    { icon: CreditCard, label: "Multi-Currency Banking Vault" },
    { icon: TrendingUp, label: "Debt Velocity & Loan Amortization" },
  ];

  const coreEngines = [
    {
      id: "ocr",
      colSpan: "md:col-span-2 lg:col-span-2",
      icon: ScanLine,
      badge: "Sub-800ms AI Processing",
      title: "Multimodal Receipt OCR & Instant Tax Parsing",
      desc: "Snap paper receipts, dining bills, and fuel invoices with your camera or drop image files. Powered by Google Gemini 2.5 Flash, it automatically classifies merchant names, totals, itemized items, and assigns dynamic 50/30/20 envelopes in under a second.",
      highlights: ["Automatic line-item itemization", "Sales tax & service tips separation", "Auto-budget category assignment", "Instant 1-tap logging into daily activity"],
      image: "/showcase/voultix-dashboard.png",
      tagColor: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
    },
    {
      id: "biometrics",
      colSpan: "md:col-span-1 lg:col-span-1",
      icon: Lock,
      badge: "Zero-Trust Architecture",
      title: "Hardware Enclave & On-Device Face ID",
      desc: "Confidential balances, bank accounts, and credit limits are hardened on your device. Facial embeddings and PIN vectors are compared strictly client-side without remote storage.",
      highlights: ["WebAuthn Touch ID / Passkeys", "Client-side Face Vector Verification", "Local AES-256 Storage Shield"],
      image: "/showcase/voultix-biometric-vault.png",
      tagColor: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20",
    },
    {
      id: "guardrails",
      colSpan: "md:col-span-1 lg:col-span-1",
      icon: Percent,
      badge: "Automated Allocation",
      title: "50/30/20 Guardrails & Emergency Runway",
      desc: "Intelligently apportions your income into Needs (50%), Wants (30%), and Savings (20%). Computes your survival runway in exact months to safeguard your household from unexpected downturns.",
      highlights: ["Dynamic category envelopes", "Survival runway in exact months", "Proactive lifestyle creep prevention"],
      image: "/showcase/voultix-currency-setup.png",
      tagColor: "bg-teal-500/10 text-teal-700 border-teal-500/20",
    },
    {
      id: "webpush",
      colSpan: "md:col-span-1 lg:col-span-1",
      icon: BellRing,
      badge: "Native OS Background Service",
      title: "W3C Proactive Push Notifications",
      desc: "Standard W3C background Service Worker alarms. Receive instant desktop banners on Windows & macOS and lock-screen shades on iPhone & Android when you approach 85% budget limits or have bill due dates.",
      highlights: ["85% Budget threshold warning", "Payday deposit confirmation", "Emergency deficit alerts"],
      image: "/showcase/voultix-ai-guide.png",
      tagColor: "bg-amber-500/10 text-amber-700 border-amber-500/20",
    },
    {
      id: "offline",
      colSpan: "md:col-span-1 lg:col-span-1",
      icon: WifiOff,
      badge: "Local-First Speed",
      title: "Offline-First Engine & Firestore Sync",
      desc: "Network drops will never interrupt your financial tracking. Full IndexedDB persistence allows offline reads, edits, and receipt queues, syncing effortlessly when connectivity resumes.",
      highlights: ["Zero network lag", "Offline transaction queue", "Conflict-free cloud reconciliation"],
      image: "/showcase/voultix-expense-advisor.png",
      tagColor: "bg-cyan-500/10 text-cyan-700 border-cyan-500/20",
    },
  ];

  const comparisonRows = [
    {
      capability: "Multimodal Receipt Scanner",
      details: "Itemized line-item parsing & automated categorization in <800ms",
      voultix: "Sub-800ms Gemini AI",
      banks: "None / Not supported",
      sheets: "Manual typing (5-10 min/receipt)",
    },
    {
      capability: "Zero-Trust Privacy & Security",
      details: "Client-side biometric vectors, PIN protection, zero data sold",
      voultix: "100% On-Device Enclave",
      banks: "Data monetized with advertisers",
      sheets: "Unencrypted cloud files",
    },
    {
      capability: "Autonomous 50/30/20 Wealth Guardrails",
      details: "Dynamic envelope tracking for Needs, Wants & Savings Runway",
      voultix: "Real-Time Autonomous",
      banks: "Generic monthly total chart",
      sheets: "Complex manual Excel formulas",
    },
    {
      capability: "Proactive Desktop & Mobile Alarms",
      details: "OS notifications triggered at 85% envelope threshold",
      voultix: "Native W3C WebPush",
      banks: "Promotional credit card emails",
      sheets: "Zero notifications",
    },
    {
      capability: "100% Local-First Offline Operation",
      details: "Immediate response with background cloud sync",
      voultix: "IndexedDB Local Engine",
      banks: "Crashes without active internet",
      sheets: "Frequent sync conflict errors",
    },
    {
      capability: "24/7 Fiduciary AI Financial Advisor",
      details: "Mathematically grounded counsel on affordability & runway",
      voultix: "Context-Aware Gemini AI",
      banks: "Basic canned chatbots",
      sheets: "None",
    },
  ];

  const faqs = [
    {
      q: "How does the multimodal receipt scanner work?",
      a: "Snap a photo with your device camera or upload an image/PDF. Our pipeline analyzes the document using Google Gemini multimodal AI to extract merchant names, line items, taxes, tips, and dates, automatically assigning budget categories in under 800 milliseconds.",
    },
    {
      q: "Is my financial and biometric data secure?",
      a: "Absolutely. Voultix follows a strict Zero-Trust philosophy. Face authentication vectors and PIN validation are computed strictly on your device using WebAssembly browser embeddings. Your biometric tokens and banking credentials are never transmitted to our remote servers.",
    },
    {
      q: "How do the PC and Mobile push notifications work?",
      a: "Voultix uses standard W3C WebPush API with an integrated background service worker. When you approach 85% of your discretionary spending or log an expense, you receive a native system alert on your Windows PC, Mac, Android, or iOS device.",
    },
    {
      q: "Can I use Voultix completely offline without internet?",
      a: "Yes! Voultix is engineered as a local-first application. All your transactions, budget configurations, and financial records are persisted locally inside your browser's encrypted IndexedDB storage. You can freely view, filter, and log records offline, and they automatically synchronize with cloud Firestore once connection returns.",
    },
    {
      q: "Which currencies and languages are supported?",
      a: "Voultix supports all major global currencies including INR (₹), USD ($), EUR (€), GBP (£), BDT (৳), AED (د.إ), JPY (¥), CAD, AUD, and custom symbols. The interface also supports 8 global languages (English, Bengali, Hindi, Spanish, French, German, Arabic, Chinese).",
    },
  ];

  const navLinks = [
    { label: "Showcase", href: "#showcase-explorer" },
    { label: "Budget Simulator", href: "#budget-simulator" },
    { label: "Core Engines", href: "#core-engines" },
    { label: "Comparison", href: "#comparison" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans relative selection:bg-emerald-500/20 selection:text-emerald-900 overflow-x-hidden">
      {/* Scroll progress bar */}
      <div
        className="fixed top-0 left-0 h-[3px] bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 z-50 transition-all duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
        <div className="absolute top-[-10%] left-[10%] sm:left-[20%] w-[320px] sm:w-[600px] h-[320px] sm:h-[600px] rounded-full bg-emerald-300/15 blur-[90px] sm:blur-[120px]" />
        <div className="absolute top-[25%] right-[-10%] w-[320px] sm:w-[600px] h-[320px] sm:h-[600px] rounded-full bg-teal-300/15 blur-[100px] sm:blur-[140px]" />
        <div className="absolute bottom-[20%] left-[-10%] w-[280px] sm:w-[500px] h-[280px] sm:h-[500px] rounded-full bg-emerald-200/20 blur-[90px] sm:blur-[130px]" />
      </div>

      {/* ================= HEADER / NAVBAR ================= */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2 sm:gap-3 shrink-0 group" aria-label="Voultix home">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/25 group-hover:scale-105 transition-transform duration-200">
              <ShieldCheck className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            </div>
            <div>
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Voultix<span className="text-emerald-600 font-black">.ai</span>
              </span>
              <span className="hidden xs:block text-[9px] sm:text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none">
                Zero-Trust Vault
              </span>
            </div>
          </a>

          {/* Desktop Navigation (Laptop & Desktop: >= 1024px) */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-xs xl:text-sm font-semibold text-slate-600">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="hover:text-emerald-600 transition-colors py-1 relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-emerald-600 hover:after:w-full after:transition-all"
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Language button: visible on Tablet, Laptop & Desktop */}
            {onOpenLanguageModal && (
              <button
                type="button"
                id="landing-language-btn"
                onClick={onOpenLanguageModal}
                title="Select Interface Language"
                className="hidden sm:flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100/80 text-xs font-semibold text-slate-700 transition-all cursor-pointer shadow-xs active:scale-95"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                <span>{currentLanguage.flag}</span>
                <span className="hidden md:inline font-mono">{currentLanguage.code.toUpperCase()}</span>
              </button>
            )}

            {/* Auth / Avatar */}
            {isLoggedIn ? (
              <button
                type="button"
                onClick={onLaunchApp}
                className="hidden md:flex items-center gap-2 px-3 py-1.5 sm:py-2 rounded-xl border border-slate-200 bg-white hover:border-emerald-500/40 transition-all cursor-pointer shadow-xs"
              >
                <img
                  src={userProfile.avatarUrl}
                  alt={userProfile.name}
                  className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover ring-1 ring-emerald-500"
                />
                <span className="text-xs font-bold text-slate-800 max-w-[90px] truncate">{userProfile.name}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden md:flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-emerald-700 hover:bg-emerald-50/60 transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-slate-500" />
                <span>Sign In</span>
              </button>
            )}

            {/* Launch App Main Button */}
            <button
              type="button"
              id="landing-header-launch-app-btn"
              onClick={onLaunchApp}
              className="group relative inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/25 transition-all duration-200 active:scale-95 cursor-pointer"
            >
              <span>Launch</span>
              <span className="hidden sm:inline">/app</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-1" />
            </button>

            {/* Mobile / Tablet Hamburger Toggle (< 1024px) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4.5 h-4.5 sm:w-5 sm:h-5" /> : <Menu className="w-4.5 h-4.5 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="lg:hidden overflow-hidden border-t border-slate-200 bg-white/95 backdrop-blur-xl px-4 sm:px-6 py-4 sm:py-5 space-y-2 shadow-lg"
            >
              {navLinks.map((l, i) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3.5 py-2.5 sm:py-3 rounded-xl hover:bg-emerald-50/70 font-semibold text-slate-800 transition-colors text-sm"
                >
                  <span>{l.label}</span>
                  <span className="text-xs text-slate-400 font-mono">0{i + 1}</span>
                </a>
              ))}
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLaunchApp();
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm shadow-md"
                >
                  Launch Live Platform
                </button>
                {!isLoggedIn ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth();
                    }}
                    className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50"
                  >
                    Sign In / Create Account
                  </button>
                ) : (
                  <div className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-xl text-xs font-semibold text-slate-700">
                    <span>Active Session:</span>
                    <span className="font-bold text-slate-900 truncate max-w-[150px]">{userProfile.name}</span>
                  </div>
                )}
                {onOpenLanguageModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenLanguageModal();
                    }}
                    className="w-full py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-50"
                  >
                    <Globe className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Language: {currentLanguage.flag} {currentLanguage.name}</span>
                  </button>
                )}
                <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                  <button type="button" onClick={() => { setMobileMenuOpen(false); onOpenAdmin(); }} className="hover:text-slate-900 cursor-pointer">
                    Admin Console
                  </button>
                  <button type="button" onClick={() => { setMobileMenuOpen(false); onOpenPushManager(); }} className="hover:text-slate-900 cursor-pointer">
                    Push Notifications
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative z-10">
        {/* ================= HERO SECTION ================= */}
        <section className="relative pt-10 sm:pt-16 md:pt-20 pb-12 sm:pb-16 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            {/* Top feature badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-800 text-[11px] sm:text-xs md:text-sm font-bold shadow-xs hover:bg-emerald-500/15 transition-colors cursor-default max-w-full"
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
              <span className="truncate">Google Gemini 2.5 Flash OCR • Zero-Trust Biometrics</span>
            </motion.div>

            {/* Main Headline with fluid clamp for Mobile, Tab, Laptop & Desktop */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              className="mt-5 sm:mt-6 text-[clamp(1.9rem,6.5vw,4.5rem)] font-extrabold tracking-tight text-slate-900 leading-[1.12] max-w-5xl mx-auto px-1"
            >
              Autonomous Wealth Intelligence for the{" "}
              <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 bg-clip-text text-transparent">
                Modern Era
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
              className="mt-4 sm:mt-6 text-sm sm:text-base md:text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed px-2"
            >
              Take control of your money with instant receipt OCR scanning, client-side Face ID privacy,
              mathematical 50/30/20 budget guardrails, and real-time push alarms.
            </motion.p>

            {/* Primary Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-3.5 max-w-md sm:max-w-none mx-auto"
            >
              <button
                type="button"
                onClick={onLaunchApp}
                className="group inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-600/30 transition-all duration-200 active:scale-95 cursor-pointer"
              >
                <span>Launch Live /app Platform</span>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => setShowVideoModal(true)}
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-sm sm:text-base shadow-xs transition-all duration-200 active:scale-95 cursor-pointer"
              >
                <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-emerald-700 ml-0.5" />
                </div>
                <span>Watch 4K Video Tour</span>
              </button>
            </motion.div>

            {/* Social Trust Metrics */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
              className="mt-6 sm:mt-8 inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-[11px] sm:text-xs font-semibold text-slate-500 bg-white/70 backdrop-blur-md px-4 sm:px-5 py-2 sm:py-2.5 rounded-full border border-slate-200 shadow-xs max-w-full"
            >
              <div className="flex -space-x-1.5 sm:-space-x-2">
                {["#10b981", "#059669", "#047857", "#0d9488"].map((c, i) => (
                  <div
                    key={i}
                    className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 border-white flex items-center justify-center text-[8px] sm:text-[9px] font-bold text-white shadow-xs"
                    style={{ backgroundColor: c }}
                  >
                    ✓
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-0.5 sm:gap-1 text-emerald-600">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-emerald-500 text-emerald-500" />
                ))}
              </div>
              <span className="truncate">4.9/5 from 12,000+ conscious savers</span>
            </motion.div>
          </div>

          {/* 3D Coverflow Carousel Showcase: Fully responsive across Mobile, Tab, Laptop, Desktop */}
          <div className="relative max-w-6xl mx-auto px-3 sm:px-4 mt-10 sm:mt-14 lg:mt-16">
            <div
              className="relative w-full"
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
              onMouseDown={(e) => { dragStartX.current = e.clientX; }}
              onMouseUp={(e) => {
                if (dragStartX.current !== null) {
                  const dist = dragStartX.current - e.clientX;
                  dragStartX.current = null;
                  if (Math.abs(dist) > 40) goToCarousel(dist > 0 ? 1 : -1);
                }
              }}
              onTouchStart={(e) => { dragStartX.current = e.changedTouches[0].clientX; }}
              onTouchEnd={(e) => {
                if (dragStartX.current !== null) {
                  const dist = dragStartX.current - e.changedTouches[0].clientX;
                  dragStartX.current = null;
                  if (Math.abs(dist) > 40) goToCarousel(dist > 0 ? 1 : -1);
                }
              }}
            >
              <div className="relative h-[240px] xs:h-[280px] sm:h-[360px] md:h-[420px] lg:h-[480px]">
                {SHOWCASE_SCREENS.map((slide, i) => {
                  const state = getSlideState(i, carouselCurrent, SHOWCASE_SCREENS.length);
                  const st = carouselPosMap[state];
                  const isCenter = state === "center";

                  return (
                    <div
                      key={slide.id}
                      className="absolute left-1/2 top-1/2 w-[min(90vw,780px)] transition-all duration-700 ease-out cursor-pointer"
                      style={{
                        transform: `translate(calc(-50% + ${st.x}%), -50%) perspective(1200px) scale(${st.scale}) rotateY(${st.rotate}deg)`,
                        opacity: st.opacity,
                        zIndex: st.z,
                        pointerEvents: isCenter || isMobile ? "auto" : "auto",
                      }}
                      onClick={() => {
                        if (isCenter) setLightboxIndex(i);
                        else setCarouselCurrent(i);
                      }}
                    >
                      <div className="group rounded-xl sm:rounded-2xl md:rounded-3xl overflow-hidden border border-slate-200/90 bg-white shadow-xl sm:shadow-2xl shadow-slate-900/15 hover:shadow-emerald-500/10 transition-shadow">
                        {/* macOS Header Bar */}
                        <div className="flex items-center justify-between px-3 sm:px-5 h-8 sm:h-10 md:h-11 bg-slate-900 text-white">
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-500/90" />
                            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-500/90" />
                            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500/90" />
                            <span className="ml-2 sm:ml-3 text-[10px] sm:text-[11px] font-mono text-slate-400 truncate max-w-[140px] xs:max-w-[200px] sm:max-w-none">
                              voultix.app • {slide.shortTitle}
                            </span>
                          </div>
                          <span className="hidden sm:inline-flex text-[9px] sm:text-[10px] uppercase font-bold tracking-widest text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded">
                            {slide.tag}
                          </span>
                        </div>

                        {/* Image Preview */}
                        <div className="relative aspect-[16/10] overflow-hidden bg-slate-950">
                          <img
                            src={slide.image}
                            alt={slide.title}
                            loading="lazy"
                            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                          <div className="absolute bottom-2 sm:bottom-3 left-3 sm:left-4 right-3 sm:right-4 flex items-center justify-between text-white">
                            <span className="text-[11px] sm:text-xs md:text-sm font-bold drop-shadow-md truncate max-w-[75%]">
                              {slide.title}
                            </span>
                            <span className="shrink-0 inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold bg-white/20 backdrop-blur-md px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full">
                              <Maximize2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                              <span className="hidden xs:inline">Zoom</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Prev / Next Carousel Controls */}
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => goToCarousel(-1)}
                className="absolute left-0 sm:left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-slate-800 border border-slate-200 shadow-md sm:shadow-lg flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => goToCarousel(1)}
                className="absolute right-0 sm:right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/90 hover:bg-white text-slate-800 border border-slate-200 shadow-md sm:shadow-lg flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Carousel Pagination Dots */}
              <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-4 sm:mt-6">
                {SHOWCASE_SCREENS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Jump to ${s.shortTitle}`}
                    onClick={() => setCarouselCurrent(i)}
                    className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      i === carouselCurrent ? "w-6 sm:w-8 bg-emerald-600" : "w-1.5 sm:w-2 bg-slate-300 hover:bg-slate-400"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= BRAND MARQUEE RIBBON ================= */}
        <section className="py-6 sm:py-8 bg-white border-y border-slate-200/80 overflow-hidden">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 w-16 sm:w-24 z-10 bg-gradient-to-r from-white to-transparent pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-16 sm:w-24 z-10 bg-gradient-to-l from-white to-transparent pointer-events-none" />
            <div className="vx-marquee-pause overflow-hidden">
              <div className="vx-marquee-x flex w-max gap-3 sm:gap-4 pr-3 sm:pr-4">
                {[...marqueeBadges, ...marqueeBadges, ...marqueeBadges].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 sm:gap-2.5 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 text-slate-800 transition-colors shadow-xs shrink-0"
                  >
                    <item.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
                    <span className="text-xs font-bold whitespace-nowrap">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= INTERACTIVE TABBED SHOWCASE EXPLORER ================= */}
        <section id="showcase-explorer" className="py-16 sm:py-20 md:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <Reveal>
                <SectionBadge label="Interactive Feature Showcase" icon={<Eye className="w-3.5 h-3.5 text-emerald-600" />} />
                <h2 className="mt-3 sm:mt-4 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                  Five Core Hubs, Zero Compromise
                </h2>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Switch between each autonomous engine to inspect live prompts, itemized outputs,
                  and fiduciary guardrails.
                </p>
              </Reveal>
            </div>

            {/* Responsive Horizontal Scroll Tab Bar for Mobile & Tablet, Centered on Desktop */}
            <div className="mt-8 sm:mt-10 max-w-4xl mx-auto overflow-x-auto no-scrollbar pb-1">
              <div className="flex items-center sm:justify-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200 min-w-max sm:min-w-0 mx-auto">
                {SHOWCASE_SCREENS.map((screen, idx) => {
                  const isActive = activeTabShowcase === idx;
                  return (
                    <button
                      key={screen.id}
                      type="button"
                      onClick={() => setActiveTabShowcase(idx)}
                      className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer shrink-0 ${
                        isActive
                          ? "bg-white text-emerald-700 shadow-sm border border-slate-200/80"
                          : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                      }`}
                    >
                      <span className="font-mono text-[11px] sm:text-xs opacity-60">0{idx + 1}</span>
                      <span>{screen.shortTitle}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Tab Content Grid: Responsive 1-col on mobile/tab, 2-col on laptop/desktop */}
            <div className="mt-8 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-w-6xl mx-auto">
              {/* Left Column: Screen Intelligence */}
              <div className="lg:col-span-5 space-y-5 sm:space-y-6">
                <Reveal key={`text-${activeTabShowcase}`}>
                  <div>
                    <span className="inline-block px-3 py-1 rounded-md text-[11px] sm:text-xs font-mono font-bold tracking-wider uppercase text-emerald-700 bg-emerald-50 border border-emerald-200">
                      {SHOWCASE_SCREENS[activeTabShowcase].tag}
                    </span>
                    <h3 className="mt-3 text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                      {SHOWCASE_SCREENS[activeTabShowcase].title}
                    </h3>
                    <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {SHOWCASE_SCREENS[activeTabShowcase].builds}
                    </p>
                  </div>

                  {/* Highlights List */}
                  <div className="pt-1 flex flex-wrap gap-1.5 sm:gap-2">
                    {SHOWCASE_SCREENS[activeTabShowcase].highlights.map((h) => (
                      <span
                        key={h}
                        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{h}</span>
                      </span>
                    ))}
                  </div>

                  {/* Gemini Prompt Box */}
                  <div className="p-3.5 sm:p-4 rounded-xl bg-slate-900 text-white space-y-2 border border-slate-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-400">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>Gemini Fiduciary Prompt</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyPrompt(SHOWCASE_SCREENS[activeTabShowcase].id, SHOWCASE_SCREENS[activeTabShowcase].prompt)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
                      >
                        {copiedPromptId === SHOWCASE_SCREENS[activeTabShowcase].id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400 font-bold">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-slate-300 italic font-mono leading-relaxed">
                      "{SHOWCASE_SCREENS[activeTabShowcase].prompt}"
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(activeTabShowcase)}
                      className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all shadow-xs cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Inspect Fullscreen</span>
                    </button>
                    <button
                      type="button"
                      onClick={onLaunchApp}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                    >
                      <span>Try in /app</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Reveal>
              </div>

              {/* Right Column: Screen Interactive Preview */}
              <div className="lg:col-span-7">
                <Reveal key={`img-${activeTabShowcase}`} delay={0.1}>
                  <div
                    onClick={() => setLightboxIndex(activeTabShowcase)}
                    className="group relative rounded-xl sm:rounded-2xl md:rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-xl sm:shadow-2xl shadow-slate-200/60 cursor-pointer hover:border-emerald-500/50 transition-all duration-300"
                  >
                    <div className="flex items-center justify-between px-3 sm:px-4 h-9 sm:h-10 bg-slate-900 text-slate-400 text-xs font-mono">
                      <span>preview.voultix.app</span>
                      <span className="flex items-center gap-1.5 text-emerald-400 text-[10px] sm:text-[11px] font-bold">
                        <Maximize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        <span>Click to Enlarge</span>
                      </span>
                    </div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-950">
                      <img
                        src={SHOWCASE_SCREENS[activeTabShowcase].image}
                        alt={SHOWCASE_SCREENS[activeTabShowcase].title}
                        loading="lazy"
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-emerald-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white text-slate-900 text-xs font-bold shadow-lg flex items-center gap-2">
                          <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
                          <span>Click for 4K Lightbox View</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ================= INTERACTIVE 50/30/20 BUDGET SIMULATOR ================= */}
        <section id="budget-simulator" className="py-16 sm:py-20 md:py-28 bg-slate-100/70 border-y border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <Reveal>
                <SectionBadge label="Live Financial Simulator" icon={<SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />} />
                <h2 className="mt-3 sm:mt-4 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                  Simulate Your 50/30/20 Wealth Runway
                </h2>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Adjust your monthly income to witness autonomous wealth math in real-time.
                  See your Needs, Wants, and emergency cash runway projection update instantly.
                </p>
              </Reveal>
            </div>

            <div className="mt-8 sm:mt-12 max-w-4xl mx-auto rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-slate-200/50 p-5 sm:p-8 md:p-10">
              {/* Income Slider Control */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
                      Your Monthly Inflow / Salary
                    </label>
                    <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">
                      {currency}
                      {simIncome.toLocaleString()}
                      <span className="text-xs sm:text-sm font-semibold text-slate-500"> / month</span>
                    </div>
                  </div>
                  {/* Preset quick buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {[20000, 35000, 50000, 80000, 150000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setSimIncome(preset)}
                        className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          simIncome === preset
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {currency}
                        {(preset / 1000).toFixed(0)}k
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  type="range"
                  min={10000}
                  max={250000}
                  step={2500}
                  value={simIncome}
                  onChange={(e) => setSimIncome(Number(e.target.value))}
                  className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>

              {/* 50/30/20 Visual Bar */}
              <div className="mt-6 sm:mt-8 space-y-2">
                <div className="h-3.5 sm:h-4 rounded-full bg-slate-200 overflow-hidden flex shadow-inner">
                  <div style={{ width: "50%" }} className="bg-emerald-600 transition-all duration-300" title="Needs (50%)" />
                  <div style={{ width: "30%" }} className="bg-teal-500 transition-all duration-300" title="Wants (30%)" />
                  <div style={{ width: "20%" }} className="bg-indigo-600 transition-all duration-300" title="Savings (20%)" />
                </div>
                <div className="flex flex-wrap items-center justify-between text-[11px] sm:text-xs font-bold text-slate-500 pt-1 gap-2">
                  <span className="flex items-center gap-1.5 text-emerald-700">
                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-600" /> Needs (50%)
                  </span>
                  <span className="flex items-center gap-1.5 text-teal-700">
                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-teal-500" /> Wants (30%)
                  </span>
                  <span className="flex items-center gap-1.5 text-indigo-700">
                    <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-indigo-600" /> Future Wealth (20%)
                  </span>
                </div>
              </div>

              {/* Calculated Breakdown Cards: 1 col on mobile, 3 cols on tablet & laptop/desktop */}
              <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
                  <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Essential Needs (50%)
                  </div>
                  <div className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-black text-emerald-900">
                    {currency}
                    {simNeeds.toLocaleString()}
                  </div>
                  <p className="mt-1 text-xs text-emerald-700/80 leading-relaxed">
                    Rent, groceries, health insurance, minimum loan repayments.
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-teal-50/70 border border-teal-200/80">
                  <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-teal-800">
                    Lifestyle Wants (30%)
                  </div>
                  <div className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-black text-teal-900">
                    {currency}
                    {simWants.toLocaleString()}
                  </div>
                  <p className="mt-1 text-xs text-teal-700/80 leading-relaxed">
                    Dining out, streaming subscriptions, leisure travel, shopping.
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200/80">
                  <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-indigo-800">
                    Future Savings (20%)
                  </div>
                  <div className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-black text-indigo-900">
                    {currency}
                    {simSavings.toLocaleString()}
                  </div>
                  <p className="mt-1 text-xs text-indigo-700/80 leading-relaxed">
                    Compound emergency fund, mutual funds, gold, and debt paydown.
                  </p>
                </div>
              </div>

              {/* Bottom Projection Banner */}
              <div className="mt-6 p-4 sm:p-6 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] sm:text-xs uppercase font-mono tracking-wider text-emerald-400">
                    1-Year Compound Projection
                  </div>
                  <div className="text-base sm:text-lg md:text-xl font-bold mt-1">
                    Accumulate{" "}
                    <span className="text-emerald-400 font-extrabold">
                      {currency}
                      {simYearlyAccumulation.toLocaleString()}
                    </span>{" "}
                    with ~{simRunwayMonths} months emergency runway
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onLaunchApp}
                  className="w-full sm:w-auto shrink-0 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer text-center"
                >
                  Configure This Budget in /app
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================= CORE ENGINES BENTO GRID ================= */}
        <section id="core-engines" className="py-16 sm:py-20 md:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <Reveal>
                <SectionBadge label="Platform Architecture" icon={<Layers className="w-3.5 h-3.5 text-emerald-600" />} />
                <h2 className="mt-3 sm:mt-4 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                  Six Autonomous Engines in One Unified Suite
                </h2>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Every subsystem is engineered to remove financial friction, prevent overspending
                  creep, and deliver peace of mind.
                </p>
              </Reveal>
            </div>

            {/* Bento Grid: 1 col on mobile, 2 cols on tablet, 3 cols on laptop/desktop */}
            <div className="mt-10 sm:mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {coreEngines.map((engine, idx) => (
                <Reveal key={engine.id} delay={0.05 * idx} className={engine.colSpan}>
                  <div className="group h-full p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl bg-slate-50/70 hover:bg-white border border-slate-200/90 hover:border-emerald-300 shadow-xs hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4 sm:mb-5">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
                          <engine.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                        <span className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold border ${engine.tagColor}`}>
                          {engine.badge}
                        </span>
                      </div>

                      <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
                        {engine.title}
                      </h3>

                      <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {engine.desc}
                      </p>

                      <div className="mt-4 sm:mt-5 space-y-2">
                        {engine.highlights.map((item) => (
                          <div key={item} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 sm:mt-8 pt-4 sm:pt-5 border-t border-slate-200/80 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={onLaunchApp}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Explore Engine</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[11px] sm:text-xs font-mono text-slate-400">ENGINE #{idx + 1}</span>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= COMPARISON MATRIX ================= */}
        <section id="comparison" className="py-16 sm:py-20 md:py-28 bg-slate-100/70 border-y border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <Reveal>
                <SectionBadge label="Direct Comparison" icon={<TrendingUp className="w-3.5 h-3.5 text-emerald-600" />} />
                <h2 className="mt-3 sm:mt-4 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                  Why Voultix AI Outperforms Traditional Alternatives
                </h2>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Traditional banking apps sell your financial habits to advertisers. Manual Excel spreadsheets
                  require hours of typing. Voultix provides automated speed and zero-trust privacy.
                </p>
              </Reveal>
            </div>

            {/* Comparison Table with Mobile Scroll Hint */}
            <Reveal className="mt-10 sm:mt-14 max-w-5xl mx-auto">
              <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-slate-200/40 overflow-hidden">
                <div className="overflow-x-auto no-scrollbar">
                  <table className="w-full min-w-[620px] text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500">
                        <th className="px-4 sm:px-6 py-4 sm:py-5 w-2/5">Capability & Privacy</th>
                        <th className="px-4 sm:px-6 py-4 sm:py-5 w-1/4 bg-emerald-600 text-white text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-white shrink-0" />
                            <span>Voultix AI</span>
                          </div>
                        </th>
                        <th className="px-4 sm:px-6 py-4 sm:py-5 w-1/5 text-center">Legacy Banking</th>
                        <th className="px-4 sm:px-6 py-4 sm:py-5 w-1/5 text-center">Excel / Spreadsheets</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {comparisonRows.map((row) => (
                        <tr key={row.capability} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-4 sm:px-6 py-3.5 sm:py-4.5">
                            <div className="font-bold text-slate-900">{row.capability}</div>
                            <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5">{row.details}</div>
                          </td>
                          <td className="px-4 sm:px-6 py-3.5 sm:py-4.5 text-center bg-emerald-50/50 font-bold text-[11px] sm:text-xs text-emerald-800 border-x border-emerald-100">
                            <span className="inline-flex items-center gap-1 sm:gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
                              <span>{row.voultix}</span>
                            </span>
                          </td>
                          <td className="px-4 sm:px-6 py-3.5 sm:py-4.5 text-center text-[11px] sm:text-xs text-rose-600 font-semibold">
                            {row.banks}
                          </td>
                          <td className="px-4 sm:px-6 py-3.5 sm:py-4.5 text-center text-[11px] sm:text-xs text-amber-700 font-semibold">
                            {row.sheets}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile scroll hint */}
                <div className="md:hidden px-4 py-2.5 text-center text-xs text-slate-500 bg-slate-50 border-t border-slate-200 flex items-center justify-center gap-1.5">
                  <MoveHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Scroll horizontally to compare all features</span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= PRICING PLANS ================= */}
        <section id="pricing" className="py-16 sm:py-20 md:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <Reveal>
                <SectionBadge label="Transparent Pricing" icon={<Percent className="w-3.5 h-3.5 text-emerald-600" />} />
                <h2 className="mt-3 sm:mt-4 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                  Transparent Plans for Sustainable Wealth
                </h2>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  Start completely free forever. Upgrade anytime for unlimited Gemini multimodal receipt
                  scans and prioritized AI advisory tokens.
                </p>

                {/* Billing Cycle Switcher */}
                <div className="mt-6 sm:mt-8 inline-flex items-center gap-2 sm:gap-3 p-1 rounded-full bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setPricingCycle("monthly")}
                    className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      pricingCycle === "monthly" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setPricingCycle("annual")}
                    className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      pricingCycle === "annual" ? "bg-emerald-600 text-white shadow-xs" : "text-slate-500"
                    }`}
                  >
                    <span>Annual Billing</span>
                    <span className="text-[9px] sm:text-[10px] uppercase font-black bg-white/20 px-1.5 py-0.5 rounded-full">
                      Save 20%
                    </span>
                  </button>
                </div>
              </Reveal>
            </div>

            <div className="mt-10 sm:mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
              {/* Standard Vault (Free) */}
              <Reveal delay={0.05}>
                <div className="h-full p-6 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-lg shadow-slate-200/50 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900">Standard Vault</h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600">
                      Essential daily budgeting, 50/30/20 envelopes, and baseline OCR receipt extraction.
                    </p>
                    <div className="mt-5 sm:mt-6 flex items-baseline gap-2">
                      <span className="text-4xl sm:text-5xl font-black text-slate-900">Free</span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-500">/ forever</span>
                    </div>

                    <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-100 space-y-3 sm:space-y-3.5">
                      <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
                        Included Features
                      </div>
                      {[
                        "Up to 10 Gemini multimodal receipt scans per month",
                        "Complete 50/30/20 budget envelope planner",
                        "Zero-trust biometric face & PIN lock",
                        "W3C Web push notifications for budget limits",
                        "100% offline local-first database",
                      ].map((feature) => (
                        <div key={feature} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 sm:mt-8 pt-5 sm:pt-6">
                    <button
                      type="button"
                      onClick={onLaunchApp}
                      className="w-full py-3 sm:py-3.5 rounded-xl sm:rounded-2xl border-2 border-slate-200 hover:border-slate-800 text-slate-900 font-bold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer"
                    >
                      Launch Free Vault Now
                    </button>
                  </div>
                </div>
              </Reveal>

              {/* Pro Guardian */}
              <Reveal delay={0.1}>
                <div className="relative h-full p-6 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl bg-slate-900 text-white shadow-2xl shadow-slate-900/30 flex flex-col justify-between border border-slate-800">
                  <div className="absolute -top-3.5 right-6 sm:right-8 px-3.5 sm:px-4 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-emerald-950 bg-emerald-400 shadow-md">
                    Recommended
                  </div>

                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">Pro Guardian</h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-300">
                      Unlimited multimodal AI tokens, 100% ad-free, and cross-platform iOS, Android, and Web sync.
                    </p>
                    <div className="mt-5 sm:mt-6 flex items-baseline gap-2">
                      <span className="text-4xl sm:text-5xl font-black text-emerald-400">
                        {pricingCycle === "annual" ? "$4.16" : "$5"}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-400">
                        / month {pricingCycle === "annual" ? "($50/yr billed annually)" : "billed monthly"}
                      </span>
                    </div>

                    <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-800 space-y-3 sm:space-y-3.5">
                      <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-400">
                        Everything in Free, plus:
                      </div>
                      {[
                        "Unlimited Gemini 2.5 Flash receipt OCR scans",
                        "100% Ad-Free uninterrupted dashboard workflow",
                        "24/7 Context-aware conversational AI financial counsel (2,048 tokens)",
                        "Cross-platform synchronization (Web, iOS, Android)",
                        "Automated loan amortization, debt sweep rules & spending rebalancer",
                      ].map((feature) => (
                        <div key={feature} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 sm:mt-8 pt-5 sm:pt-6">
                    <button
                      type="button"
                      onClick={onLaunchApp}
                      className="w-full py-3 sm:py-3.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-emerald-500/20 transition-all active:scale-95 cursor-pointer"
                    >
                      Start 14-Day Free Trial
                    </button>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ================= FAQ SECTION ================= */}
        <section id="faq" className="py-16 sm:py-20 md:py-28 bg-slate-50 border-t border-slate-200/80">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <Reveal>
                <SectionBadge label="Frequently Asked Questions" icon={<Quote className="w-3.5 h-3.5 text-emerald-600" />} />
                <h2 className="mt-3 sm:mt-4 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                  Everything You Need to Know
                </h2>
              </Reveal>
            </div>

            <div className="mt-10 sm:mt-12 space-y-3.5 sm:space-y-4">
              {faqs.map((faq, index) => {
                const isOpen = activeFaq === index;
                return (
                  <Reveal key={index} delay={0.04 * index}>
                    <div
                      className={`rounded-xl sm:rounded-2xl border transition-all duration-200 overflow-hidden ${
                        isOpen ? "bg-white border-emerald-300 shadow-md" : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveFaq(isOpen ? null : index)}
                        className="w-full px-4 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-3 sm:gap-4 font-bold text-sm sm:text-base text-slate-900 cursor-pointer"
                      >
                        <span className="pr-1">{faq.q}</span>
                        <div
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                            isOpen ? "bg-emerald-600 text-white rotate-180" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </div>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: EASE }}
                            className="overflow-hidden"
                          >
                            <p className="px-4 sm:px-6 pb-4 sm:pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                              {faq.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= HIGH-CONVERTING FRICTIONLESS CTA ================= */}
        <section className="py-16 sm:py-20 md:py-28 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white p-6 sm:p-10 md:p-14 lg:p-16 shadow-2xl">
              {/* Glow background */}
              <div className="absolute top-0 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 max-w-3xl">
                <span className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] sm:text-xs font-bold border border-emerald-500/30">
                  <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span>Instant Setup • No Credit Card Required</span>
                </span>

                <h2 className="mt-4 sm:mt-5 text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                  Ready to Achieve Complete Financial Peace of Mind?
                </h2>

                <p className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg text-slate-300 leading-relaxed max-w-xl">
                  Join thousands building long-term wealth with automated 50/30/20 budget guardrails,
                  sub-second receipt OCR, and zero-trust biometric security.
                </p>

                <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={onLaunchApp}
                    className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm sm:text-base shadow-lg shadow-emerald-500/25 transition-all active:scale-95 cursor-pointer"
                  >
                    <span>Launch Voultix Platform</span>
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenAuth}
                    className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-sm sm:text-base transition-all active:scale-95 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 text-emerald-400" />
                    <span>Create Free Account</span>
                  </button>
                </div>

                <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-white/10 flex flex-wrap items-center gap-4 sm:gap-6 text-[11px] sm:text-xs text-slate-400 font-semibold">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>No Bank Credentials Needed</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>100% On-Device Face Vectors</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Cross-Platform Web & Mobile</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="bg-slate-950 text-white border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-8 sm:pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">
            {/* Column 1: Brand */}
            <div className="space-y-3.5 sm:space-y-4 sm:col-span-2">
              <a href="#" className="flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md">
                  <ShieldCheck className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                </div>
                <span className="text-lg sm:text-xl font-extrabold tracking-tight">
                  Voultix<span className="text-emerald-400 font-black">.ai</span>
                </span>
              </a>
              <p className="text-xs sm:text-sm text-slate-400 max-w-sm leading-relaxed">
                Autonomous Zero-Trust personal wealth vault. Powered by Google Gemini 2.5 Flash,
                client-side biometrics, and local-first architecture.
              </p>
              <div className="flex items-center gap-2.5 sm:gap-3 pt-1 sm:pt-2">
                {[Facebook, Instagram, Linkedin, Youtube].map((Icon, idx) => (
                  <a
                    key={idx}
                    href="#"
                    aria-label="Social Link"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-emerald-500 transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Column 2: Platform Links */}
            <div>
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 sm:mb-4">
                Platform
              </div>
              <ul className="space-y-2 sm:space-y-2.5 text-xs sm:text-sm text-slate-300">
                <li>
                  <button type="button" onClick={onLaunchApp} className="hover:text-emerald-400 cursor-pointer">
                    Live Web App (/app)
                  </button>
                </li>
                <li>
                  <a href="#showcase-explorer" className="hover:text-emerald-400">
                    Feature Showcase
                  </a>
                </li>
                <li>
                  <a href="#budget-simulator" className="hover:text-emerald-400">
                    Budget Simulator
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-emerald-400">
                    Pricing Plans
                  </a>
                </li>
                <li>
                  <button type="button" onClick={onOpenAdmin} className="hover:text-emerald-400 cursor-pointer">
                    Admin Portal
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Security & Governance */}
            <div>
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 sm:mb-4">
                Security
              </div>
              <ul className="space-y-2 sm:space-y-2.5 text-xs sm:text-sm text-slate-300">
                <li>
                  <button type="button" onClick={onOpenPushManager} className="hover:text-emerald-400 cursor-pointer">
                    Push Notification Center
                  </button>
                </li>
                <li>
                  <button type="button" onClick={onOpenLanguageModal} className="hover:text-emerald-400 cursor-pointer">
                    Language Selection ({currentLanguage.name})
                  </button>
                </li>
                <li>
                  <span className="text-slate-500">AES-256 On-Device Enclave</span>
                </li>
                <li>
                  <span className="text-slate-500">Zero Third-Party Aggregators</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 sm:mt-12 pt-6 sm:pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-[11px] sm:text-xs text-slate-500">
            <div>
              © {new Date().getFullYear()} Voultix AI. All rights reserved. Built with Gemini Multimodal AI.
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Security Whitepaper</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ================= FLOATING SCROLL-TOP & LAUNCH APP ================= */}
      {showScrollTop && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-1.5 sm:gap-2 animate-in fade-in duration-200">
          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 shadow-xl backdrop-blur-md transition-all active:scale-95 cursor-pointer text-xs font-bold"
            title="Back to top"
          >
            <ArrowUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
            <span className="font-mono text-[10px] sm:text-[11px]">{Math.round(scrollProgress)}%</span>
          </button>
          <button
            type="button"
            onClick={onLaunchApp}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xl transition-all active:scale-95 cursor-pointer"
          >
            <span>Launch App</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ================= FULLSCREEN 4K LIGHTBOX ================= */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col justify-between p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="flex items-center justify-between gap-3 sm:gap-4 max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-mono font-bold border border-white/20 bg-white/10 text-white truncate shrink-0">
                {SHOWCASE_SCREENS[lightboxIndex].tag}
              </span>
              <span className="text-white font-bold text-xs sm:text-sm truncate">
                {SHOWCASE_SCREENS[lightboxIndex].title}
              </span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <span className="text-xs font-mono text-slate-400">
                {lightboxIndex + 1} / {SHOWCASE_SCREENS.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="p-1.5 sm:p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors cursor-pointer"
                title="Close Lightbox (Esc)"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-2 sm:my-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex - 1 + SHOWCASE_SCREENS.length) % SHOWCASE_SCREENS.length)
              }
              className="absolute left-1 sm:left-4 z-10 p-1.5 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 shadow-xl transition-all cursor-pointer backdrop-blur-sm"
              title="Previous screen"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <img
              src={SHOWCASE_SCREENS[lightboxIndex].image}
              alt={SHOWCASE_SCREENS[lightboxIndex].title}
              className="max-h-[55vh] sm:max-h-[70vh] lg:max-h-[78vh] w-auto max-w-full object-contain rounded-xl sm:rounded-2xl border border-white/10 shadow-2xl"
            />

            <button
              type="button"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % SHOWCASE_SCREENS.length)}
              className="absolute right-1 sm:right-4 z-10 p-1.5 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 shadow-xl transition-all cursor-pointer backdrop-blur-sm"
              title="Next screen"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          <div
            className="max-w-6xl w-full mx-auto bg-white/10 border border-white/15 rounded-xl sm:rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-slate-200 text-left">
              <span className="font-bold uppercase mr-1.5 sm:mr-2 text-emerald-400">Prompt:</span>
              <span className="italic line-clamp-2 sm:line-clamp-none">"{SHOWCASE_SCREENS[lightboxIndex].prompt}"</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLightboxIndex(null);
                onLaunchApp();
              }}
              className="w-full sm:w-auto px-4 sm:px-5 py-2 sm:py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all shrink-0 cursor-pointer shadow-lg"
            >
              <span>Launch /app</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================= 4K VIDEO MODAL ================= */}
      {showVideoModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setShowVideoModal(false)}
        >
          <div
            className="max-w-5xl w-full bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-800 overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-6 py-3 sm:py-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
                <span className="text-white font-bold text-xs sm:text-sm truncate">Voultix Production 4K Video Tour</span>
              </div>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="p-1 sm:p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black flex items-center justify-center">
              <video ref={videoRef} controls autoPlay playsInline className="w-full h-full object-contain">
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
