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

export type TransactionType = "expense" | "cash_withdrawal" | "credit_card_payment" | "loan_payment";

export interface ExpenseRecord {
  id: string;
  date: string; // YYYY-MM-DD
  merchantName: string;
  amount: number;
  category: BudgetCategory;
  paymentMethod: "Credit Card" | "Debit Card" | "Cash" | "UPI / Digital Wallet" | "Net Banking";
  transactionType?: TransactionType;
  accountId?: string;
  cardId?: string;
  targetCardId?: string;
  loanName?: string;
  receiptImage?: string;
  items?: { name: string; quantity: number; price: number }[];
  taxAmount?: number;
  notes?: string;
}

export type OcrTransactionType = "expense" | "income" | "unknown";

export interface OcrDraftRecord {
  id: string;
  createdAt: string; // ISO string
  documentImage?: string;
  transactionType: OcrTransactionType;
  merchantOrSource: string;
  amount: number;
  taxAmount?: number;
  date: string; // YYYY-MM-DD
  category: BudgetCategory | IncomeCategory | "Undecided" | "Other" | string;
  paymentMethod?: string;
  paymentAccountId?: string;
  depositAccountId?: string;
  items?: { name: string; quantity: number; price: number }[];
  notes?: string;
  confidence: number;
  isDecided: boolean;
  unresolvedFields: string[]; // e.g. ["category", "amount", "transactionType", "merchantOrSource"]
  decisionReason?: string;
  status: "draft" | "resolved";
}

export interface BudgetTransferRecord {
  id: string;
  timestamp: string;
  sourceCategory: BudgetCategory;
  destinationCategory: BudgetCategory;
  amount: number;
  rationale?: string;
  isAiRecommended?: boolean;
}

export interface MonthEndSweepRecord {
  id: string;
  date?: string;
  timestamp?: string;
  totalUnspentSurplus?: number;
  sweepAmount: number;
  totalSweptAmount?: number;
  destinationType: "savings" | "debt_payoff" | "rollover";
  targetType?: "savings" | "debt" | "custom";
  destinationId?: string;
  destinationName?: string;
  destinationDetails?: string;
  surplusCategories?: { category: string; unspentAmount: number }[];
  notes?: string;
}

export interface BankAccount {
  id: string;
  name: string;
  institution: string;
  bankName?: string;
  type: "Checking" | "Savings" | "Emergency Fund" | "Investment / Demat" | "Digital Wallet";
  balance: number;
  accountNumberMask: string;
  accountNumber?: string;
  color: string;
}

// Popular digital payment / MFS wallet providers (South Asia + global)
export const WALLET_PROVIDERS = [
  { name: "bKash", phoneBased: true },
  { name: "Nagad", phoneBased: true },
  { name: "Rocket", phoneBased: true },
  { name: "Upay", phoneBased: true },
  { name: "Google Pay", phoneBased: true },
  { name: "PhonePe", phoneBased: true },
  { name: "Paytm", phoneBased: true },
  { name: "Amazon Pay", phoneBased: false },
  { name: "Apple Pay", phoneBased: false },
  { name: "PayPal", phoneBased: false },
] as const;

export interface PaymentCard {
  id: string;
  name: string;
  cardType: "Credit" | "Debit";
  type?: "credit" | "debit";
  bank?: string;
  network: "Visa" | "Mastercard" | "RuPay" | "Amex";
  cardMask: string;
  last4?: string;
  currentBalance: number;
  creditLimit?: number;
  statementBalance?: number;
  minimumPaymentDue?: number;
  apr?: number;
  dueDate?: string;
  linkedAccountId?: string;
  color: string;
}

export type IncomeCategory =
  | "Salary"
  | "Freelance"
  | "Business"
  | "Investments"
  | "Rental"
  | "Side Hustle"
  | "Gifts"
  | "Other";

export type IncomeFrequency =
  | "Monthly"
  | "Bi-Weekly"
  | "Weekly"
  | "One-Time"
  | "Quarterly"
  | "Annual";

export interface IncomeRecord {
  id: string;
  sourceName: string;
  amount: number;
  date: string; // YYYY-MM-DD
  frequency: IncomeFrequency;
  category: IncomeCategory;
  destinationAccountId?: string;
  isRecurring: boolean;
  notes?: string;
  receivedDate?: string;
}

export type LoanType =
  | "Home Loan"
  | "Personal Loan"
  | "Auto / Car Loan"
  | "Education Loan"
  | "Business Loan"
  | "Mortgage"
  | "Other";

export interface BankLoan {
  id: string;
  loanName: string;
  lender: string;
  loanType: LoanType;
  principalAmount: number;
  outstandingBalance: number;
  interestRate: number; // Annual interest % (APR)
  monthlyEmi: number;
  tenureMonthsRemaining: number;
  totalTenureMonths?: number;
  startDate: string;
  nextDueDate: string;
  linkedAccountId?: string;
  color: string;
  status: "Active" | "Paid Off";
  notes?: string;
}

export type BorrowerRelationship =
  | "Friend"
  | "Family"
  | "Colleague"
  | "Client"
  | "Other";

export interface LentRepayment {
  id: string;
  amount: number;
  date: string;
  destinationAccountId?: string;
  notes?: string;
}

