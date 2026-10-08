import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "motion/react";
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
<<<<<<< HEAD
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
=======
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
>>>>>>> 1fd8282422ae22e549d008efc5440e954778bfc9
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

/* ============================================================
   Design tokens (Softvence palette)
   ============================================================ */
const GREEN = "#00ab0c";
const INK = "#181d27";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ============================================================
   Shared building blocks
   ============================================================ */

const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}> = ({ children, delay = 0, y = 32, className }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-70px" }}
    transition={{ duration: 0.75, delay, ease: EASE }}
  >
    {children}
  </motion.div>
);

const SectionTag: React.FC<{ label: string; light?: boolean }> = ({ label, light }) => (
  <div className="inline-flex items-center gap-2.5">
    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: GREEN }} />
    <span
      className={`text-sm font-semibold tracking-wide ${
        light ? "text-white/85" : "text-[#181d27]"
      }`}
    >
      {label}
    </span>
  </div>
);

const SectionHeading: React.FC<{ children: React.ReactNode; light?: boolean; className?: string }> = ({
  children,
  light,
  className,
}) => (
  <h2
    className={`mt-4 uppercase font-semibold tracking-[-0.03em] leading-[1.14] text-[clamp(1.6rem,3.4vw,2.75rem)] ${
      light ? "text-white" : "text-[#181d27]"
    } ${className ?? ""}`}
  >
    {children}
  </h2>
);

/* Green pill button with the Softvence arrow-in-circle treatment */
const GreenButton: React.FC<{
  label: string;
  onClick?: () => void;
  type?: "button" | "submit";
  full?: boolean;
  className?: string;
}> = ({ label, onClick, type = "button", full, className }) => (
  <button
    type={type}
    onClick={onClick}
    className={`group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full text-white text-sm font-semibold px-6 py-3 transition-all duration-300 active:scale-[0.98] cursor-pointer ${
      full ? "w-full" : ""
    } ${className ?? ""}`}
    style={{ backgroundColor: GREEN }}
  >
    <span className="relative z-10">{label}</span>
    <span className="relative z-10 w-8 h-8 rounded-full bg-white text-[#181d27] flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
      <ArrowRight className="w-3.5 h-3.5" />
    </span>
    <span className="absolute inset-0 rounded-full bg-[#181d27] scale-y-0 origin-bottom transition-transform duration-300 group-hover:scale-y-100" />
  </button>
);

