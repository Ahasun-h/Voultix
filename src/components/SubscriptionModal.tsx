import React, { useState } from "react";
import { Crown, Check, X, Sparkles, Shield, Zap, Ban, ArrowRight } from "lucide-react";
import { UserProfile } from "../types";

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onUpdateSubscription: (tier: "free" | "pro") => Promise<void> | void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onUpdateSubscription,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const currentTier = userProfile.subscriptionTier || "free";
  const isPro = currentTier === "pro";

  if (!isOpen) return null;

  const handleSelectTier = async (tier: "free" | "pro") => {
    setIsProcessing(true);
    try {
      await onUpdateSubscription(tier);
      setTimeout(() => {
        setIsProcessing(false);
        onClose();
      }, 400);
    } catch (e) {
      console.error(e);
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden relative max-h-[90dvh] flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 sm:p-6 relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 p-1.5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 bg-amber-400/20 text-amber-300 rounded-xl border border-amber-400/30">
              <Crown className="w-5 h-5 text-amber-400" />
            </span>
            <span className="text-xs font-black uppercase tracking-wider text-amber-400">
              Voultix Membership Plans
            </span>
          </div>

          <h2 className="text-lg sm:text-2xl font-black font-display text-white pr-6">
            Choose Your Financial Intelligence Tier
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-lg">
            Upgrade to Pro for an ad-free experience, high-token AI financial advisor, and deep spending distribution analysis.
          </p>
        </div>

        {/* Comparison Cards */}
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto flex-1">
          {/* Free Tier Card */}
          <div
            className={`rounded-2xl p-5 border transition-all flex flex-col justify-between ${
              !isPro
                ? "border-slate-400 bg-slate-50 ring-2 ring-slate-400"
                : "border-slate-200 bg-white opacity-80 hover:opacity-100"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-base text-slate-900">Free Tier</h3>
                {!isPro && (
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-200 text-slate-700 rounded-full">
                    Current Plan
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-2xl font-black text-slate-900">$0</span>
                <span className="text-xs text-slate-500">/ forever free</span>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Low Token AI Chat</strong>: Standard 220 token answers (concise summary)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-4 h-4 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                    Ad
                  </div>
                  <span>
                    <strong>Google AdMob Ads</strong>: Contains sponsored ad banners
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>Standard expense tracking & basic distribution</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>Local & Firestore cloud sync</span>
                </li>
              </ul>
            </div>

            <button
              disabled={!isPro || isProcessing}
              onClick={() => handleSelectTier("free")}
              className={`mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
                !isPro
                  ? "bg-slate-200 text-slate-500 cursor-default"
                  : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {!isPro ? "Active Plan" : "Switch to Free Plan"}
            </button>
          </div>

          {/* Pro Tier Card */}
          <div
            className={`rounded-2xl p-5 border transition-all flex flex-col justify-between relative overflow-hidden ${
              isPro
                ? "border-amber-400 bg-amber-50/40 ring-2 ring-amber-400 shadow-md"
                : "border-indigo-200 bg-gradient-to-b from-indigo-50/50 to-white shadow-sm hover:border-indigo-300"
            }`}
          >
            {/* Best Value Badge */}
            <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-[9px] uppercase tracking-wider px-3 py-1 rounded-bl-xl shadow-xs">
              Recommended
            </div>

            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Crown className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-base text-slate-900">Voultix Pro</h3>
                {isPro && (
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-200 text-amber-900 rounded-full">
                    Active VIP
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-1.5 mb-4">
                <span className="text-3xl font-black text-slate-900">$5</span>
                <span className="text-xs text-slate-500 font-semibold">/ month ($50/year)</span>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <Ban className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-semibold text-emerald-900">
                    <strong>100% Ad-Free</strong>: All Google AdMob banners removed
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Unlimited Gemini 2.5 Flash OCR</strong>: Sub-second receipt parsing
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>High Token AI Advisor</strong>: 2,048 Tokens for fiduciary roadmaps & rebalancing
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Cross-Platform License</strong>: Unlocks on Web, iOS, and Android
                  </span>
                </li>
              </ul>
            </div>

            <button
              disabled={isPro || isProcessing}
              onClick={() => handleSelectTier("pro")}
              className={`mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm ${
                isPro
                  ? "bg-amber-400 text-slate-950 font-black cursor-default"
                  : "bg-slate-900 hover:bg-slate-800 text-white"
              }`}
            >
              {isPro ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Pro Plan Active</span>
                </>
              ) : (
                <>
                  <Crown className="w-4 h-4 text-amber-400" />
                  <span>{isProcessing ? "Activating..." : "Upgrade to Pro (Instant)"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer Note */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>Toggle anytime to test Free (AdMob + Low Token) vs Pro (Ad-Free + High Token)</span>
          <button onClick={onClose} className="text-slate-700 hover:text-slate-900 font-semibold">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
