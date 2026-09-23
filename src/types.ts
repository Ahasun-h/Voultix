export type RiskProfile = "Conservative" | "Moderate" | "Aggressive";

export type FinancialGoal =
  | "Wealth Accumulation"
  | "Emergency Fund"
  | "Retirement"
  | "Home Purchase"
  | "Travel & Vacation"
  | "Debt Freedom"
  | "Child Education"
  | "Home Down Payment"
  | "Emergency Shield";

export type InvestmentGoal = FinancialGoal;

export type BudgetCategory =
  | "House Rent"
  | "Electricity & Bills"
  | "Groceries"
  | "Food & Dining"
  | "Travel"
  | "Savings"
  | "Investments"
  | "Shopping"
  | "Entertainment"
  | "Emergency Fund"
  | "Healthcare"
  | "Other";

export interface BudgetItem {
  id: string;
  category: BudgetCategory;
  estimated: number;
  actual: number;
  iconName: string;
  color: string;
  notes?: string;
}

export interface ExpenseRecord {
  id: string;
  date: string; // YYYY-MM-DD
  merchantName: string;
  amount: number;
  category: BudgetCategory;
  paymentMethod: "Credit Card" | "Debit Card" | "Cash" | "UPI / Digital Wallet" | "Net Banking";
  accountId?: string;
  cardId?: string;
  receiptImage?: string;
  items?: { name: string; quantity: number; price: number }[];
  taxAmount?: number;
  notes?: string;
}

export interface BankAccount {
  id: string;
  name: string;
  institution: string;
  type: "Checking" | "Savings" | "Emergency Fund" | "Investment / Demat";
  balance: number;
  accountNumberMask: string;
  color: string;
}

export interface PaymentCard {
  id: string;
  name: string;
  cardType: "Credit" | "Debit";
  network: "Visa" | "Mastercard" | "RuPay" | "Amex";
  cardMask: string;
  currentBalance: number;
  creditLimit?: number;
  dueDate?: string;
  linkedAccountId?: string;
  color: string;
}

export interface BudgetAlert {
  id: string;
  category: BudgetCategory;
  type: "warning" | "danger" | "info";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  excessAmount?: number;
}

export interface FinancialHealthMetrics {
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  totalDebtPayments: number;
  savingsRatio: number; // percentage (e.g. 23.2)
  debtToIncomeRatio: number; // percentage (e.g. 10.8)
  emergencyFundRunwayMonths: number;
  healthScore: number; // 0-100
  scoreRating: "Excellent" | "Good" | "Fair" | "Attention Needed";
}

export type AuthProviderType = "email" | "google" | "apple" | "anonymous" | "demo";

export interface PushNotificationPreferences {
  budgetAlerts: boolean;
  dailyReminder: boolean;
  billDueDates: boolean;
  aiAdvisorTips: boolean;
  salaryCredit: boolean;
}

export interface PushNotificationItem {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  category: "budget" | "salary" | "reminder" | "bill" | "ai";
  url?: string;
  read: boolean;
  actionTaken?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  currency: string;
  currencyConfigured?: boolean;
  biometricRegistered: boolean;
  faceLoginEnrolled?: boolean;
  pin: string;
  riskProfile: RiskProfile;
  goals: FinancialGoal[];
  monthlySalary: number;
  subscriptionTier?: "free" | "pro";
  authProvider?: AuthProviderType;
  pushNotificationEnabled?: boolean;
  notificationPreferences?: PushNotificationPreferences;
}

export interface RebalanceCategoryResult {
  category: BudgetCategory;
  oldEstimated: number;
  newEstimated: number;
  difference: number;
  isUserLocked: boolean;
  rationale: string;
  color?: string;
}

export interface BudgetRebalanceResponse {
  success: boolean;
  updatedCategories: RebalanceCategoryResult[];
  totalBudget: number;
  aiStrategySummary: string;
  fiduciaryRuleApplied: string;
}

export interface InvestmentAdviceResponse {
  strategySummary?: string;
  strategyOverview?: string;
  riskAnalysis?: string;
  riskWarning?: string;
  debtManagementAdvice?: string;
  portfolioAllocation?: {
    assetClass: string;
    percentage: number;
    recommendedMonthlyAmount?: number;
    recommendedSipAmount?: number;
    description?: string;
    examples?: string;
  }[];
  recommendedAllocation?: {
    assetClass: string;
    percentage: number;
    recommendedMonthlyAmount?: number;
    recommendedSipAmount?: number;
    description?: string;
  }[];
  actionSteps?: string[];
  actionableSteps?: string[];
  projectedGrowth?: {
    estimatedAnnualReturn?: number;
    projectedValue3Years?: number;
    projectedValue5Years?: number;
    projectedValue10Years?: number;
    year?: number;
    estimatedTotalValue?: number;
    totalContributed?: number;
  } | {
    year: number;
    estimatedTotalValue: number;
    totalContributed: number;
  }[];
}

export type AiProvider = "gemini" | "openai" | "zai" | "auto";

export interface ApiKeyConfig {
  provider: "gemini" | "openai" | "zai";
  name: string;
  isConfigured: boolean;
  maskedKey: string;
  status: "active" | "missing" | "error";
  lastTested?: string;
  latencyMs?: number;
  model: string;
  baseUrl?: string;
}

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
  fiduciaryStrictness: "strict" | "balanced" | "growth";
  requireBiometricVault: boolean;
  autoLockMinutes: number;
}

export interface ManagedUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "member" | "auditor";
  status: "active" | "suspended";
  monthlySalary: number;
  currency: string;
  biometricRegistered: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  details: string;
  category: "auth" | "api" | "user" | "system";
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

