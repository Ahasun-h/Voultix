import React, { useState } from "react";
import { Sparkles, X, ExternalLink, ShieldCheck, Crown } from "lucide-react";

interface AdMobBannerProps {
  userTier?: "free" | "pro";
  onUpgradeClick?: () => void;
  format?: "banner" | "in-feed" | "compact";
  className?: string;
  adSlotId?: string;
}

export const AdMobBanner: React.FC<AdMobBannerProps> = ({
  userTier = "free",
  onUpgradeClick,
  format = "banner",
  className = "",
  adSlotId = "ca-app-pub-3940256099942544/6300978111", // Google AdMob standard test ad unit ID
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [activeAdIndex, setActiveAdIndex] = useState(0);

  // If user is a subscribed pro user, DO NOT SHOW ADS
  if (userTier === "pro" || isDismissed) {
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
    },
    {
      sponsor: "HDFC Tata Neu Infinity",
      headline: "5% Cashback on All UPI & Utility Payments",
      description: "Lifetime free credit card with 8 complimentary domestic airport lounge visits.",
      cta: "Check Eligibility",
      tag: "AdMob Partner",
      iconBg: "bg-rose-600",
      rating: "4.9 ★★★★★",
    },
    {
      sponsor: "Vanguard Total Stock ETF",
      headline: "Automate Your Global Passive Wealth",
      description: "Ultra-low 0.03% expense ratio. Diversify across 3,700+ leading companies.",
      cta: "Explore SIPs",
      tag: "Verified Sponsor",
      iconBg: "bg-emerald-600",
      rating: "4.7 ★★★★★",
    },
  ];

  const currentAd = sampleAds[activeAdIndex % sampleAds.length];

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
            <span className="text-[10px] text-slate-400 font-mono">Slot: #{adSlotId.slice(-6)}</span>
          </div>
          {onUpgradeClick && (
            <button
              onClick={onUpgradeClick}
              className="text-[10px] text-amber-300 hover:text-amber-200 font-bold flex items-center gap-1 transition-colors"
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
            onClick={() => setActiveAdIndex((prev) => prev + 1)}
            className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] rounded-lg shrink-0 transition-colors shadow-2xs"
          >
            {currentAd.cta}
          </button>
        </div>
      </div>
    );
  }

  if (format === "in-feed") {
    return (
      <div
        className={`bg-linear-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-4 border border-slate-700 shadow-sm relative overflow-hidden ${className}`}
      >
        {/* AdMob Attribution Top Header */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-[10px] text-slate-400">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded text-[9px] tracking-wider uppercase">
              AdMob Test Ad
            </span>
            <span className="text-slate-300 font-medium">Google Ad Network Partner</span>
          </div>
          <div className="flex items-center gap-2">
            {onUpgradeClick && (
              <button
                onClick={onUpgradeClick}
                className="text-amber-300 hover:text-amber-200 font-bold flex items-center gap-1 transition-colors"
              >
                <Crown className="w-3 h-3" />
                Upgrade to Pro (Ad-Free)
              </button>
            )}
            <button
              onClick={() => setIsDismissed(true)}
              className="text-slate-400 hover:text-white p-0.5 rounded hover:bg-slate-800"
              title="Hide for this view"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Ad Creative Body */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl ${currentAd.iconBg} flex items-center justify-center text-white font-black text-sm shadow-inner shrink-0`}
            >
              Ad
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-200">{currentAd.sponsor}</span>
                <span className="text-[10px] text-amber-300 font-semibold">{currentAd.rating}</span>
              </div>
              <p className="text-sm font-bold text-white leading-snug">{currentAd.headline}</p>
              <p className="text-xs text-slate-300 line-clamp-1">{currentAd.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              onClick={() => setActiveAdIndex((prev) => prev + 1)}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <span>{currentAd.cta}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Standard Sticky or Floating Bottom / Top Banner (Standard AdMob 320x50 / 728x90)
  return (
    <div
      className={`bg-slate-900 text-white border-t border-slate-700 shadow-xl p-2.5 z-40 transition-all ${className}`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 px-2">
        {/* Left: Ad Label & AdMob Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider">
            AdMob
          </span>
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
            onClick={() => setActiveAdIndex((prev) => prev + 1)}
            className="px-3 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-2xs"
          >
            {currentAd.cta}
          </button>

          {onUpgradeClick && (
            <button
              onClick={onUpgradeClick}
              className="hidden sm:flex items-center gap-1 px-2 py-1 bg-indigo-900/80 hover:bg-indigo-800 text-amber-300 text-xs font-bold rounded-lg border border-indigo-700 transition-colors"
              title="Remove ads and get high-token AI"
            >
              <Crown className="w-3 h-3 text-amber-300" />
              <span>Ad-Free Pro</span>
            </button>
          )}

          <button
            onClick={() => setIsDismissed(true)}
            className="p-1 text-slate-400 hover:text-white rounded-md transition-colors"
            title="Dismiss Ad"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
