import React, { useState, useEffect } from "react";
import { X, Volume2, VolumeX, ExternalLink, ShieldCheck, Sparkles, AlertCircle } from "lucide-react";
import { subscribeInterstitial, recordAdImpression, recordAdClick, getAdMobConfig } from "../services/admob";

export const AdMobInterstitialModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [triggerReason, setTriggerReason] = useState("Activity Completed");
  const [countdown, setCountdown] = useState(5);
  const [canSkip, setCanSkip] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const config = getAdMobConfig();

  const interstitialAds = [
    {
      sponsor: "Interactive Brokers Global",
      title: "Trade Global Stocks, ETFs & Options with Low Margin",
      subtitle: "Institutional grade trading tools on PC & Mobile with 4.83% USD cash yield.",
      cta: "Open Account",
      link: "https://interactivebrokers.com",
      gradient: "from-blue-900 via-indigo-950 to-slate-950",
      rating: "4.9 ★★★★★ (120k+ reviews)",
      category: "Fintech & Investing",
    },
    {
      sponsor: "Amex Platinum Smart Card",
      title: "Unlock ₹45,000 Annual Luxury Travel Privileges",
      subtitle: "Unlimited Centurion airport lounge access, 5X rewards on flights, and zero forex fee.",
      cta: "Apply with 1-Click",
      link: "https://americanexpress.com",
      gradient: "from-slate-900 via-zinc-900 to-indigo-950",
      rating: "4.8 ★★★★★ (85k+ reviews)",
      category: "Premium Banking",
    },
  ];

  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const activeAd = interstitialAds[currentAdIndex % interstitialAds.length];

  useEffect(() => {
    const unsubscribe = subscribeInterstitial(({ reason }) => {
      setTriggerReason(reason);
      setCountdown(5);
      setCanSkip(false);
      setCurrentAdIndex((prev) => prev + 1);
      setIsOpen(true);
      recordAdImpression("interstitial");
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown((c) => c - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setCanSkip(true);
    }
  }, [isOpen, countdown]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleCtaClick = () => {
    recordAdClick("interstitial");
    setIsOpen(false);
  };

  return (
    <div
      id="admob-interstitial-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fade-in"
    >
      <div
        id="admob-interstitial-card"
        className={`w-full max-w-lg rounded-3xl bg-gradient-to-b ${activeAd.gradient} text-white shadow-2xl border border-slate-700/80 overflow-hidden relative flex flex-col justify-between`}
        style={{ minHeight: "480px" }}
      >
        {/* Top AdMob Meta Header */}
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
              AdMob
            </span>
            {config.testMode && (
              <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-bold border border-amber-400/30 text-[10px]">
                Google Test Interstitial
              </span>
            )}
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
              Unit: #{config.interstitialAdUnitId.slice(-8)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {canSkip ? (
              <button
                type="button"
                id="close-admob-interstitial-btn"
                onClick={handleClose}
                className="flex items-center gap-1 px-3 py-1 bg-white/20 hover:bg-white/30 text-white font-bold text-xs rounded-full transition-colors cursor-pointer"
              >
                <span>Close</span>
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="text-[11px] font-mono font-bold bg-slate-800/90 text-amber-300 px-2.5 py-1 rounded-full border border-amber-400/20">
                Reward in {countdown}s
              </span>
            )}
          </div>
        </div>

        {/* Video / Creative Showcase Mockup */}
        <div className="p-6 sm:p-8 flex-1 flex flex-col justify-center items-center text-center">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center font-black text-2xl shadow-xl shadow-amber-400/20 mb-4 animate-bounce">
            AD
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{activeAd.category}</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black font-display tracking-tight text-white mb-2 leading-tight">
            {activeAd.title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 max-w-sm mb-4">
            {activeAd.subtitle}
          </p>

          <div className="text-xs text-amber-300 font-semibold mb-6">
            {activeAd.sponsor} • {activeAd.rating}
          </div>

          {/* Progress bar */}
          <div className="w-full max-w-xs bg-slate-800 h-1.5 rounded-full overflow-hidden mb-2">
            <div
              className="bg-amber-400 h-full transition-all duration-1000 ease-linear rounded-full"
              style={{ width: `${((5 - countdown) / 5) * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-500">
            Ad completed after {triggerReason}
          </span>
        </div>

        {/* Bottom CTA Bar */}
        <div className="p-4 sm:p-5 border-t border-slate-800/80 bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Google AdMob Verified Partner</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {canSkip && (
              <button
                type="button"
                onClick={handleClose}
                className="w-full sm:w-auto px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Skip Ad
              </button>
            )}
            <button
              type="button"
              id="admob-interstitial-cta-btn"
              onClick={handleCtaClick}
              className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-xs font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>{activeAd.cta}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
