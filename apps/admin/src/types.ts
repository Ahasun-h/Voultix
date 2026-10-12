export type AiProvider = 'gemini' | 'openai' | 'zai' | 'auto';

export interface AdminSystemSettings {
  defaultCurrency: string;
  activeAiProvider: AiProvider;
  geminiModel: string;
  openaiModel: string;
  zaiModel: string;
  zaiBaseUrl: string;
  warningThresholdPercent: number;
  dangerThresholdPercent: number;
  tourBudgetCapAlert: number;
  fiduciaryStrictness: 'strict' | 'balanced' | 'growth';
  requireBiometricVault: boolean;
  autoLockMinutes: number;
}

export interface ManagedUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'member' | 'auditor';
  status: 'active' | 'suspended';
  monthlySalary: number;
  currency: string;
  biometricRegistered: boolean;
  subscriptionTier?: 'free' | 'pro';
  billingCycle?: 'monthly' | 'annual';
  createdAt: string;
  lastLogin?: string;
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  details: string;
  category: 'auth' | 'api' | 'user' | 'system' | 'subscription';
}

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

export interface ServerHealthInfo {
  status: 'healthy' | 'degraded' | 'offline';
  uptimeSeconds: number;
  uptimeFormatted: string;
  nodeVersion: string;
  platform: string;
  memory: {
    heapUsedMB: number;
    heapTotalMB: number;
    rssMB: number;
  };
  apiLatencies: {
    gemini?: number;
    openai?: number;
    zai?: number;
  };
  totalUsers: number;
  activeSubscriptions: number;
  timestamp: string;
}
