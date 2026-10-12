export interface AdMobConfig {
  appId: string;
  bannerAdUnitId: string;
  interstitialAdUnitId: string;
  rewardedAdUnitId: string;
  nativeAdUnitId: string;
  testMode: boolean;
  enabled: boolean;
  autoShowInterstitialAfterScans: boolean;
}

export interface AdMobStats {
  impressions: number;
  clicks: number;
  estimatedEarnings: number;
  fillRate: number;
  ecpm: number;
  rewardedCompleted: number;
}

// Standard Google AdMob Official Sample Ad Unit IDs (iOS & Android Test Units)
export const DEFAULT_ADMOB_CONFIG: AdMobConfig = {
  appId: 'ca-app-pub-3940256099942544~1458783701',
  bannerAdUnitId: 'ca-app-pub-3940256099942544/2934735716',
  interstitialAdUnitId: 'ca-app-pub-3940256099942544/4411468910',
  rewardedAdUnitId: 'ca-app-pub-3940256099942544/1712485313',
  nativeAdUnitId: 'ca-app-pub-3940256099942544/3986624511',
  testMode: true,
  enabled: true,
  autoShowInterstitialAfterScans: true,
};

let currentConfig: AdMobConfig = { ...DEFAULT_ADMOB_CONFIG };

let currentStats: AdMobStats = {
  impressions: 54,
  clicks: 7,
  estimatedEarnings: 4.15,
  fillRate: 99.2,
  ecpm: 2.35,
  rewardedCompleted: 14,
};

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

export function triggerInterstitial(reason: string = 'User Action Completed'): void {
  if (!currentConfig.enabled) return;
  interstitialListeners.forEach((listener) =>
    listener({ reason, adUnitId: currentConfig.interstitialAdUnitId })
  );
}

export function triggerRewardedAd(rewardTitle: string, onRewardGranted: () => void): void {
  if (!currentConfig.enabled) {
    onRewardGranted();
    return;
  }
  rewardedListeners.forEach((listener) =>
    listener({ rewardTitle, onRewardGranted, adUnitId: currentConfig.rewardedAdUnitId })
  );
}

export function getAdMobConfig(): AdMobConfig {
  return currentConfig;
}

export function saveAdMobConfig(config: AdMobConfig): void {
  currentConfig = { ...config };
}

export function getAdMobStats(): AdMobStats {
  return currentStats;
}

export function recordAdImpression(format: string = 'banner'): void {
  currentStats = {
    ...currentStats,
    impressions: currentStats.impressions + 1,
    estimatedEarnings: +(currentStats.estimatedEarnings + 0.015).toFixed(3),
  };
}

export function recordAdClick(format: string = 'banner'): void {
  currentStats = {
    ...currentStats,
    clicks: currentStats.clicks + 1,
    estimatedEarnings: +(currentStats.estimatedEarnings + 0.25).toFixed(3),
  };
}

export function recordRewardGranted(): void {
  currentStats = {
    ...currentStats,
    rewardedCompleted: currentStats.rewardedCompleted + 1,
    estimatedEarnings: +(currentStats.estimatedEarnings + 0.12).toFixed(3),
  };
}
