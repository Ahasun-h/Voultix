import { AdMobConfig, AdMobStats } from "../types";

// Standard Google AdMob Official Sample Ad Unit IDs
export const DEFAULT_ADMOB_CONFIG: AdMobConfig = {
  appId: "ca-app-pub-3940256099942544~3347511713",
  bannerAdUnitId: "ca-app-pub-3940256099942544/6300978111",
  interstitialAdUnitId: "ca-app-pub-3940256099942544/1033173712",
  rewardedAdUnitId: "ca-app-pub-3940256099942544/5224354917",
  nativeAdUnitId: "ca-app-pub-3940256099942544/2247696110",
  testMode: true,
  enabled: true,
  autoShowInterstitialAfterScans: true,
};

const DEFAULT_ADMOB_STATS: AdMobStats = {
  impressions: 48,
  clicks: 6,
  estimatedEarnings: 3.42,
  fillRate: 98.6,
  ecpm: 2.15,
  rewardedCompleted: 12,
};

const ADMOB_CONFIG_KEY = "voultix_admob_config";
const ADMOB_STATS_KEY = "voultix_admob_stats";

// Active listeners for modal ad events
type InterstitialListener = (options: { reason: string; adUnitId?: string }) => void;
type RewardedListener = (options: { rewardTitle: string; onRewardGranted: () => void; adUnitId?: string }) => void;

let interstitialListeners: InterstitialListener[] = [];
let rewardedListeners: RewardedListener[] = [];

export function subscribeInterstitial(listener: InterstitialListener): () => void {
  interstitialListeners.push(listener);
  return () => {
    interstitialListeners = interstitialListeners.filter((l) => l !== listener);
  };
}

export function subscribeRewarded(listener: RewardedListener): () => void {
  rewardedListeners.push(listener);
  return () => {
    rewardedListeners = rewardedListeners.filter((l) => l !== listener);
  };
}

export function triggerInterstitial(reason: string = "User Action Completed"): void {
  const config = getAdMobConfig();
  if (!config.enabled) return;
  interstitialListeners.forEach((listener) =>
    listener({ reason, adUnitId: config.interstitialAdUnitId })
  );
}

export function triggerRewardedAd(rewardTitle: string, onRewardGranted: () => void): void {
  const config = getAdMobConfig();
  if (!config.enabled) {
    // If ads are disabled (e.g. Pro), grant directly
    onRewardGranted();
    return;
  }
  rewardedListeners.forEach((listener) =>
    listener({ rewardTitle, onRewardGranted, adUnitId: config.rewardedAdUnitId })
  );
}

if (typeof window !== "undefined") {
  (window as any).__voultix_triggerInterstitial = triggerInterstitial;
  (window as any).__voultix_triggerRewardedAd = triggerRewardedAd;
}

export function getAdMobConfig(): AdMobConfig {
  try {
    const raw = localStorage.getItem(ADMOB_CONFIG_KEY);
    if (raw) return { ...DEFAULT_ADMOB_CONFIG, ...JSON.parse(raw) };
  } catch (e) {
    console.warn("Could not read AdMob config from storage:", e);
  }
  return DEFAULT_ADMOB_CONFIG;
}

export function saveAdMobConfig(config: AdMobConfig): void {
  try {
    localStorage.setItem(ADMOB_CONFIG_KEY, JSON.stringify(config));
    // Also notify server
    fetch("/api/admob/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    }).catch((e) => console.warn("AdMob server sync notice:", e));
  } catch (e) {
    console.warn("Could not save AdMob config to storage:", e);
  }
}

export function getAdMobStats(): AdMobStats {
  try {
    const raw = localStorage.getItem(ADMOB_STATS_KEY);
    if (raw) return { ...DEFAULT_ADMOB_STATS, ...JSON.parse(raw) };
  } catch (e) {
    console.warn("Could not read AdMob stats from storage:", e);
  }
  return DEFAULT_ADMOB_STATS;
}

export function recordAdImpression(format: "banner" | "interstitial" | "rewarded" | "in-feed"): void {
  const stats = getAdMobStats();
  const cpmRate = format === "rewarded" ? 0.08 : format === "interstitial" ? 0.04 : 0.01;
  const newStats: AdMobStats = {
    ...stats,
    impressions: stats.impressions + 1,
    estimatedEarnings: Number((stats.estimatedEarnings + cpmRate).toFixed(2)),
  };
  try {
    localStorage.setItem(ADMOB_STATS_KEY, JSON.stringify(newStats));
    fetch("/api/admob/impression", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ format }),
    }).catch(() => {});
  } catch (e) {}
}

export function recordAdClick(format: string): void {
  const stats = getAdMobStats();
  const newStats: AdMobStats = {
    ...stats,
    clicks: stats.clicks + 1,
    estimatedEarnings: Number((stats.estimatedEarnings + 0.25).toFixed(2)),
  };
  try {
    localStorage.setItem(ADMOB_STATS_KEY, JSON.stringify(newStats));
    fetch("/api/admob/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ format }),
    }).catch(() => {});
  } catch (e) {}
}

export function recordRewardGranted(): void {
  const stats = getAdMobStats();
  const newStats: AdMobStats = {
    ...stats,
    rewardedCompleted: stats.rewardedCompleted + 1,
    estimatedEarnings: Number((stats.estimatedEarnings + 0.12).toFixed(2)),
  };
  try {
    localStorage.setItem(ADMOB_STATS_KEY, JSON.stringify(newStats));
    fetch("/api/admob/reward", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    }).catch(() => {});
  } catch (e) {}
}
