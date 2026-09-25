import React, { useState, useEffect } from "react";
import { X, Award, CheckCircle2, Sparkles, Gift, Play, Volume2, VolumeX, ExternalLink } from "lucide-react";
import { subscribeRewarded, recordAdImpression, recordAdClick, recordRewardGranted, getAdMobConfig } from "../services/admob";

export const AdMobRewardedAdModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [rewardTitle, setRewardTitle] = useState("Free Pro AI Consultation");
  const [onRewardCallback, setOnRewardCallback] = useState<(() => void) | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(8);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const config = getAdMobConfig();

  const rewardedAd = {
    sponsor: "TradingView Premium",
    title: "Real-Time Technical Charts & Multi-Asset Screener",
    description: "Upgrade your market trading execution with zero-latency data and custom PineScript indicators.",
    cta: "Start 30-Day Trial",
    link: "https://tradingview.com",
    tag: "AdMob Rewarded Partner",
  };

  useEffect(() => {
    const unsubscribe = subscribeRewarded(({ rewardTitle: title, onRewardGranted }) => {
      setRewardTitle(title || "Free Pro AI Consultation");
      setOnRewardCallback(() => onRewardGranted);
      setSecondsRemaining(8);
      setIsCompleted(false);
      setIsOpen(true);
      recordAdImpression("rewarded");
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isOpen || isCompleted) return;
    if (secondsRemaining > 0) {
      const timer = setTimeout(() => {
        setSecondsRemaining((s) => s - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setIsCompleted(true);
      recordRewardGranted();
      if (onRewardCallback) {
        onRewardCallback();
      }
    }
  }, [isOpen, secondsRemaining, isCompleted, onRewardCallback]);

  if (!isOpen) return null;

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleCta = () => {
    recordAdClick("rewarded");
    window.open(rewardedAd.link, "_blank");
  };

  return (
    <div
      id="admob-rewarded-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 backdrop-blur-md animate-fade-in"
    >
      <div
        id="admob-rewarded-card"
        className="w-full max-w-md rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 text-white shadow-2xl border border-indigo-500/40 overflow-hidden relative flex flex-col justify-between"
        style={{ minHeight: "500px" }}
      >
        {/* Top Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded text-[10px] uppercase tracking-wider">
              AdMob Rewarded
            </span>
            {config.testMode && (
              <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-bold border border-amber-400/30 text-[10px]">
                Test Ad
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {isCompleted ? (
              <button
                type="button"
                id="close-admob-rewarded-btn"
                onClick={handleClose}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <span className="text-[11px] font-mono font-bold bg-amber-400/20 text-amber-300 px-2.5 py-1 rounded-full border border-amber-400/30 flex items-center gap-1">
                <span>Reward in {secondsRemaining}s</span>
              </span>
            )}
          </div>
        </div>

        {/* Video / Creative Simulation */}
        <div className="p-6 flex-1 flex flex-col justify-center items-center text-center">
          {!isCompleted ? (
            <>
              {/* Simulated Video Player Box */}
              <div className="w-full h-44 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden mb-4 shadow-inner">
                {/* Simulated playback glow */}
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/20 via-transparent to-amber-500/20 animate-pulse pointer-events-none" />

                <div className="w-12 h-12 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg mb-2">
                  <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                </div>
                <span className="text-xs font-bold text-white tracking-wide">
                  {rewardedAd.sponsor} Sponsored Video
                </span>
                <span className="text-[10px] text-slate-400 font-mono mt-1">
                  Playing AdMob Rewarded Video Ad...
                </span>

                {/* Video scrubber bar */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
                  <div
                    className="bg-amber-400 h-full transition-all duration-1000 ease-linear"
                    style={{ width: `${((8 - secondsRemaining) / 8) * 100}%` }}
                  />
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold mb-2">
                <Gift className="w-3.5 h-3.5 text-amber-300" />
                <span>Unlocking: {rewardTitle}</span>
              </div>

              <h3 className="text-lg font-bold text-white mb-1">
                {rewardedAd.title}
              </h3>
              <p className="text-xs text-slate-300 line-clamp-2 px-2">
                {rewardedAd.description}
              </p>
            </>
          ) : (
            /* Celebration Screen when reward granted */
            <div className="py-6 animate-scale-up">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-500/20 animate-bounce">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Reward Granted!
              </span>
              <h3 className="text-xl font-black text-white mt-1 mb-2">
                {rewardTitle} Unlocked
              </h3>
              <p className="text-xs text-slate-300 max-w-xs mx-auto mb-6">
                Thank you for supporting Voultix sponsors! Your high-token AI audit bonus has been applied.
              </p>
              <button
                type="button"
                id="claim-admob-reward-btn"
                onClick={handleClose}
                className="w-full px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all cursor-pointer"
              >
                Claim Reward & Continue
              </button>
            </div>
          )}
        </div>

        {/* Bottom CTA Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between gap-3 text-xs">
          <div className="text-[10px] text-slate-400 font-mono">
            Slot: #{config.rewardedAdUnitId.slice(-8)}
          </div>
          <button
            type="button"
            onClick={handleCta}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-lg transition-colors cursor-pointer"
          >
            <span>{rewardedAd.cta}</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
