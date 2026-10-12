import React, { useState, useEffect } from "react";
import { Sparkles, X, ExternalLink, ShieldCheck, Crown, Info } from "lucide-react";
import { getAdMobConfig, recordAdImpression, recordAdClick } from "../services/admob";

interface AdMobBannerProps {
  userTier?: "free" | "pro";
  onUpgradeClick?: () => void;
  format?: "banner" | "in-feed" | "compact" | "rectangle";
  className?: string;
  adSlotId?: string;
}

export const AdMobBanner: React.FC<AdMobBannerProps> = ({
  userTier = "free",
  onUpgradeClick,
  format = "banner",
  className = "",
  adSlotId,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [activeAdIndex, setActiveAdIndex] = useState(0);
  const config = getAdMobConfig();

  const slotId = adSlotId || config.bannerAdUnitId;

  // Record impression on mount
  useEffect(() => {
    if (userTier !== "pro" && config.enabled && !isDismissed) {
      recordAdImpression(format === "in-feed" ? "in-feed" : "banner");
    }
  }, [userTier, config.enabled, isDismissed, format]);

  // If user is a subscribed pro user or ads are disabled, DO NOT SHOW ADS
  if (userTier === "pro" || !config.enabled || isDismissed) {
    return null;
  }

  const sampleAds = [
    {
      sponsor: "Zerodha & Groww",
      headline: "Zero-Brokerage Demat & SIP Investing",
      description: "Invest in direct Mutual Funds with 0% commission and flat ₹20 F&O trades.",
      cta: "Open Account",
      tag: "Sponsored",
      iconBg: "bg-blue-600",
      rating: "4.8 ★★★★★",
      link: "https://zerodha.com",
    },
    {
      sponsor: "HDFC Tata Neu Infinity",
      headline: "5% Cashback on All UPI & Utility Payments",
      description: "Lifetime free credit card with 8 complimentary domestic airport lounge visits.",
      cta: "Check Eligibility",
      tag: "AdMob Partner",
      iconBg: "bg-rose-600",
      rating: "4.9 ★★★★★",
      link: "https://hdfcbank.com",
    },
    {
      sponsor: "Vanguard Total Stock ETF",
      headline: "Automate Your Global Passive Wealth",
      description: "Ultra-low 0.03% expense ratio. Diversify across 3,700+ leading global companies.",
      cta: "Explore SIPs",
      tag: "Verified Sponsor",
      iconBg: "bg-emerald-600",
      rating: "4.7 ★★★★★",
      link: "https://vanguard.com",
    },
    {
      sponsor: "CRED Smart Liquidity",
      headline: "Track All Credit Cards & Earn 2% Rewards",
      description: "Pay credit card bills on time and protect your CIBIL score with instant alerts.",
      cta: "Download App",
      tag: "AdMob Verified",
      iconBg: "bg-indigo-600",
      rating: "4.8 ★★★★★",
      link: "https://cred.club",
    },
  ];

  const currentAd = sampleAds[activeAdIndex % sampleAds.length];

  const handleAdClick = () => {
    recordAdClick(format);
    setActiveAdIndex((prev) => prev + 1);
  };

  // FORMAT 1: Compact inline pill (for drawers, headers, and toolbars)
  if (format === "compact") {
    return (
      <div
        className={`bg-slate-900 text-white rounded-xl p-3 border border-slate-700 shadow-md relative overflow-hidden ${className}`}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-amber-400 text-slate-950 rounded tracking-wider">
              AdMob
            </span>
            {config.testMode && (
              <span className="text-[9px] font-bold px-1 bg-slate-800 text-amber-300 rounded border border-amber-400/30">
                Test Ad
              </span>
            )}
            <span className="text-[10px] text-slate-400 font-mono">Slot: #{slotId.slice(-6)}</span>
          </div>
          {onUpgradeClick && (
            <button
              onClick={onUpgradeClick}
              className="text-[10px] text-amber-300 hover:text-amber-200 font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Crown className="w-3 h-3" />
              Remove Ads
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">{currentAd.headline}</p>
            <p className="text-[11px] text-slate-300 truncate">{currentAd.sponsor} • {currentAd.rating}</p>
          </div>
          <button
            onClick={handleAdClick}
            className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] rounded-lg shrink-0 transition-colors shadow-2xs cursor-pointer"
          >
            {currentAd.cta}
          </button>
        </div>
      </div>
    );
  }

  // FORMAT 2: 300x250 Medium Rectangle (for sidebars and analytical cards)
  if (format === "rectangle") {
    return (
      <div
        className={`bg-gradient-to-b from-slate-900 to-slate-950 text-white rounded-2xl p-5 border border-slate-800 shadow-md relative overflow-hidden flex flex-col justify-between ${className}`}
      >
        {/* AdMob Top Attribution */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 text-[10px] text-slate-400">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider">
              AdMob
            </span>
            {config.testMode && (
              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 font-bold border border-amber-400/30 text-[9px]">
                Google Test Ad
              </span>
            )}
          </div>
          <button
            onClick={() => setIsDismissed(true)}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-white/10"
            title="Dismiss ad"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="py-4 text-center">
          <div className={`w-12 h-12 mx-auto rounded-2xl ${currentAd.iconBg} flex items-center justify-center text-white font-black text-lg mb-3 shadow-lg`}>
            AD
          </div>
          <span className="text-[11px] text-amber-300 font-bold uppercase tracking-wider">{currentAd.sponsor}</span>
          <h4 className="text-base font-extrabold text-white mt-1 leading-snug">{currentAd.headline}</h4>
          <p className="text-xs text-slate-300 mt-2 line-clamp-2 px-2">{currentAd.description}</p>
        </div>

        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <span className="text-[10px] text-slate-400 font-mono">Unit: {slotId.slice(-10)}</span>
          <button
            onClick={handleAdClick}
            className="px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>{currentAd.cta}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // FORMAT 3: Native In-Feed Card (Blended seamlessly into transaction feeds)
  if (format === "in-feed") {
    return (
      <div
        className={`bg-gradient-to-r from-slate-900 via-slate-850 to-indigo-950 text-white rounded-2xl p-4 sm:p-5 border border-slate-700/80 shadow-xs relative overflow-hidden ${className}`}
      >
        {/* AdMob Attribution Top Header */}
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-800 text-[10px] text-slate-400">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded text-[9px] tracking-wider uppercase">
              AdMob
            </span>
            {config.testMode && (
              <span className="bg-slate-800 text-amber-300 font-bold px-1.5 py-0.5 rounded text-[9px] border border-amber-400/30">
                Test Ad
              </span>
            )}
            <span className="text-slate-300 font-medium hidden sm:inline">Google Ad Network Sponsored Partner</span>
          </div>
          <div className="flex items-center gap-2">
            {onUpgradeClick && (
              <button
                onClick={onUpgradeClick}
                className="text-amber-300 hover:text-amber-200 font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Crown className="w-3 h-3" />
                <span>Ad-Free Pro</span>
              </button>
            )}
            <button
              onClick={() => setIsDismissed(true)}
              className="text-slate-400 hover:text-white p-0.5 rounded hover:bg-slate-800 cursor-pointer"
              title="Hide for this session"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Ad Creative Body */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-11 h-11 rounded-2xl ${currentAd.iconBg} flex items-center justify-center text-white font-black text-sm shadow-md shrink-0`}
            >
              Ad
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-200">{currentAd.sponsor}</span>
                <span className="text-[10px] text-amber-300 font-semibold">{currentAd.rating}</span>
                <span className="text-[9px] text-slate-400 font-mono">Unit: {slotId.slice(-8)}</span>
              </div>
              <p className="text-sm font-bold text-white leading-snug">{currentAd.headline}</p>
              <p className="text-xs text-slate-300 line-clamp-1">{currentAd.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              onClick={handleAdClick}
              className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>{currentAd.cta}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // FORMAT 4: Standard Sticky Bottom Banner (Standard 320x50 on Mobile, 728x90 on Desktop)
  return (
    <div
      className={`bg-slate-900 text-white border-t border-slate-700 shadow-2xl p-2.5 z-40 transition-all ${className}`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 px-2">
        {/* Left: Ad Label & AdMob Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider">
            AdMob
          </span>
          {config.testMode && (
            <span className="bg-slate-800 text-amber-300 font-bold px-1.5 py-0.5 rounded text-[9px] border border-amber-400/30 hidden xs:inline">
              Test Ad
            </span>
          )}
          <span className="text-[11px] text-slate-400 hidden sm:inline">Google Ad Network</span>
        </div>

        {/* Center: Ad Copy */}
        <div className="flex-1 min-w-0 text-center sm:text-left flex items-center gap-2 justify-center sm:justify-start">
          <span className="text-xs font-bold text-white truncate max-w-xs sm:max-w-md">
            {currentAd.headline}
          </span>
          <span className="text-xs text-slate-400 hidden md:inline truncate max-w-sm">
            — {currentAd.description}
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleAdClick}
            className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl transition-colors shadow-2xs cursor-pointer flex items-center gap-1"
          >
            <span>{currentAd.cta}</span>
            <ExternalLink className="w-3 h-3" />
          </button>

          {onUpgradeClick && (
            <button
              onClick={onUpgradeClick}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 bg-indigo-900/80 hover:bg-indigo-800 text-amber-300 text-xs font-bold rounded-xl border border-indigo-700 transition-colors cursor-pointer"
              title="Remove ads and get high-token AI"
            >
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              <span>Ad-Free Pro</span>
            </button>
          )}

          <button
            onClick={() => setIsDismissed(true)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            title="Dismiss Ad"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