export interface MoneyLentRecord {
  id: string;
  borrowerName: string;
  relationship?: BorrowerRelationship;
  contactInfo?: string;
  amountLent: number;
  amountRepaid: number;
  remainingBalance: number;
  dateLent: string;
  expectedReturnDate: string;
  sourceAccountId?: string;
  status: "Active" | "Partially Repaid" | "Settled" | "Overdue";
  notes?: string;
  repayments?: LentRepayment[];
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
  totalMoneyLentReceivable?: number;
  totalBankLoansDebt?: number;
  totalCreditCardDebt?: number;
  totalBankBalances?: number;
  netWorth?: number;
  dailySafeToSpend?: number;
}

export type AuthProviderType = "email" | "google" | "apple" | "anonymous" | "demo" | "local";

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
  language?: string;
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

// ==========================================
// PERSONALIZED EXPENSE ADVICE & DIAGNOSTICS
// ==========================================
export interface CategoryExpenseDiagnostic {
  category: BudgetCategory | string;
  actualSpent: number;
  budgetLimit: number;
  variance: number; // positive = under limit, negative = over limit
  percentageOfIncome: number;
  percentageOfTotalExpense: number;
  status: "Critical Overspend" | "Warning Near Cap" | "Healthy" | "Under Budget";
  diagnosticReason: string;
  actionableRecommendation: string;
  recommendedCutbackAmount: number;
}

export interface SpendingLeak {
  id: string;
  title: string;
  category: string;
  description: string;
  estimatedMonthlyDrain: number;
  urgency: "high" | "medium" | "low";
  fixAction: string;
}

export interface LoanExpenseImpact {
  totalMonthlyEmi: number;
  totalOutstandingDebt: number;
  emiToIncomePercentage: number;
  totalCreditCardDebt: number;
  debtBurdenLevel: "Minimal" | "Manageable" | "High Strain" | "Critical Alert";
  strategicAdvice: string;
  payoffStrategy: "Avalanche (High Interest First)" | "Snowball (Lowest Balance First)" | "Balanced Amortization" | "Debt-Free / N/A";
  monthlyCashFlowFreeUpOpportunity: number;
}

export interface ActionPlanStep {
  priority: number;
  action: string;
  category: string;
  impact: string;
  potentialMonthlySavings: number;
  timeline: string;
}

export interface PersonalizedExpenseAdvice {
  overallScore: number; // 0 - 100
  overallRating: "Critical Overhaul Needed" | "High Expense Burden" | "Fair Control" | "Excellent Financial Discipline" | "Fresh Start";
  generatedAt: string;
  engineUsed: string;
  currency: string;
  summary: string;
  executiveDiagnosis: {
    monthlyIncome: number;
    totalExpenses: number;
    totalLoanEmis: number;
    expenseToIncomeRatio: number;
    debtToIncomeRatio: number;
    discretionaryFreeCashFlow: number;
    safeDailySpend: number;
    projectedMonthlySavings: number;
    projectedAnnualSavings: number;
  };
  categoryDiagnostics: CategoryExpenseDiagnostic[];
  spendingLeaks: SpendingLeak[];
  loanDebtImpact: LoanExpenseImpact;
  actionPlan: ActionPlanStep[];
}

// ==========================================
// RECURRING TRANSACTIONS & AUTOMATED RULES
// ==========================================
export type RecurringFrequency = "monthly" | "weekly" | "bi-weekly" | "daily" | "yearly";
export type RecurringRuleType = "expense" | "income";

export interface RecurringTransactionRule {
  id: string;
  name: string;
  type: RecurringRuleType;
  amount: number;
  category: BudgetCategory | IncomeCategory | string;
  frequency: RecurringFrequency;
  
  // Specific scheduling parameters
  // For monthly: day of month (1-31, or 0 / 32 for last day of month)
  dayOfMonth?: number;
  // For weekly: day of week (0 = Sunday, 1 = Monday, 2 = Tuesday, 3 = Wednesday, 4 = Thursday, 5 = Friday, 6 = Saturday)
  dayOfWeek?: number;

  startDate: string; // YYYY-MM-DD
  endDate?: string;  // Optional end date YYYY-MM-DD
  
  paymentMethod?: "Credit Card" | "Debit Card" | "Cash" | "UPI / Digital Wallet" | "Net Banking";
  accountId?: string; // Target deposit account for income, or source withdrawal account for expense
  cardId?: string;    // Linked payment card
  
  isActive: boolean;  // Active vs Paused rule
  autoLog: boolean;   // If true, automatically logs in the ledger when the date arrives

  lastLoggedDate?: string; // YYYY-MM-DD of the most recent execution
  nextDueDate: string;     // YYYY-MM-DD of the next upcoming scheduled execution
  
  notes?: string;
  totalLoggedCount: number;
  createdAt: string;
}

export interface RecurringExecutionRecord {
  id: string;
  ruleId: string;
  ruleName: string;
  type: RecurringRuleType;
  amount: number;
  category: string;
  executedDate: string; // YYYY-MM-DD
  timestamp: string;    // ISO timestamp
  createdRecordId: string; // id of created ExpenseRecord or IncomeRecord
  status: "auto_logged" | "manual_logged" | "failed";
  notes?: string;
}

export * from "./finance";
export * from "./initialData";