/* Outline tertiary pill */
const OutlineButton: React.FC<{
  label: string;
  onClick?: () => void;
  light?: boolean;
  full?: boolean;
  className?: string;
}> = ({ label, onClick, light, full, className }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center justify-center rounded-full text-sm font-semibold px-7 py-3 border transition-all duration-300 active:scale-[0.98] cursor-pointer ${
      full ? "w-full" : ""
    } ${
      light
        ? "border-white/25 text-white hover:bg-white hover:text-[#181d27]"
        : "border-[#dfe2e7] text-[#181d27] hover:bg-[#181d27] hover:text-white hover:border-[#181d27]"
    } ${className ?? ""}`}
  >
    {label}
  </button>
);

/* Sticky stacking engine card — Softvence scroll-scale effect */
const StackCard: React.FC<{
  index: number;
  children: React.ReactNode;
}> = ({ index, children }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 96%", "start 22%"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [index === 0 ? 1 : 0.86, 1]);

  return (
    <div
      ref={ref}
      className="sticky"
      style={{ top: `calc(5.5rem + ${index * 1.9}rem)`, zIndex: index + 1 }}
    >
      <motion.div
        style={{ scale, transformOrigin: "center top" }}
        className="mb-7 rounded-[1.75rem] bg-white border border-[#e7eaee] shadow-[0_24px_60px_-30px_rgba(24,29,39,0.25)] overflow-hidden"
      >
        {children}
      </motion.div>
    </div>
  );
};

/* ============================================================
   Hero 3D coverflow carousel (Softvence projects slider)
   ============================================================ */

type SlideState = "farLeft" | "left" | "center" | "right" | "farRight" | "hidden";

const CAROUSEL_POS: Record<
  SlideState,
  { x: number; scale: number; rotate: number; opacity: number; z: number }
> = {
  farLeft: { x: -160, scale: 0.55, rotate: -12, opacity: 1, z: 3 },
  left: { x: -95, scale: 0.78, rotate: -35, opacity: 1, z: 4 },
  center: { x: 0, scale: 1, rotate: 0, opacity: 1, z: 5 },
  right: { x: 95, scale: 0.78, rotate: 35, opacity: 1, z: 4 },
  farRight: { x: 160, scale: 0.55, rotate: 12, opacity: 1, z: 3 },
  hidden: { x: 270, scale: 0.45, rotate: 0, opacity: 0, z: 0 },
};

const getSlideState = (i: number, current: number, total: number): SlideState => {
  const rel = (((i - current) % total) + total) % total;
  if (rel === 0) return "center";
  if (rel === 1) return "right";
  if (rel === total - 1) return "left";
  if (rel === 2) return "farRight";
  if (rel === total - 2) return "farLeft";
  return "hidden";
};

const ProjectsCarousel: React.FC<{ onOpenSlide: (index: number) => void }> = ({ onOpenSlide }) => {
  const slides = SHOWCASE_SCREENS;
  const total = slides.length;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (dir: number) => setCurrent((prev) => (prev + dir + total) % total),
    [total]
  );

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => goTo(1), 2200);
    return () => window.clearInterval(id);
  }, [paused, goTo]);

  const onDragEnd = (clientX: number) => {
    if (dragStartX.current === null) return;
    const dist = dragStartX.current - clientX;
    dragStartX.current = null;
    if (Math.abs(dist) > 60) goTo(dist > 0 ? 1 : -1);
  };

  return (
    <div
      className="relative w-full mt-12 md:mt-16"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onMouseDown={(e) => {
        dragStartX.current = e.clientX;
      }}
      onMouseUp={(e) => onDragEnd(e.clientX)}
      onTouchStart={(e) => {
        dragStartX.current = e.changedTouches[0].clientX;
      }}
      onTouchEnd={(e) => onDragEnd(e.changedTouches[0].clientX)}
      onDragStart={(e) => e.preventDefault()}
    >
      <div className="relative h-[300px] sm:h-[400px] lg:h-[480px]">
        {slides.map((slide, i) => {
          const st = CAROUSEL_POS[getSlideState(i, current, total)];
          return (
            <div
              key={slide.id}
              className="vx-slide absolute left-1/2 top-1/2 w-[min(86vw,720px)]"
              style={{
                transform: `translate(calc(-50% + ${st.x}%), -50%) perspective(1400px) scale(${st.scale}) rotateY(${st.rotate}deg)`,
                opacity: st.opacity,
                zIndex: st.z,
              }}
              onClick={() => {
                const state = getSlideState(i, current, total);
                if (state === "center") onOpenSlide(i);
                else if (state === "left") goTo(-1);
                else if (state === "right") goTo(1);
              }}
            >
              <div className="rounded-2xl overflow-hidden border border-[#e7eaee] bg-white shadow-[0_40px_90px_-40px_rgba(24,29,39,0.45)] cursor-pointer">
                {/* macOS style chrome bar */}
                <div className="flex items-center gap-1.5 px-4 h-9 bg-[#181d27]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                  <span className="ml-3 text-[10px] font-mono text-white/40 truncate">
                    voultix.app · {slide.shortTitle}
                  </span>
                </div>
                <img
                  src={slide.image}
                  alt={slide.title}
                  loading="lazy"
                  className="w-full h-[220px] sm:h-[310px] lg:h-[390px] object-cover object-top"
                  draggable={false}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Prev / Next arrows */}
      <button
        type="button"
        aria-label="Previous screen"
        onClick={() => goTo(-1)}
        className="absolute left-2 sm:left-8 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white border border-[#e7eaee] shadow-lg flex items-center justify-center text-[#181d27] hover:bg-[#181d27] hover:text-white transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        aria-label="Next screen"
        onClick={() => goTo(1)}
        className="absolute right-2 sm:right-8 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white border border-[#e7eaee] shadow-lg flex items-center justify-center text-[#181d27] hover:bg-[#181d27] hover:text-white transition-colors cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots */}
      <div className="flex items-center justify-center gap-2 mt-6">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Go to ${s.shortTitle}`}
            onClick={() => setCurrent(i)}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              i === current ? "w-6" : "w-2 bg-[#d8dce2] hover:bg-[#b9bfc9]"
            }`}
            style={i === current ? { backgroundColor: GREEN } : undefined}
          />
        ))}
      </div>
    </div>
  );
};

/* ============================================================
   Main Landing Page
   ============================================================ */

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  onOpenAuth,
  onOpenAdmin,
  onOpenPushManager,
  userProfile,
  currentUser,
<<<<<<< HEAD
  currency: _currency,
  onOpenLanguageModal,
}) => {
  const { currentLanguage } = useLanguage();

  // Lightbox & video state (preserved from previous implementation)
=======
  currency,
  onOpenLanguageModal,
}) => {
  const { currentLanguage, t } = useLanguage();
  // Showcase Lightbox & Filter State
>>>>>>> 1fd8282422ae22e549d008efc5440e954778bfc9
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showVideoModal, setShowVideoModal] = useState<boolean>(false);
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [ctaSubmitted, setCtaSubmitted] = useState(false);
  const [newsletterDone, setNewsletterDone] = useState(false);

  // Case-study sync state
  const [activeCase, setActiveCase] = useState(0);
  const caseCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const copyPrompt = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPromptId(id);
    setTimeout(() => setCopiedPromptId(null), 2000);
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const isLoggedIn = !!currentUser && !currentUser.isAnonymous;

  // Scroll progress + reveal observer
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (y / totalHeight) * 100)));
      }
      setShowScrollTop(y > 350);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Showcase <-> prompt card sync (Softvence ScrollTrigger equivalent)
  useEffect(() => {
    const onScroll = () => {
      if (window.innerWidth < 1024) return;
      const center = window.innerHeight / 2;
      let best = 0;
      let bestDist = Infinity;
      caseCardRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - center);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      setActiveCase(best);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape key closes modals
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

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const howItWorksSectionRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: howProgress } = useScroll({
    target: howItWorksSectionRef,
    offset: ["start 80%", "end 65%"],
  });
  const lineScale = useTransform(howProgress, [0, 1], [0, 1]);

  const marqueeItems = useMemo(
    () => [
      { icon: ScanLine, label: "Gemini Multimodal OCR" },
      { icon: Lock, label: "Zero-Trust Security" },
      { icon: Percent, label: "50/30/20 Wealth Rule" },
      { icon: BellRing, label: "WebPush Alerts" },
      { icon: Globe, label: "Offline-First Engine" },
      { icon: Sparkles, label: "Fiduciary AI Advisor" },
      { icon: CreditCard, label: "Multi-Bank Vault" },
    ],
    []
  );

  const engines = useMemo(
    () => [
      {
        icon: ScanLine,
        title: "Multimodal Receipt OCR & Extraction",
        desc: "Snap or drop grocery receipts, restaurant bills, and fuel invoices. Powered by Gemini, it instantly detects merchants, line items, taxes, and categorizes them automatically.",
        tags: ["Auto-categorization", "Gemini 2.5 Flash", "Tax Recognition"],
        image: "/showcase/voultix-dashboard.png",
      },
      {
        icon: Lock,
        title: "Zero-Trust Biometric & PIN Vault",
        desc: "Protect sensitive financial balances and cards from prying eyes. Uses client-side face detection embeddings and PIN fail-safe without ever transmitting biometric vectors off your device.",
        tags: ["Local vector comparison", "Face ID", "Master PIN"],
        image: "/showcase/voultix-biometric-vault.png",
      },
      {
        icon: BellRing,
        title: "PC & Mobile Web Push Alerts",
        desc: "Real W3C WebPush background service worker alerts. Receive native desktop corner banners and mobile shade notifications for 85% budget limits, payday deposits, and bill due dates.",
        tags: ["W3C WebPush", "Service Worker v1.0", "Desktop Banners"],
        image: "/showcase/voultix-ai-guide.png",
      },
      {
        icon: Percent,
        title: "50/30/20 Allocation & Runway Shield",
        desc: "Mathematically divides income into Needs (50%), Wants (30%), and Future Savings (20%). Computes your exact emergency burn-rate runway in months to ensure rock-solid financial peace.",
        tags: ["Dynamic rebalancing", "Envelope Budgets", "Runway in Months"],
        image: "/showcase/voultix-currency-setup.png",
      },
      {
        icon: CreditCard,
        title: "Unified Cards & Multi-Bank Accounts",
        desc: "Track credit limits, billing statement cycles, APR percentages, and interest charges. Monitor checking, emergency savings, and investment demat accounts in one live view.",
        tags: ["Billing cycle alerts", "APR Tracking", "Live Net Worth"],
        image: "/showcase/voultix-expense-advisor.png",
      },
      {
        icon: Sparkles,
        title: "24/7 Fiduciary AI Financial Advisor",
        desc: 'Ask real questions: "Can I afford a new laptop this month?", "How do I cut down dining expenses?", or "What should my emergency fund size be?". Get mathematically grounded counsel.',
        tags: ["Personalized guidance", "Scenario Simulation", "Investment Counsel"],
        image: "/showcase/voultix-ai-guide.png",
      },
    ],
    []
  );

  const howSteps = useMemo(
    () => [
      {
        num: "01",
        icon: Lock,
        kicker: "Security First",
        title: "Biometric Hardening & Vector Masking",
        desc: "Lock your financial footprint locally with Face ID / Touch ID. Live balances are masked on-device using AES-256 zero-trust vectors.",
        checks: ["On-Device Vector Shield", "Instant Camouflage Mode"],
      },
      {
        num: "02",
        icon: ScanLine,
        kicker: "Zero Data Entry",
        title: "Gemini OCR & 1-Tap Ingestion",
        desc: "Snap paper receipts, invoices, or utility bills. Gemini 2.5 Flash extracts totals, taxes, and merchant line items in under 800ms.",
        checks: ["Sub-800ms Multi-line Parsing", "Auto 50/30/20 Classification"],
      },
      {
        num: "03",
        icon: Percent,
        kicker: "Real-Time Discipline",
        title: "50/30/20 Guardrails & Runway",
        desc: "Dynamic envelope thresholds flag discretionary lifestyle creep before it happens, calculating your true survival runway in exact months.",
        checks: ["Survival Runway Projection", "Hard Overspending Circuit Breakers"],
      },
      {
        num: "04",
        icon: TrendingUp,
        kicker: "Compounding Velocity",
        title: "Fiduciary AI & Debt Payoff",
        desc: "Continuous wealth compounding through 24/7 fiduciary AI prompts, automated loan amortization sweeps, and recurring subscription tracking.",
        checks: ["24/7 Contextual Fiduciary Advice", "Automated Loan Payoff Velocity"],
      },
    ],
    []
  );

  const comparisonRows = useMemo(
    () => [
      {
        cap: "Multimodal Receipt OCR",
        sub: "Gemini 2.5 Flash itemized extraction & tax recognition",
        vx: "<800ms Auto",
        banks: { label: "None", tone: "bad" as const },
        sheets: { label: "Manual typing", tone: "bad" as const },
      },
      {
        cap: "Zero-Trust Privacy & Biometrics",
        sub: "Local face vectors, PIN protection, zero data sold",
        vx: "100% On-Device",
        banks: { label: "Data shared", tone: "mid" as const },
        sheets: { label: "Unencrypted", tone: "bad" as const },
      },
      {
        cap: "50/30/20 Wealth Guardrails",
        sub: "Envelopes for Needs (50%), Wants (30%), Savings (20%)",
        vx: "Autonomous",
        banks: { label: "Basic charts", tone: "bad" as const },
        sheets: { label: "Formulas only", tone: "mid" as const },
      },
      {
        cap: "W3C WebPush Proactive Alarms",
        sub: "PC & Mobile native alerts when 85% budget is reached",
        vx: "Desktop & Mobile",
        banks: { label: "Marketing spam", tone: "bad" as const },
        sheets: { label: "Zero alerts", tone: "bad" as const },
      },
      {
        cap: "100% Offline Local-First Engine",
        sub: "IndexedDB local storage with automatic Firestore sync",
        vx: "Full Offline Mode",
        banks: { label: "Network crash", tone: "bad" as const },
        sheets: { label: "Sync conflicts", tone: "mid" as const },
      },
      {
        cap: "24/7 Fiduciary AI Financial Advisor",
        sub: "Context-aware advice on affordability, runway & debt payoff",
        vx: "Included 24/7",
        banks: { label: "Scripted bot", tone: "bad" as const },
        sheets: { label: "None", tone: "bad" as const },
      },
    ],
    []
  );

  const faqs = useMemo(
    () => [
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
    ],
    []
  );

  // Showreel columns (vertical marquee cards)
  const showreelColumns = useMemo(
    () => [
      { dir: "up" as const, cards: [0, 1, 2, 3] },
      { dir: "down" as const, cards: [2, 3, 4, 0] },
      { dir: "up" as const, cards: [4, 0, 1, 2] },
    ],
    []
  );

  const navLinks = [
    { label: "Showcase", href: "#see-in-action" },
    { label: "Why Voultix", href: "#why-voultix" },
    { label: "Engines", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ];

  const heroWords = "The World's Most Private & Intelligent".split(" ");

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#181d27] font-inter relative overflow-x-clip">
      {/* Scroll progress indicator */}
      <div
        className="fixed top-0 left-0 h-[2.5px] z-50 transition-all duration-75"
        style={{ width: `${scrollProgress}%`, backgroundColor: GREEN }}
      />

      {/* ================= NAVBAR (Softvence style) ================= */}
      <header className="sticky top-0 z-40 bg-[#fdfdfd]/95 backdrop-blur-xl border-b border-[#e7eaee]">
        <div className="max-w-[80rem] mx-auto px-4 sm:px-8 lg:px-10 h-16 md:h-[4.5rem] flex items-center justify-between gap-3">
          {/* Brand */}
          <a href="#" className="flex items-center gap-2.5 shrink-0" aria-label="Voultix home">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md"
              style={{ backgroundColor: GREEN }}
            >
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#181d27]">
              Voultix <span style={{ color: GREEN }}>AI</span>
            </span>
          </a>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#535862]">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-[#181d27] transition-colors">
                {l.label}
              </a>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {onOpenLanguageModal && (
              <button
                type="button"
                onClick={onOpenLanguageModal}
                title="Select Interface Language"
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#e7eaee] text-xs font-semibold text-[#535862] hover:border-[#181d27] hover:text-[#181d27] transition-all cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{currentLanguage.flag}</span>
                <span className="hidden md:inline">{currentLanguage.nativeName}</span>
              </button>
            )}

            {isLoggedIn ? (
              <button
                type="button"
                onClick={onLaunchApp}
                className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-full border border-[#e7eaee] hover:border-[#181d27] transition-all cursor-pointer"
              >
                <img src={userProfile.avatarUrl} alt={userProfile.name} className="w-6 h-6 rounded-full object-cover" />
                <span className="text-xs font-bold text-[#181d27] max-w-[110px] truncate">{userProfile.name}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-[#181d27] hover:bg-[#f0f1f3] transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

<<<<<<< HEAD
            <div className="hidden md:block">
              <GreenButton label="Launch App" onClick={onLaunchApp} />
            </div>
=======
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
>>>>>>> 1fd8282422ae22e549d008efc5440e954778bfc9

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden w-10 h-10 rounded-full border border-[#e7eaee] flex items-center justify-center text-[#181d27] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="lg:hidden overflow-hidden border-t border-[#e7eaee] bg-[#fdfdfd]"
            >
              <div className="px-5 py-5 space-y-1.5 max-h-[calc(100vh-64px)] overflow-y-auto">
                {navLinks.map((l, i) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-[#f0f1f3] font-semibold text-[#181d27] transition-colors"
                  >
                    <span>{l.label}</span>
                    <span className="text-xs text-[#a2a7b0] font-mono">0{i + 1}</span>
                  </a>
                ))}
                <a
                  href="#how-we-work"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-3 rounded-xl hover:bg-[#f0f1f3] font-semibold text-[#181d27] transition-colors"
                >
                  <span>How It Works</span>
                  <span className="text-xs text-[#a2a7b0] font-mono">03</span>
                </a>

                <div className="pt-3 mt-3 border-t border-[#e7eaee] space-y-2">
                  <GreenButton
                    label="Launch Voultix Platform"
                    full
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLaunchApp();
                    }}
                  />
                  {!isLoggedIn && (
                    <OutlineButton
                      label="Sign In / Create Account"
                      full
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuth();
                      }}
                    />
                  )}
                  <div className="flex items-center justify-between pt-2 text-xs text-[#717680]">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAdmin();
                      }}
                      className="hover:text-[#181d27] cursor-pointer"
                    >
                      Admin Control Portal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenPushManager();
                      }}
                      className="hover:text-[#181d27] cursor-pointer"
                    >
                      Push Setup
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        {/* ================= HERO ================= */}
        <section className="relative pt-10 md:pt-16 pb-8 overflow-x-clip">
          {/* Vertical background lines with traveling beams */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden>
            <div className="max-w-[80rem] mx-auto h-full grid grid-cols-4 sm:grid-cols-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className={`relative h-full ${i >= 4 ? "hidden sm:block" : ""}`}>
                  <div className="absolute inset-y-0 left-0 w-px bg-[#e7eaee]/70" />
                  <div
                    className="absolute left-0 top-0 w-px h-[9%] vx-beam"
                    style={{
                      background: `linear-gradient(to bottom, transparent, ${GREEN})`,
                      animationDelay: `${i * 0.65}s`,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Top corner glows */}
          <div className="absolute -top-10 -left-16 w-72 h-72 rounded-full pointer-events-none opacity-50 blur-3xl" style={{ backgroundColor: "rgba(0,171,12,0.16)" }} />
          <div className="absolute -top-10 -right-16 w-72 h-72 rounded-full pointer-events-none opacity-50 blur-3xl" style={{ backgroundColor: "rgba(0,171,12,0.16)" }} />

          <div className="relative max-w-[52rem] mx-auto px-4 sm:px-6 text-center">
            {/* Trusted row */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="inline-flex flex-col items-center gap-2"
            >
              <div className="flex -space-x-2.5">
                {[
                  { init: "AR", grad: "linear-gradient(135deg,#00ab0c,#33bc3d)" },
                  { init: "SM", grad: "linear-gradient(135deg,#181d27,#535862)" },
                  { init: "JK", grad: "linear-gradient(135deg,#0a7e08,#00ab0c)" },
                  { init: "TP", grad: "linear-gradient(135deg,#3d4654,#181d27)" },
                ].map((a) => (
                  <div
                    key={a.init}
                    className="w-9 h-9 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shadow-sm"
                    style={{ background: a.grad }}
                  >
                    {a.init}
                  </div>
                ))}
              </div>
              <div className="flex flex-col items-center gap-0.5">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5" style={{ color: GREEN, fill: GREEN }} />
                  ))}
                </div>
                <span className="text-xs font-medium text-[#535862]">Trusted by Thousands of Users</span>
              </div>
            </motion.div>

            {/* Headline with word-stagger reveal */}
            <h1 className="mt-6 text-[clamp(2rem,5.4vw,3.65rem)] font-extrabold tracking-[-0.045em] leading-[1.08] text-[#181d27]">
              {heroWords.map((w, i) => (
                <span key={i} className="inline-block overflow-hidden align-bottom pb-1">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "115%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.85, delay: 0.15 + i * 0.07, ease: EASE }}
                  >
                    {w}&nbsp;
                  </motion.span>
                </span>
              ))}
              <span className="inline-block overflow-hidden align-bottom pb-1">
                <motion.span
                  className="inline-block font-editorial italic font-medium tracking-normal"
                  style={{ color: GREEN }}
                  initial={{ y: "115%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.85, delay: 0.15 + heroWords.length * 0.07, ease: EASE }}
                >
                  Personal Wealth Platform
                </motion.span>
              </span>
            </h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55, ease: EASE }}
              className="mt-5 text-sm md:text-base text-[#535862] max-w-xl mx-auto leading-relaxed"
            >
              Engineered with Google Gemini multimodal OCR, zero-trust client biometric security,
              automated 50/30/20 budget allocation, and cross-platform push notifications.
            </motion.p>

            {/* Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.68, ease: EASE }}
              className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <GreenButton label="Launch Live /app Platform" onClick={onLaunchApp} />
              <OutlineButton label="Watch 4K Video Tour" onClick={() => setShowVideoModal(true)} />
            </motion.div>
          </div>

          {/* 3D Projects carousel */}
          <motion.div
            initial={{ opacity: 0, y: 44 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.8, ease: EASE }}
            className="relative max-w-[100rem] mx-auto px-4"
          >
            <ProjectsCarousel onOpenSlide={(i) => setLightboxIndex(i)} />
          </motion.div>
        </section>

        {/* ================= BRAND MARQUEE ================= */}
        <section className="py-10 md:py-14 border-y border-[#eceef1] bg-white overflow-hidden">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-white to-transparent" />
            <div className="absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-white to-transparent" />
            <div className="vx-marquee-pause overflow-hidden">
              <div className="vx-marquee-x flex w-max gap-5 pr-5">
                {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-7 py-4 rounded-full border border-[#e7eaee] bg-[#fafafa] shrink-0"
                  >
                    <item.icon className="w-4.5 h-4.5" style={{ color: GREEN }} />
                    <span className="text-sm font-semibold text-[#181d27] whitespace-nowrap">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= WHY VOULTIX / STATS ================= */}
        <section id="why-voultix" className="py-16 md:py-28">
          <div className="max-w-[80rem] mx-auto px-4 sm:px-8 lg:px-10">
            <div className="text-center max-w-3xl mx-auto">
              <Reveal>
                <div className="flex justify-center">
                  <SectionTag label="Why Voultix" />
                </div>
                <SectionHeading>Why Use Voultix AI Over Everything Else?</SectionHeading>
                <p className="mt-4 text-sm md:text-base text-[#535862] leading-relaxed">
                  Traditional banking apps sell your financial data to advertisers, while manual
                  spreadsheets take hours of painful data entry. Voultix provides complete privacy
                  and autonomous speed.
                </p>
              </Reveal>
            </div>

            {/* Stat cards grid (Softvence about layout) */}
            <div className="mt-12 md:mt-16 grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Big card */}
              <Reveal>
                <div className="relative rounded-[1.75rem] overflow-hidden h-full min-h-[420px] flex flex-col justify-end">
                  <img
                    src="/showcase/voultix-dashboard.png"
                    alt="Voultix command center"
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#181d27] via-[#181d27]/40 to-transparent" />
                  <div className="relative p-7 md:p-9 text-white">
                    <h3 className="font-accent text-5xl md:text-6xl leading-none">10+</h3>
                    <p className="mt-3 text-white/85 text-sm md:text-base max-w-xs">
                      Full Mobile App Hubs — a complete personal finance suite in your pocket.
                    </p>
                  </div>
                </div>
              </Reveal>

              {/* Right column */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Dark card */}
                <Reveal delay={0.08} className="sm:row-span-2">
                  <div className="rounded-[1.75rem] bg-[#181d27] text-white p-7 md:p-8 h-full flex flex-col justify-between min-h-[300px]">
                    <div>
                      <h3 className="font-accent text-4xl md:text-5xl leading-none" style={{ color: GREEN }}>
                        &lt;800ms
                      </h3>
                      <p className="mt-2 text-xs font-bold tracking-widest uppercase text-white/60">
                        Gemini OCR Extraction
                      </p>
                    </div>
                    <div>
                      <div className="flex -space-x-2.5 mb-4">
                        {["R", "K", "M"].map((c, i) => (
                          <div
                            key={i}
                            className="w-9 h-9 rounded-full border-2 border-[#181d27] flex items-center justify-center text-[10px] font-bold"
                            style={{ background: ["#33bc3d", "#535862", "#00ab0c"][i], color: "#fff" }}
                          >
                            {c}
                          </div>
                        ))}
                      </div>
                      <p className="text-sm text-white/75 leading-relaxed">
                        Snap a receipt — merchants, taxes, and line items are extracted and
                        categorized before you put your phone down.
                      </p>
                    </div>
                  </div>
                </Reveal>

                {/* Image card */}
                <Reveal delay={0.14}>
                  <div className="relative rounded-[1.75rem] overflow-hidden min-h-[220px] flex flex-col justify-end">
                    <img
                      src="/showcase/voultix-expense-advisor.png"
                      alt="Expense diagnostics"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#181d27]/90 to-transparent" />
                    <div className="relative p-6 text-white">
                      <h3 className="font-accent text-3xl">50/30/20</h3>
                      <p className="mt-1 text-xs text-white/80">Autonomous budget guardrails</p>
                    </div>
                  </div>
                </Reveal>

                {/* Image card */}
                <Reveal delay={0.2}>
                  <div className="relative rounded-[1.75rem] overflow-hidden min-h-[220px] flex flex-col justify-end">
                    <img
                      src="/showcase/voultix-biometric-vault.png"
                      alt="Zero-trust vault"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#181d27]/90 to-transparent" />
                    <div className="relative p-6 text-white">
                      <h3 className="font-accent text-3xl">ZERO-TRUST</h3>
                      <p className="mt-1 text-xs text-white/80">On-device face & PIN vault</p>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>

            {/* Comparison table (light restyle) */}
            <Reveal className="mt-14">
              <div className="rounded-[1.75rem] bg-white border border-[#e7eaee] overflow-hidden shadow-[0_24px_60px_-40px_rgba(24,29,39,0.25)] max-w-5xl mx-auto">
                <div className="overflow-x-auto no-scrollbar">
                  <table className="w-full min-w-[640px] text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#fafafa] border-b border-[#e7eaee] text-[#535862]">
                        <th className="px-5 py-4 font-bold uppercase tracking-wider text-[11px] w-2/5">
                          Platform Capability
                        </th>
                        <th
                          className="px-5 py-4 font-extrabold text-sm text-center w-1/4 border-x text-white"
                          style={{ backgroundColor: GREEN }}
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <ShieldCheck className="w-4 h-4" />
                            <span>Voultix AI</span>
                          </div>
                        </th>
                        <th className="px-5 py-4 font-semibold text-center w-1/5 text-xs">Traditional Banks</th>
                        <th className="px-5 py-4 font-semibold text-center w-1/5 text-xs">Excel / Sheets</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eef0f3]">
                      {comparisonRows.map((row) => (
                        <tr key={row.cap} className="hover:bg-[#fafafa] transition-colors">
                          <td className="px-5 py-4">
                            <div className="font-semibold text-[#181d27] text-sm">{row.cap}</div>
                            <div className="text-xs text-[#717680]">{row.sub}</div>
                          </td>
                          <td
                            className="px-5 py-4 text-center border-x font-bold text-xs"
                            style={{ backgroundColor: "rgba(0,171,12,0.06)", color: GREEN }}
                          >
                            <span className="inline-flex items-center gap-1">
                              <Check className="w-4 h-4" />
                              {row.vx}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-center text-xs">
                            <span className={row.banks.tone === "mid" ? "text-[#b77d04]" : "text-[#dc2727]"}>
                              {row.banks.label}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-center text-xs">
                            <span className={row.sheets.tone === "mid" ? "text-[#b77d04]" : "text-[#dc2727]"}>
                              {row.sheets.label}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="sm:hidden px-4 py-3 text-center text-[11px] font-mono text-[#717680] border-t border-[#e7eaee] bg-[#fafafa]">
                  Swipe horizontally to compare columns
                </div>
              </div>
            </Reveal>

            {/* 4 value cards */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
              {[
                { t: "Save 4+ Hours / Mo", d: "Zero manual bookkeeping. Scan receipts and let Gemini categorize everything instantly." },
                { t: "Total Peace of Mind", d: "Your bank credentials are never stored. No third-party data aggregator connections." },
                { t: "Compound Wealth", d: "Automated 20% savings sweeps ensure emergency runway expands month over month." },
                { t: "Works on Any Device", d: "Responsive native-feel app on iPhone, iPad, Android, MacBook, and Windows PC." },
              ].map((v, i) => (
                <Reveal key={v.t} delay={0.06 * i}>
                  <div className="h-full p-6 rounded-[1.5rem] bg-white border border-[#e7eaee] hover:border-[#c8f0cb] hover:shadow-[0_18px_44px_-24px_rgba(0,171,12,0.35)] transition-all duration-300">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: "rgba(0,171,12,0.1)" }}>
                      <Check className="w-4.5 h-4.5" style={{ color: GREEN }} />
                    </div>
                    <div className="font-bold text-sm text-[#181d27] mb-1.5">{v.t}</div>
                    <p className="text-xs text-[#717680] leading-relaxed">{v.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= ENGINES (sticky stacked cards) ================= */}
        <section id="features" className="py-16 md:py-28 bg-white border-y border-[#eceef1]">
          <div className="max-w-[80rem] mx-auto px-4 sm:px-8 lg:px-10">
            <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
              <Reveal>
                <div className="flex justify-center">
                  <SectionTag label="Core Engines" />
                </div>
                <SectionHeading>Six Powerful Engines in One Autonomous Platform</SectionHeading>
                <p className="mt-4 text-sm md:text-base text-[#535862] leading-relaxed">
                  Every detail is calibrated to eliminate financial anxiety, catch budget leakage
                  early, and build long-term personal wealth.
                </p>
              </Reveal>
            </div>

            <div className="max-w-5xl mx-auto">
              {engines.map((engine, i) => (
                <StackCard key={engine.title} index={i}>
                  <div className="grid grid-cols-1 md:grid-cols-2">
                    {/* Text side */}
                    <div className="p-7 md:p-10 flex flex-col justify-between order-2 md:order-1">
                      <div>
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
                          style={{ backgroundColor: "rgba(0,171,12,0.1)" }}
                        >
                          <engine.icon className="w-6 h-6" style={{ color: GREEN }} />
                        </div>
                        <h3 className="text-xl md:text-2xl font-bold text-[#181d27] tracking-tight">
                          {engine.title}
                        </h3>
                        <p className="mt-3 text-sm text-[#535862] leading-relaxed">{engine.desc}</p>
                      </div>
                      <div className="mt-6 flex flex-wrap gap-2">
                        {engine.tags.map((t) => (
                          <span
                            key={t}
                            className="px-3.5 py-1.5 rounded-full border border-[#e7eaee] bg-[#fafafa] text-xs font-medium text-[#535862]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    {/* Media side */}
                    <div className="relative min-h-[240px] md:min-h-[320px] order-1 md:order-2">
                      <img
                        src={engine.image}
                        alt={engine.title}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover object-top"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-white/70 via-transparent to-transparent hidden md:block" />
                    </div>
                  </div>
                </StackCard>
              ))}
            </div>
          </div>
        </section>

        {/* ================= SHOWCASE / CASE STUDIES (synced) ================= */}
        <section id="see-in-action" className="py-16 md:py-28">
          <div className="max-w-[80rem] mx-auto px-4 sm:px-8 lg:px-10">
            <div className="text-center max-w-3xl mx-auto">
              <Reveal>
                <div className="flex justify-center">
                  <SectionTag label="Showcase" />
                </div>
                <SectionHeading>Five Core Screens, Five Prompts — See Voultix in Action</SectionHeading>
              </Reveal>
            </div>

            <div className="mt-12 md:mt-16 grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-10">
              {/* Left: synced prompt cards (desktop sticky) */}
              <div className="hidden lg:block">
                <div className="sticky top-28">
                  <div className="relative h-[300px]">
                    {SHOWCASE_SCREENS.map((s, i) => (
                      <div
                        key={s.id}
                        className="absolute inset-0 rounded-[1.75rem] bg-white border border-[#e7eaee] shadow-[0_24px_60px_-36px_rgba(24,29,39,0.3)] p-7 flex flex-col justify-between transition-all duration-500"
                        style={{
                          opacity: activeCase === i ? 1 : 0,
                          transform: activeCase === i ? "translateY(0)" : "translateY(16px)",
                          pointerEvents: activeCase === i ? "auto" : "none",
                        }}
                      >
                        <div>
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center mb-5"
                            style={{ backgroundColor: "rgba(0,171,12,0.1)" }}
                          >
                            <Quote className="w-5 h-5" style={{ color: GREEN }} />
                          </div>
                          <p className="text-sm text-[#181d27] leading-relaxed italic">
                            "{s.prompt}"
                          </p>
                        </div>
                        <div className="flex items-center gap-3 pt-5 border-t border-[#eef0f3]">
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                            style={{ backgroundColor: GREEN }}
                          >
                            <ShieldCheck className="w-4.5 h-4.5 text-white" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-[#181d27]">{s.category}</div>
                            <div className="text-[11px] text-[#717680] font-mono">
                              SCREEN {s.num} · {s.tag}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center gap-2">
                    {SHOWCASE_SCREENS.map((s, i) => (
                      <span
                        key={s.id}
                        className="h-1.5 rounded-full transition-all duration-300"
                        style={{
                          width: activeCase === i ? 24 : 8,
                          backgroundColor: activeCase === i ? GREEN : "#d8dce2",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: large showcase cards */}
              <div className="space-y-8">
                {SHOWCASE_SCREENS.map((s, i) => (
                  <div
                    key={s.id}
                    ref={(el) => {
                      caseCardRefs.current[i] = el;
                    }}
                  >
                    <Reveal>
                      <div className="rounded-[1.75rem] bg-white border border-[#e7eaee] shadow-[0_24px_60px_-40px_rgba(24,29,39,0.3)] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(i)}
                          className="relative block w-full h-64 md:h-96 cursor-pointer group"
                        >
                          <img
                            src={s.image}
                            alt={s.title}
                            loading="lazy"
                            className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#181d27]/70 via-transparent to-transparent" />
                          <div className="absolute left-5 top-5 px-3.5 py-1.5 rounded-full bg-[#181d27]/85 backdrop-blur text-white text-[10px] font-bold tracking-widest">
                            {s.tag}
                          </div>
                          <div className="absolute right-5 bottom-5 w-12 h-12 rounded-full bg-white shadow-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                            <ArrowUp className="w-5 h-5 -rotate-45 text-[#181d27]" />
                          </div>
                        </button>

                        <div className="p-6 md:p-8">
                          <h3 className="text-lg md:text-2xl font-bold text-[#181d27] tracking-tight">
                            {s.title}
                          </h3>
                          <p className="mt-2 text-sm text-[#535862] leading-relaxed line-clamp-2">
                            {s.builds}
                          </p>
                          <div className="mt-5 flex flex-wrap gap-2">
                            {s.highlights.map((h) => (
                              <span
                                key={h}
                                className="px-3.5 py-1.5 rounded-full text-xs font-medium"
                                style={{ backgroundColor: "rgba(0,171,12,0.08)", color: "#0a7e08" }}
                              >
                                {h}
                              </span>
                            ))}
                          </div>
                          <div className="mt-6 pt-5 border-t border-[#eef0f3] flex items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => copyPrompt(s.id, s.prompt)}
                              className="flex items-center gap-1.5 text-xs font-semibold text-[#535862] hover:text-[#181d27] transition-colors cursor-pointer"
                            >
                              {copiedPromptId === s.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5" style={{ color: GREEN }} />
                                  <span>Prompt Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy AI Prompt</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setLightboxIndex(i)}
                              className="flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                              style={{ color: GREEN }}
                            >
                              <span>View Screen</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  </div>
                ))}
              </div>
            </div>

            <Reveal className="mt-12 flex justify-center">
              <OutlineButton label="Launch /app Platform" onClick={onLaunchApp} />
            </Reveal>
          </div>
        </section>

        {/* ================= HOW IT WORKS ================= */}
        <section id="how-we-work" className="py-16 md:py-28 bg-white border-y border-[#eceef1]">
          <div className="max-w-[80rem] mx-auto px-4 sm:px-8 lg:px-10" ref={howItWorksSectionRef}>
            <Reveal className="text-center">
              <h2 className="uppercase font-semibold tracking-[-0.03em] leading-[1.1] text-[clamp(2rem,5vw,3.5rem)] text-[#181d27]">
                How It Works?
              </h2>
              <p className="mt-4 text-sm md:text-base text-[#535862] max-w-2xl mx-auto leading-relaxed">
                How Voultix coordinates biometric security, Gemini AI OCR extraction, autonomous
                guardrails, and compound runway intelligence into a seamless daily workflow.
              </p>
            </Reveal>

            <div className="relative mt-14">
              {/* Progress line (desktop) */}
              <div className="hidden lg:block absolute top-7 left-[12.5%] right-[12.5%] h-px bg-[#e7eaee]">
                <motion.div
                  className="h-full origin-left"
                  style={{ backgroundColor: GREEN, scaleX: lineScale }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {howSteps.map((step, i) => (
                  <Reveal key={step.num} delay={0.08 * i}>
                    <div className="relative">
                      <div
                        className="relative z-10 w-14 h-14 rounded-full text-white font-accent text-sm flex items-center justify-center shadow-lg mx-auto lg:mx-0"
                        style={{ backgroundColor: INK }}
                      >
                        {step.num}
                      </div>
                      <div className="mt-6 lg:pr-4">
                        <div
                          className="text-[11px] font-bold uppercase tracking-widest mb-1.5"
                          style={{ color: GREEN }}
                        >
                          Step {step.num} · {step.kicker}
                        </div>
                        <h3 className="text-base md:text-lg font-bold text-[#181d27] tracking-tight">
                          {step.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-[#535862] leading-relaxed">{step.desc}</p>
                        <div className="mt-4 space-y-2">
                          {step.checks.map((c) => (
                            <div key={c} className="flex items-center gap-2 text-xs font-semibold text-[#181d27]">
                              <Check className="w-3.5 h-3.5 shrink-0" style={{ color: GREEN }} />
                              <span>{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= PRICING ================= */}
        <section id="pricing" className="py-16 md:py-28">
          <div className="max-w-[80rem] mx-auto px-4 sm:px-8 lg:px-10">
            <div className="text-center max-w-3xl mx-auto">
              <Reveal>
                <div className="flex justify-center">
                  <SectionTag label="Pricing" />
                </div>
                <SectionHeading>Clear Pricing Plans With No Hidden Fees or Complicated Setup</SectionHeading>
                <p className="mt-4 text-sm md:text-base text-[#535862]">
                  Start completely free. Upgrade anytime for unlimited multimodal OCR scans and
                  continuous AI advisory tokens.
                </p>
              </Reveal>
            </div>

            <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto items-stretch">
              {/* Standard Vault */}
              <Reveal>
                <div className="h-full rounded-[1.75rem] bg-white border border-[#e7eaee] p-7 md:p-9 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-2xl font-bold text-[#181d27] tracking-tight">Standard Vault</h3>
                      <p className="mt-1.5 text-sm text-[#535862]">
                        Essential personal finance, monthly 50/30/20 budgeting, and standard OCR scans.
                      </p>
                    </div>
                  </div>
                  <div className="mt-7 flex items-baseline gap-2">
                    <span className="font-accent text-4xl md:text-5xl text-[#181d27]">Free</span>
                    <span className="text-sm text-[#717680]">/forever</span>
                  </div>
                  <div className="mt-6">
                    <GreenButton label="Launch Free Vault" onClick={onLaunchApp} full />
                  </div>
                  <div className="mt-8 pt-7 border-t border-[#eef0f3]">
                    <div className="text-sm font-bold text-[#181d27] mb-4">What's Included:</div>
                    <ul className="space-y-3.5">
                      {[
                        "Up to 10 Gemini OCR receipt scans per month",
                        "Complete 50/30/20 budget planner & category limits",
                        "Zero-trust biometric face & PIN lock",
                        "Web push notification alerts",
                      ].map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-sm text-[#535862]">
                          <CheckCircle2 className="w-4.5 h-4.5 shrink-0 mt-0.5" style={{ color: GREEN }} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>

              {/* Pro Guardian (dark, popular) */}
              <Reveal delay={0.1}>
                <div className="relative h-full rounded-[1.75rem] bg-[#181d27] text-white p-7 md:p-9 flex flex-col shadow-[0_40px_90px_-40px_rgba(24,29,39,0.6)]">
                  <div
                    className="absolute -top-3.5 right-8 px-4 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white shadow-lg"
                    style={{ backgroundColor: GREEN }}
                  >
                    Most Popular
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold tracking-tight">Pro Guardian</h3>
                    <p className="mt-1.5 text-sm text-white/65">
                      Unlimited AI multimodal tokens, ad-free experience, and dedicated 24/7 AI
                      investment advisor.
                    </p>
                  </div>
                  <div className="mt-7 flex items-baseline gap-2">
                    <span className="font-accent text-4xl md:text-5xl" style={{ color: GREEN }}>
                      ₹499
                    </span>
                    <span className="text-sm text-white/60">/per month</span>
                  </div>
                  <div className="mt-6">
                    <GreenButton label="Upgrade to Pro Guardian" onClick={onLaunchApp} full />
                  </div>
                  <div className="mt-8 pt-7 border-t border-white/10">
                    <div className="text-sm font-bold mb-4">What's Included:</div>
                    <ul className="space-y-3.5">
                      {[
                        "Unlimited multimodal Gemini receipt scans",
                        "100% Ad-Free uninterrupted workflow",
                        "24/7 Conversational AI financial advisor (2,000 tokens)",
                        "High-priority multi-device Firestore cloud sync",
                      ].map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-sm text-white/80">
                          <CheckCircle2 className="w-4.5 h-4.5 shrink-0 mt-0.5" style={{ color: GREEN }} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ================= SHOWREEL (vertical marquee) ================= */}
        <section className="py-16 md:py-28 bg-white border-y border-[#eceef1] overflow-hidden">
          <div className="max-w-[80rem] mx-auto px-4 sm:px-8 lg:px-10">
            <div className="text-center max-w-3xl mx-auto">
              <Reveal>
                <div className="flex justify-center">
                  <SectionTag label="Showreel" />
                </div>
                <SectionHeading>
                  Live Product <span className="font-editorial italic normal-case" style={{ color: GREEN }}>Observation</span>
                </SectionHeading>
              </Reveal>
            </div>

            <div className="relative mt-12 md:mt-16">
              {/* Center rotating badge */}
              <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-24 h-24 rounded-full bg-white border-4 items-center justify-center shadow-2xl" style={{ borderColor: GREEN }}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: GREEN }}>
                  <ShieldCheck className="w-8 h-8 text-white" />
                </div>
              </div>

              <div className="vx-marquee-pause grid grid-cols-2 md:grid-cols-3 gap-5 h-[460px] md:h-[560px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]">
                {showreelColumns.map((col, ci) => (
                  <div key={ci} className={ci === 2 ? "hidden md:block" : ""}>
                    <div className={col.dir === "up" ? "vx-marquee-y-up" : "vx-marquee-y-down"}>
                      {[0, 1].map((dup) => (
                        <div key={dup} className="space-y-5 pb-5">
                          {col.cards.map((si) => {
                            const s = SHOWCASE_SCREENS[si];
                            return (
                              <button
                                key={`${dup}-${si}`}
                                type="button"
                                onClick={() => setLightboxIndex(si)}
                                className="group relative block w-full rounded-2xl overflow-hidden border border-[#e7eaee] shadow-sm cursor-pointer"
                              >
                                <img
                                  src={s.image}
                                  alt={s.title}
                                  loading="lazy"
                                  className="w-full h-44 md:h-56 object-cover object-top"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#181d27]/85 via-transparent to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                                  <div className="text-white text-sm font-bold truncate">{s.shortTitle}</div>
                                  <div className="text-white/60 text-[10px] font-mono">{s.tag}</div>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                  <div
                                    className="w-12 h-12 rounded-full flex items-center justify-center shadow-xl"
                                    style={{ backgroundColor: GREEN }}
                                  >
                                    <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section id="faq" className="py-16 md:py-28">
          <div className="max-w-3xl mx-auto px-4 sm:px-8">
            <div className="text-center">
              <Reveal>
                <div className="flex justify-center">
                  <SectionTag label="Common Questions" />
                </div>
                <SectionHeading>Everything You Need to Know</SectionHeading>
              </Reveal>
            </div>

            <div className="mt-10 md:mt-14 space-y-4">
              {faqs.map((faq, index) => {
                const isOpen = activeFaq === index;
                return (
                  <Reveal key={index} delay={0.05 * index}>
                    <div
                      className={`rounded-2xl border transition-colors duration-300 ${
                        isOpen ? "bg-white border-[#c8f0cb]" : "bg-white border-[#e7eaee] hover:border-[#c8f0cb]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveFaq(isOpen ? null : index)}
                        className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 font-bold text-sm md:text-base text-[#181d27] cursor-pointer"
                      >
                        <span>{faq.q}</span>
                        <span
                          className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-transform duration-300 ${
                            isOpen ? "rotate-180 border-transparent text-white" : "border-[#e7eaee]"
                          }`}
                          style={isOpen ? { backgroundColor: GREEN } : undefined}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.35, ease: EASE }}
                            className="overflow-hidden"
                          >
                            <p className="px-6 pb-6 text-sm text-[#535862] leading-relaxed border-t border-[#eef0f3] pt-4">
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

        {/* ================= CTA (dark, rounded top) ================= */}
        <section className="relative rounded-t-[2.5rem] md:rounded-t-[3.5rem] overflow-hidden text-white" style={{ backgroundColor: INK }}>
          {/* Dot pattern */}
          <div
            className="absolute inset-0 opacity-[0.35] pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
            }}
          />
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full blur-[140px] pointer-events-none"
            style={{ backgroundColor: "rgba(0,171,12,0.18)" }}
          />

          <div className="relative max-w-[80rem] mx-auto px-4 sm:px-8 lg:px-10 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Left: form */}
            <div>
              <Reveal>
                <div className="flex items-center gap-2.5 mb-8">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: GREEN }}>
                    <ShieldCheck className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-lg font-extrabold">Voultix AI</span>
                </div>

                {ctaSubmitted ? (
                  <div className="rounded-[1.5rem] border border-white/15 bg-white/5 p-10 text-center">
                    <div
                      className="w-14 h-14 rounded-full mx-auto flex items-center justify-center mb-5"
                      style={{ backgroundColor: GREEN }}
                    >
                      <Check className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-xl font-bold">Thank you! You're on the list.</h3>
                    <p className="mt-2 text-sm text-white/65">
                      Your vault awaits — launch the platform and complete the 4-step setup.
                    </p>
                    <div className="mt-6">
                      <GreenButton label="Launch Voultix Platform" onClick={onLaunchApp} />
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setCtaSubmitted(true);
                    }}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-semibold text-white/60 mb-2">Email</label>
                        <input
                          type="email"
                          required
                          placeholder="you@example.com"
                          className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder-white/35 text-sm outline-none focus:border-[#00ab0c] transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-white/60 mb-2">Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Your name"
                          className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder-white/35 text-sm outline-none focus:border-[#00ab0c] transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-white/60 mb-2">Interested In *</label>
                        <select
                          required
                          className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm outline-none focus:border-[#00ab0c] transition-colors [&>option]:text-[#181d27]"
                        >
                          <option value="">Select one...</option>
                          <option>Multimodal Receipt OCR</option>
                          <option>50/30/20 Budget Planner</option>
                          <option>24/7 Fiduciary AI Advisor</option>
                          <option>Web Push Alerts</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-white/60 mb-2">Plan *</label>
                        <select
                          required
                          className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white text-sm outline-none focus:border-[#00ab0c] transition-colors [&>option]:text-[#181d27]"
                        >
                          <option value="">Select one...</option>
                          <option>Standard Vault — Free</option>
                          <option>Pro Guardian — ₹499/mo</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-white/60 mb-2">Your Money Goals *</label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Tell us what financial freedom looks like for you..."
                        className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/15 text-white placeholder-white/35 text-sm outline-none focus:border-[#00ab0c] transition-colors resize-none"
                      />
                    </div>
                    <GreenButton type="submit" label="Get Started — It's Free" full />
                  </form>
                )}
              </Reveal>
            </div>

            {/* Right: heading + cards */}
            <div className="flex flex-col justify-between gap-8">
              <Reveal delay={0.1}>
                <SectionTag label="CTA" light />
                <SectionHeading light>Ready to Master Your Personal Finances?</SectionHeading>
                <p className="mt-4 text-sm md:text-base text-white/65 max-w-md leading-relaxed">
                  Join thousands building financial freedom with automated 50/30/20 wealth rules
                  and AI receipt scanning.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      icon: Zap,
                      t: "Quick Setup",
                      d: "Complete the 4-step vault setup in under 60 seconds and log your first receipt instantly.",
                    },
                    {
                      icon: ShieldCheck,
                      t: "Private by Design",
                      d: "No aggregators, no data selling. Biometric vectors never leave your device.",
                    },
                  ].map((c) => (
                    <div key={c.t} className="rounded-2xl border border-white/12 bg-white/5 p-5">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                        style={{ backgroundColor: "rgba(0,171,12,0.2)" }}
                      >
                        <c.icon className="w-5 h-5" style={{ color: "#33bc3d" }} />
                      </div>
                      <div className="font-bold text-sm">{c.t}</div>
                      <p className="mt-1.5 text-xs text-white/60 leading-relaxed">{c.d}</p>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.18}>
                <div className="rounded-[1.5rem] border border-white/12 bg-white/5 p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: GREEN }}
                    >
                      <ShieldCheck className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-xs text-white/55">Personal Wealth Platform</div>
                      <div className="font-bold">Voultix AI</div>
                    </div>
                  </div>
                  <GreenButton label="Let's Launch" onClick={onLaunchApp} />
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="bg-white border-t border-[#eceef1]">
        <div className="max-w-[80rem] mx-auto px-4 sm:px-8 lg:px-10 pt-14 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] gap-10 lg:gap-16 items-start">
            {/* Brand */}
            <a href="#" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: GREEN }}>
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-[#181d27]">
                Voultix <span style={{ color: GREEN }}>AI</span>
              </span>
            </a>

            {/* Quick links */}
            <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-[#535862] lg:justify-center pt-2">
              {[
                { label: "Home", href: "#" },
                ...navLinks.map((l) => ({ label: l.label, href: l.href })),
                { label: "How It Works", href: "#how-we-work" },
              ].map((l) => (
                <a key={l.label} href={l.href} className="hover:text-[#181d27] transition-colors">
                  {l.label}
                </a>
              ))}
            </nav>

            {/* Newsletter */}
            <div className="max-w-xs w-full">
              <div className="text-sm font-bold text-[#181d27]">Stay Connected</div>
              <p className="mt-1.5 text-xs text-[#717680] leading-relaxed">
                Get wealth-building tips and product updates. No spam, ever.
              </p>
              {newsletterDone ? (
                <div className="mt-4 flex items-center gap-2 text-xs font-bold" style={{ color: GREEN }}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>You're subscribed!</span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setNewsletterDone(true);
                  }}
                  className="mt-4 flex items-center gap-2 p-1.5 rounded-full border border-[#e7eaee] bg-[#fafafa]"
                >
                  <input
                    type="email"
                    required
                    placeholder="E-mail"
                    className="flex-1 min-w-0 bg-transparent px-3 text-sm outline-none text-[#181d27] placeholder-[#a2a7b0]"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-transform hover:scale-105"
                    style={{ backgroundColor: GREEN }}
                  >
                    <ArrowRight className="w-4 h-4 text-white" />
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#eef0f3] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-5 text-xs text-[#717680]">
              <button type="button" onClick={onLaunchApp} className="hover:text-[#181d27] font-semibold cursor-pointer">
                Web App (/app)
              </button>
              <button type="button" onClick={onOpenAdmin} className="hover:text-[#181d27] font-semibold cursor-pointer">
                Admin Portal
              </button>
              <button type="button" onClick={onOpenPushManager} className="hover:text-[#181d27] font-semibold cursor-pointer">
                Push Setup
              </button>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs text-[#717680]">Follow Us</span>
              <div className="flex items-center gap-2">
                {[Facebook, Instagram, Linkedin, Youtube].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    aria-label="Social link"
                    className="w-9 h-9 rounded-full border border-[#e7eaee] flex items-center justify-center text-[#535862] hover:text-white hover:border-transparent transition-all"
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = INK)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 text-center sm:text-left text-[11px] text-[#a2a7b0]">
            © {new Date().getFullYear()} Voultix AI. All rights reserved. Built with Gemini
            Multimodal AI. Zero-Trust Security Compliant.
          </div>
        </div>
      </footer>

      {/* ================= FLOATING SCROLL-TOP WIDGET ================= */}
      {showScrollTop && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 animate-in fade-in zoom-in-95 duration-200">
          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#181d27] hover:bg-[#2a3140] text-white border border-white/10 shadow-xl transition-all active:scale-95 cursor-pointer text-xs font-bold"
            title="Scroll to top"
          >
            <ArrowUp className="w-4 h-4" />
            <span className="text-[11px] font-mono">{Math.round(scrollProgress)}%</span>
          </button>
          <button
            type="button"
            onClick={onLaunchApp}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-white text-xs font-bold shadow-xl transition-all active:scale-95 cursor-pointer"
            style={{ backgroundColor: GREEN }}
          >
            <span>Launch App</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ================= FULLSCREEN LIGHTBOX ================= */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#0a0d12]/97 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 animate-fadeIn"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="flex items-center justify-between gap-4 max-w-6xl w-full mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold border border-white/20 bg-white/10 text-white">
                {SHOWCASE_SCREENS[lightboxIndex].tag}
              </span>
              <span className="text-white font-bold text-sm hidden sm:inline truncate max-w-md">
                {SHOWCASE_SCREENS[lightboxIndex].title}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-white/50">
                {lightboxIndex + 1} / {SHOWCASE_SCREENS.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors cursor-pointer"
                title="Close Lightbox (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center max-w-6xl w-full mx-auto my-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex - 1 + SHOWCASE_SCREENS.length) % SHOWCASE_SCREENS.length)
              }
              className="absolute left-1 sm:left-4 z-10 p-2 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 shadow-xl transition-all cursor-pointer backdrop-blur-sm"
              title="Previous screen"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            <img
              src={SHOWCASE_SCREENS[lightboxIndex].image}
              alt={SHOWCASE_SCREENS[lightboxIndex].title}
              className="max-h-[55vh] sm:max-h-[72vh] w-auto max-w-full object-contain rounded-xl border border-white/10 shadow-2xl"
            />

            <button
              type="button"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % SHOWCASE_SCREENS.length)}
              className="absolute right-1 sm:right-4 z-10 p-2 sm:p-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 shadow-xl transition-all cursor-pointer backdrop-blur-sm"
              title="Next screen"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          <div
            className="max-w-6xl w-full mx-auto bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-white/80 text-left">
              <span className="font-bold uppercase mr-2" style={{ color: GREEN }}>
                Prompt:
              </span>
              <span className="italic">"{SHOWCASE_SCREENS[lightboxIndex].prompt}"</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLightboxIndex(null);
                onLaunchApp();
              }}
              className="px-4 py-2 text-white rounded-xl font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer shadow-lg"
              style={{ backgroundColor: GREEN }}
            >
              <span>Launch /app</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ================= 4K VIDEO MODAL ================= */}
      {showVideoModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0a0d12]/97 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 animate-fadeIn"
          onClick={() => setShowVideoModal(false)}
        >
          <div
            className="max-w-5xl w-full bg-[#181d27] rounded-3xl border border-white/10 overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4" style={{ color: GREEN }} />
                <span className="text-white font-bold text-sm">Voultix Production 4K Video Tour</span>
              </div>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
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
