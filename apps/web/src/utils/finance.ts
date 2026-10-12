import {
  BudgetItem,
  BudgetCategory,
  ExpenseRecord,
  FinancialHealthMetrics,
  PaymentCard,
  BankAccount,
  BankLoan,
  MoneyLentRecord,
  IncomeRecord,
} from "../types";

/**
 * Fiduciary dynamic budget distribution percentages derived from salary
 */
export const DEFAULT_BUDGET_WEIGHTS: Record<BudgetCategory, number> = {
  "House Rent": 0.23,         // 23%
  "Electricity & Bills": 0.05,// 5%
  "Groceries": 0.08,          // 8%
  "Healthcare": 0.04,         // 4%
  "Food & Dining": 0.08,      // 8%
  "Travel": 0.07,             // 7%
  "Shopping": 0.06,           // 6%
  "Entertainment": 0.04,      // 4%
  "Investments": 0.15,        // 15%
  "Savings": 0.10,            // 10%
  "Emergency Fund": 0.08,     // 8%
  "Other": 0.02,              // 2%
};

/**
 * Dynamically computes a balanced fiduciary budget based on the user's monthly salary.
 * Scales existing categories proportionally or creates balanced baseline categories.
 */
export function generateDynamicBudgetFromSalary(
  salary: number,
  existingItems?: BudgetItem[]
): BudgetItem[] {
  const safeSalary = Math.max(1000, salary);

  if (existingItems && existingItems.length > 0) {
    const currentTotalEstimated = existingItems.reduce((acc, item) => acc + item.estimated, 0);
    const scaleRatio = currentTotalEstimated > 0 ? safeSalary / currentTotalEstimated : 1;

    return existingItems.map((item) => ({
      ...item,
      estimated: Math.max(200, Math.round(item.estimated * scaleRatio)),
    }));
  }

  // Baseline items if starting clean
  const categories: { cat: BudgetCategory; icon: string; color: string; notes: string }[] = [
    { cat: "House Rent", icon: "Home", color: "#6366f1", notes: "Monthly accommodation" },
    { cat: "Electricity & Bills", icon: "Zap", color: "#f59e0b", notes: "Power & utilities" },
    { cat: "Groceries", icon: "ShoppingCart", color: "#10b981", notes: "Household food & supplies" },
    { cat: "Food & Dining", icon: "Utensils", color: "#f43f5e", notes: "Dining & delivery" },
    { cat: "Travel", icon: "Car", color: "#0ea5e9", notes: "Transit & commute" },
    { cat: "Shopping", icon: "ShoppingBag", color: "#8b5cf6", notes: "Apparel & electronics" },
    { cat: "Entertainment", icon: "Film", color: "#ec4899", notes: "Leisure & hobbies" },
    { cat: "Healthcare", icon: "HeartPulse", color: "#ef4444", notes: "Medical & wellness" },
    { cat: "Investments", icon: "TrendingUp", color: "#8b5cf6", notes: "Equities, SIPs & Mutual Funds" },
    { cat: "Savings", icon: "PiggyBank", color: "#14b8a6", notes: "High-yield bank deposits" },
    { cat: "Emergency Fund", icon: "Shield", color: "#059669", notes: "Liquid rainy-day reserves" },
  ];

  return categories.map((c, index) => {
    const weight = DEFAULT_BUDGET_WEIGHTS[c.cat] || 0.05;
    const estimated = Math.max(500, Math.round(safeSalary * weight));
    return {
      id: `b-dyn-${index + 1}`,
      category: c.cat,
      estimated,
      actual: 0,
      iconName: c.icon,
      color: c.color,
      notes: c.notes,
    };
  });
}

/**
 * AI-driven recommendation logic to identify the best category to take money from.
 * Prioritizes discretionary, low-utilization categories with ample surplus.
 */
export function recommendBestCategoryToTakeFrom(
  budgetItems: BudgetItem[],
  deficitNeeded: number,
  excludeCategory?: BudgetCategory
): {
  bestCategory: BudgetCategory;
  availableSurplus: number;
  utilizationPercent: number;
  rationale: string;
} | null {
  const priorityOrder: Record<string, number> = {
    Entertainment: 100,
    Shopping: 90,
    "Food & Dining": 80,
    Travel: 70,
    Other: 60,
    "Electricity & Bills": 30,
    Groceries: 20,
    "House Rent": 10,
    Investments: 5,
    Savings: 5,
    "Emergency Fund": 1,
    Healthcare: 1,
  };

  const candidates = budgetItems
    .filter((b) => b.category !== excludeCategory)
    .map((b) => {
      const surplus = b.estimated - b.actual;
      const utilization = b.estimated > 0 ? (b.actual / b.estimated) * 100 : 100;
      const score = (priorityOrder[b.category] || 50) + (100 - utilization) + (surplus >= deficitNeeded ? 50 : 0);
      return {
        item: b,
        surplus,
        utilization,
        score,
      };
    })
    .filter((c) => c.surplus > 100)
    .sort((a, b) => b.score - a.score);

  if (candidates.length === 0) return null;

  const top = candidates[0];
  const formattedSurplus = Math.round(top.surplus);
  const formattedUtil = Math.round(top.utilization);

  return {
    bestCategory: top.item.category,
    availableSurplus: formattedSurplus,
    utilizationPercent: formattedUtil,
    rationale: `"${top.item.category}" is currently only ${formattedUtil}% utilized with ${formattedSurplus} surplus available. Reallocating from discretionary lifestyle spending preserves your essential rent, grocery, and savings reserves.`,
  };
}

export function formatCurrency(amount: number, symbol: string = "₹"): string {
  const rounded = Math.round(amount);
  if (symbol === "₹" || symbol === "৳") {
    return `${symbol}${rounded.toLocaleString("en-IN")}`;
  }
  if (symbol.toLowerCase().includes("tk")) {
    return `${rounded.toLocaleString("en-IN")} Tk`;
  }
  return `${symbol}${rounded.toLocaleString("en-US")}`;
}

/**
 * Foreign exchange rates anchored to USD (1 USD = rate units of target currency).
 */
export const CURRENCY_EXCHANGE_RATES: Record<string, number> = {
  USD: 1.0,
  "$": 1.0,
  INR: 86.5,
  "₹": 86.5,
  BDT: 121.5,
  "৳": 121.5,
  "Tk": 121.5,
  EUR: 0.92,
  "€": 0.92,
  GBP: 0.77,
  "£": 0.77,
  AED: 3.67,
  JPY: 152.0,
  "¥": 152.0,
  CAD: 1.38,
  "C$": 1.38,
  AUD: 1.52,
  "A$": 1.52,
  SGD: 1.32,
  "S$": 1.32,
  SAR: 3.75,
  CHF: 0.88,
};

export function getCurrencyRate(currencyOrSymbol: string): number {
  return CURRENCY_EXCHANGE_RATES[currencyOrSymbol] || 1.0;
}

/**
 * Converts an amount from one currency to another using the FX rate matrix.
 */
export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string
): number {
  if (!amount || fromCurrency === toCurrency) return amount;
  const fromRate = getCurrencyRate(fromCurrency);
  const toRate = getCurrencyRate(toCurrency);
  if (fromRate <= 0 || toRate <= 0) return amount;
  const inUSD = amount / fromRate;
  const inTarget = inUSD * toRate;
  return Math.round(inTarget * 100) / 100;
}

export function calculateFinancialHealth(
  monthlyIncome: number,
  budgetItems: BudgetItem[],
  cards: PaymentCard[],
  accounts: BankAccount[],
  loans: BankLoan[] = [],
  moneyLent: MoneyLentRecord[] = []
): FinancialHealthMetrics {
  const monthlyExpenses = budgetItems.reduce((acc, item) => acc + item.actual, 0);

  // Total savings and investments from budget items
  const savingsItem = budgetItems.find((b) => b.category === "Savings");
  const investItem = budgetItems.find((b) => b.category === "Investments");
  const emergencyItem = budgetItems.find((b) => b.category === "Emergency Fund");

  const monthlySavings =
    (savingsItem ? savingsItem.actual : 0) +
    (investItem ? investItem.actual : 0) +
    (emergencyItem ? emergencyItem.actual : 0);

  // Total credit card debt
  const totalCreditCardDebt = cards
    .filter((c) => c.cardType === "Credit" || c.type === "credit")
    .reduce((acc, card) => acc + card.currentBalance, 0);

  // Total bank loan debt outstanding and monthly EMIs
  const activeLoans = loans.filter((l) => l.status === "Active");
  const totalBankLoansDebt = activeLoans.reduce((acc, l) => acc + l.outstandingBalance, 0);
  const monthlyLoanEmis = activeLoans.reduce((acc, l) => acc + l.monthlyEmi, 0);

  // Total debt payments: credit card dues + monthly loan EMIs
  const totalDebtPayments = totalCreditCardDebt + monthlyLoanEmis;

  // Total liquid emergency reserve & bank balances
  const emergencyAccount = accounts.find((a) => a.type === "Emergency Fund");
  const emergencyReserve = emergencyAccount ? emergencyAccount.balance : 0;
  const totalBankBalances = accounts.reduce((acc, a) => acc + a.balance, 0);

  // Total money lent to others (active receivables)
  const totalMoneyLentReceivable = moneyLent
    .filter((m) => m.status !== "Settled")
    .reduce((acc, m) => acc + m.remainingBalance, 0);

  // Comprehensive Net Worth: (Assets) - (Liabilities)
  // Assets = Bank Balances + Money Lent to Others (Receivables)
  // Liabilities = Credit Card Dues + Bank Loans Outstanding
  const netWorth = (totalBankBalances + totalMoneyLentReceivable) - (totalCreditCardDebt + totalBankLoansDebt);

  // Savings ratio: (Savings + Investments) / Income
  const savingsRatio = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;

  // Debt-to-Income (DTI): Monthly Debt Payments / Monthly Income
  const debtToIncomeRatio = monthlyIncome > 0 ? (totalDebtPayments / monthlyIncome) * 100 : 0;

  // Runway in months: Emergency Reserve / Monthly Expenses
  const emergencyFundRunwayMonths =
    monthlyExpenses > 0 ? Number((emergencyReserve / monthlyExpenses).toFixed(1)) : 0;

  // Composite Health Score (0 - 100)
  // Pillar 1: Savings Rate (30 pts) - Target 25-35%
  let savingsPoints = Math.min(30, (savingsRatio / 30) * 30);

  // Pillar 2: DTI Ratio (30 pts) - Healthy is < 20%
  let dtiPoints = 30;
  if (debtToIncomeRatio > 40) dtiPoints = 5;
  else if (debtToIncomeRatio > 30) dtiPoints = 15;
  else if (debtToIncomeRatio > 20) dtiPoints = 22;
  else dtiPoints = 30;

  // Pillar 3: Emergency Runway (20 pts) - Target 3-6 months
  let runwayPoints = Math.min(20, (emergencyFundRunwayMonths / 6) * 20);

  // Pillar 4: Budget Adherence (20 pts) - actual expenses vs income
  const expenseRatio = monthlyIncome > 0 ? monthlyExpenses / monthlyIncome : 1;
  let adherencePoints = 20;
  if (expenseRatio > 1.0) adherencePoints = 4;
  else if (expenseRatio > 0.85) adherencePoints = 12;
  else if (expenseRatio > 0.7) adherencePoints = 16;
  else adherencePoints = 20;

  const healthScore = Math.max(0, Math.min(100, Math.round(savingsPoints + dtiPoints + runwayPoints + adherencePoints)));

  let scoreRating: "Excellent" | "Good" | "Fair" | "Attention Needed" = "Fair";
  if (healthScore >= 80) scoreRating = "Excellent";
  else if (healthScore >= 65) scoreRating = "Good";
  else if (healthScore >= 50) scoreRating = "Fair";
  else scoreRating = "Attention Needed";

  // Safe daily spend estimate
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const currentDay = now.getDate();
  const daysRemaining = Math.max(1, daysInMonth - currentDay + 1);
  const remainingDiscretionary = Math.max(0, monthlyIncome - monthlyExpenses - totalDebtPayments);
  const dailySafeToSpend = Math.round(remainingDiscretionary / daysRemaining);

  return {
    monthlyIncome,
    monthlyExpenses,
    monthlySavings,
    totalDebtPayments,
    savingsRatio: Number(savingsRatio.toFixed(1)),
    debtToIncomeRatio: Number(debtToIncomeRatio.toFixed(1)),
    emergencyFundRunwayMonths,
    healthScore,
    scoreRating,
    totalMoneyLentReceivable,
    totalBankLoansDebt,
    totalCreditCardDebt,
    totalBankBalances,
    netWorth,
    dailySafeToSpend,
  };
}

export interface SafeSpendResult {
  dailySafeAmount: number;
  remainingDiscretionary: number;
  totalIncome: number;
  fixedObligations: number;
  spentSoFar: number;
  daysRemainingInMonth: number;
  daysInMonth: number;
  currentDay: number;
  status: "Safe & On Track" | "Moderate Pace" | "Over Budget Alert" | "No Active Inflow";
  statusColor: string;
  advice: string;
}

export function calculateSafeToSpendDaily(
  totalIncome: number,
  fixedObligations: number,
  discretionarySpent: number,
  now: Date = new Date()
): SafeSpendResult {
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const currentDay = now.getDate();
  const daysRemaining = Math.max(1, daysInMonth - currentDay + 1);

  const discretionaryBudget = Math.max(0, totalIncome - fixedObligations);
  const remainingDiscretionary = discretionaryBudget - discretionarySpent;
  const dailySafeAmount = remainingDiscretionary > 0 ? Math.round(remainingDiscretionary / daysRemaining) : 0;

  let status: "Safe & On Track" | "Moderate Pace" | "Over Budget Alert" | "No Active Inflow" = "Safe & On Track";
  let statusColor = "emerald";
  let advice = "Your spending velocity is well within healthy bounds. Keep maintaining this pace!";

  if (totalIncome === 0) {
    status = "No Active Inflow";
    statusColor = "slate";
    advice = "No active income recorded. Add your salary or income streams in the Income tab to calculate safe daily spend.";
  } else if (remainingDiscretionary <= 0) {
    status = "Over Budget Alert";
    statusColor = "rose";
    advice = "Discretionary funds are depleted for this cycle. Limit all further spending strictly to essential survival.";
  } else if (dailySafeAmount < discretionaryBudget / daysInMonth * 0.6) {
    status = "Moderate Pace";
    statusColor = "amber";
    advice = "You have used more than planned earlier in the month. Tighten lifestyle expenses to finish comfortably.";
  }

  return {
    dailySafeAmount,
    remainingDiscretionary,
    totalIncome,
    fixedObligations,
    spentSoFar: discretionarySpent,
    daysRemainingInMonth: daysRemaining,
    daysInMonth,
    currentDay,
    status,
    statusColor,
    advice,
  };
}

export function calculateAmortizationProjection(
  principal: number,
  annualInterestRate: number,
  monthlyEmi: number
): {
  totalPayment: number;
  totalInterest: number;
  estimatedMonths: number;
} {
  const monthlyRate = (annualInterestRate / 100) / 12;
  if (principal <= 0 || monthlyEmi <= 0) {
    return { totalPayment: 0, totalInterest: 0, estimatedMonths: 0 };
  }

  if (monthlyRate > 0 && monthlyEmi <= principal * monthlyRate) {
    // EMI does not even cover monthly interest: negative amortization
    return {
      totalPayment: principal * 2,
      totalInterest: principal,
      estimatedMonths: 999,
    };
  }

  if (monthlyRate === 0) {
    const months = Math.ceil(principal / monthlyEmi);
    return {
      totalPayment: principal,
      totalInterest: 0,
      estimatedMonths: months,
    };
  }

  // Formula: n = -ln(1 - (P * r) / EMI) / ln(1 + r)
  const n = -Math.log(1 - (principal * monthlyRate) / monthlyEmi) / Math.log(1 + monthlyRate);
  const estimatedMonths = Math.ceil(n);
  const totalPayment = Math.round(monthlyEmi * estimatedMonths);
  const totalInterest = Math.max(0, totalPayment - principal);

  return {
    totalPayment,
    totalInterest,
    estimatedMonths,
  };
}

export interface AllocationBlueprintCategory {
  name: string;
  type: "needs" | "wants" | "savings_debt";
  percentage: number;
  allocatedAmount: number;
  description: string;
  color: string;
}

export interface IncomeAllocationBlueprint {
  ruleName: string;
  description: string;
  totalIncome: number;
  categories: AllocationBlueprintCategory[];
}

export function generateIncomeAllocationBlueprint(
  totalIncome: number,
  ruleType: "50_30_20" | "70_20_10" | "zero_based" = "50_30_20"
): IncomeAllocationBlueprint {
  const safeIncome = Math.max(0, totalIncome);

  if (ruleType === "70_20_10") {
    return {
      ruleName: "70 / 20 / 10 Wealth Accelerator",
      description: "Allocates 70% to living essentials & lifestyle, 20% to aggressive wealth compounding, and 10% to debt payoff / emergency reserve booster.",
      totalIncome: safeIncome,
      categories: [
        {
          name: "Living Expenses (Needs + Lifestyle)",
          type: "needs",
          percentage: 70,
          allocatedAmount: Math.round(safeIncome * 0.70),
          description: "Rent, groceries, utilities, commute, dining & personal essentials",
          color: "#3b82f6",
        },
        {
          name: "Investing & Wealth Compounding",
          type: "savings_debt",
          percentage: 20,
          allocatedAmount: Math.round(safeIncome * 0.20),
          description: "SIPs, Index Mutual Funds, Equity ETFs, Demat investments",
          color: "#10b981",
        },
        {
          name: "Debt Payoff & Shield Booster",
          type: "savings_debt",
          percentage: 10,
          allocatedAmount: Math.round(safeIncome * 0.10),
          description: "Extra loan principal payment, credit card clearance, or liquid savings",
          color: "#f59e0b",
        },
      ],
    };
  }

  if (ruleType === "zero_based") {
    return {
      ruleName: "Zero-Based Fiduciary Budget",
      description: "Every single rupee of income is assigned an exact purpose so your unallocated surplus reaches zero.",
      totalIncome: safeIncome,
      categories: [
        {
          name: "Fixed Essentials & Shelter",
          type: "needs",
          percentage: 45,
          allocatedAmount: Math.round(safeIncome * 0.45),
          description: "Rent, electricity, Wi-Fi, pantry groceries, insurance",
          color: "#6366f1",
        },
        {
          name: "Lifestyle & Discretionary",
          type: "wants",
          percentage: 25,
          allocatedAmount: Math.round(safeIncome * 0.25),
          description: "Dining out, shopping, entertainment, OTT subscriptions",
          color: "#ec4899",
        },
        {
          name: "Long-Term Equity Wealth",
          type: "savings_debt",
          percentage: 15,
          allocatedAmount: Math.round(safeIncome * 0.15),
          description: "Monthly SIPs, diversified index funds, retirement plans",
          color: "#10b981",
        },
        {
          name: "Emergency Reserve",
          type: "savings_debt",
          percentage: 10,
          allocatedAmount: Math.round(safeIncome * 0.10),
          description: "Liquid bank deposit for unforeseen emergencies",
          color: "#06b6d4",
        },
        {
          name: "Debt Freedom Accelerator",
          type: "savings_debt",
          percentage: 5,
          allocatedAmount: Math.round(safeIncome * 0.05),
          description: "Credit card buffer & loan amortization accelerator",
          color: "#f97316",
        },
      ],
    };
  }

  // Default: 50 / 30 / 20 Classic Rule
  return {
    ruleName: "50 / 30 / 20 Fiduciary Benchmark",
    description: "The gold standard of personal finance: 50% for necessities, 30% for lifestyle quality, and 20% for future financial freedom.",
    totalIncome: safeIncome,
    categories: [
      {
        name: "Needs (Fixed Obligations)",
        type: "needs",
        percentage: 50,
        allocatedAmount: Math.round(safeIncome * 0.50),
        description: "Housing rent, utilities, basic groceries, transport, healthcare",
        color: "#3b82f6",
      },
      {
        name: "Wants (Discretionary Lifestyle)",
        type: "wants",
        percentage: 30,
        allocatedAmount: Math.round(safeIncome * 0.30),
        description: "Restaurants, entertainment, hobbies, fashion & vacations",
        color: "#ec4899",
      },
      {
        name: "Savings & Debt Payoff (Wealth)",
        type: "savings_debt",
        percentage: 20,
        allocatedAmount: Math.round(safeIncome * 0.20),
        description: "Emergency reserves, retirement SIPs, bank loan repayments",
        color: "#10b981",
      },
    ],
  };
}

/**
 * Creates a base64 receipt image using an in-browser HTML Canvas for seamless OCR demo
 */
export function generateSampleReceiptImage(
  merchant: string,
  date: string,
  items: { name: string; price: number }[],
  total: number,
  paymentMethod: string,
  currency: string = "₹",
  docType: "receipt" | "salary_slip" | "freelance_invoice" | "ambiguous_slip" = "receipt"
): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = 440;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  if (docType === "salary_slip") {
    // Elegant payroll document styling
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 440, 560);

    // Blue header bar
    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(0, 0, 440, 60);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("APEX GLOBAL TECH CORP - CONFIDENTIAL PAYSLIP", 220, 36);

    ctx.fillStyle = "#334155";
    ctx.font = "11px monospace";
    ctx.fillText(`PAY PERIOD: SEPTEMBER 2026  |  DATE: ${date}`, 220, 85);
    ctx.fillText("EMPLOYEE: Habiba Hasun  |  EMP ID: AGT-9842", 220, 102);
    ctx.fillText("DESIGNATION: Senior Staff Engineer  |  PAN: ABCPH1294E", 220, 119);

    // Divider
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(25, 135);
    ctx.lineTo(415, 135);
    ctx.stroke();

    // Table header
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "left";
    ctx.fillText("EARNINGS & ALLOWANCES", 30, 155);
    ctx.textAlign = "right";
    ctx.fillText(`AMOUNT (${currency})`, 410, 155);

    let y = 185;
    ctx.font = "12px monospace";
    ctx.fillStyle = "#334155";
    items.forEach((item) => {
      ctx.textAlign = "left";
      ctx.fillText(item.name, 30, y);
      ctx.textAlign = "right";
      ctx.fillText(`${currency}${item.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}`, 410, y);
      y += 26;
    });

    // Deductions section
    y += 10;
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "left";
    ctx.fillText("Standard PF & TDS Deduction: -₹0.00 (Exempt/Pre-tax)", 30, y);
    y += 24;

    ctx.strokeStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(25, y);
    ctx.lineTo(415, y);
    ctx.stroke();

    // Net Credit
    y += 35;
    ctx.fillStyle = "#047857";
    ctx.font = "bold 18px monospace";
    ctx.textAlign = "left";
    ctx.fillText("NET SALARY CREDITED:", 30, y);
    ctx.textAlign = "right";
    ctx.fillText(`${currency}${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}`, 410, y);

    y += 35;
    ctx.fillStyle = "#475569";
    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillText("DISBURSEMENT: DIRECT SALARY ACCOUNT DEPOSIT", 220, y);
    ctx.fillText("STATUS: SALARY CREDITED & VERIFIED BY ACCOUNTS", 220, y + 20);

    // Official Stamp
    ctx.strokeStyle = "#047857";
    ctx.lineWidth = 2;
    ctx.strokeRect(130, y + 40, 180, 42);
    ctx.fillStyle = "#047857";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("✓ PAYROLL DISBURSED", 220, y + 66);

    return canvas.toDataURL("image/jpeg", 0.95);
  }

  if (docType === "freelance_invoice") {
    // Modern client invoice & payment advice
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 440, 560);

    // Purple header bar
    ctx.fillStyle = "#6366f1";
    ctx.fillRect(0, 0, 440, 55);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DESIGNCRAFT STUDIOS LLC - PAYMENT RECEIPT", 220, 33);

    ctx.fillStyle = "#475569";
    ctx.font = "11px monospace";
    ctx.fillText(`CLIENT INVOICE #DC-2026-881  |  DATE: ${date}`, 220, 80);
    ctx.fillText("SERVICES: Mobile App UI/UX & React Architecture", 220, 98);
    ctx.fillText("REMITTED TO: Freelance Consultant Account", 220, 116);

    ctx.strokeStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(25, 130);
    ctx.lineTo(415, 130);
    ctx.stroke();

    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "left";
    ctx.fillText("CONTRACT DELIVERABLES", 30, 150);
    ctx.textAlign = "right";
    ctx.fillText(`FEE (${currency})`, 410, 150);

    let y = 180;
    ctx.font = "12px monospace";
    ctx.fillStyle = "#334155";
    items.forEach((item) => {
      ctx.textAlign = "left";
      ctx.fillText(item.name, 30, y);
      ctx.textAlign = "right";
      ctx.fillText(`${currency}${item.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}`, 410, y);
      y += 28;
    });

    y += 15;
    ctx.strokeStyle = "#6366f1";
    ctx.beginPath();
    ctx.moveTo(25, y);
    ctx.lineTo(415, y);
    ctx.stroke();

    y += 35;
    ctx.fillStyle = "#4338ca";
    ctx.font = "bold 17px monospace";
    ctx.textAlign = "left";
    ctx.fillText("TOTAL REMITTANCE PAID:", 30, y);
    ctx.textAlign = "right";
    ctx.fillText(`${currency}${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}`, 410, y);

    y += 35;
    ctx.fillStyle = "#64748b";
    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillText("PAYMENT CHANNEL: IMPS / WIRE TRANSFER", 220, y);
    ctx.fillText("STATUS: CLEARED IN FULL - INVOICE SETTLED", 220, y + 20);

    return canvas.toDataURL("image/jpeg", 0.95);
  }

  if (docType === "ambiguous_slip") {
    // Smudged, torn, blurred counter note to deliberately trigger Draft
    ctx.fillStyle = "#f3f4f6";
    ctx.fillRect(0, 0, 440, 560);

    // Weathered paper background
    ctx.fillStyle = "#e5e7eb";
    ctx.fillRect(20, 20, 400, 520);

    // Watermark smudge / blur effect
    ctx.fillStyle = "rgba(100, 116, 139, 0.15)";
    ctx.beginPath();
    ctx.arc(200, 240, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#475569";
    ctx.font = "bold 15px monospace";
    ctx.textAlign = "center";
    ctx.fillText("COUNTER VOUCHER & MEMO #441", 220, 60);

    ctx.font = "12px monospace";
    ctx.fillStyle = "#64748b";
    ctx.fillText(`DATE: ${date}  |  TIME: 17:--:--`, 220, 85);
    ctx.fillText("[INK SMUDGE: VENDOR NAME UNREADABLE]", 220, 108);

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(35, 130);
    ctx.lineTo(405, 130);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.textAlign = "left";
    ctx.font = "12px monospace";
    ctx.fillStyle = "#334155";
    ctx.fillText("ITEM / SERVICE DESCRIP:", 35, 160);
    ctx.fillText("General Supplies / Service Order ?", 35, 185);
    ctx.fillText("[Line 2 Blurred / Incomplete Stamp]", 35, 210);

    // Blurry question mark
    ctx.font = "italic 13px monospace";
    ctx.fillStyle = "#b91c1c";
    ctx.fillText("⚠️ Unresolved Nature: Expense or Reimbursement?", 35, 250);
    ctx.fillText("⚠️ Category: Undecided / Ambiguous", 35, 275);

    ctx.font = "bold 14px monospace";
    ctx.fillStyle = "#475569";
    ctx.fillText("TOTAL AMOUNT: [Torn Corner - Check Manually]", 35, 330);

    // Ink smudge simulated lines
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(35, 360, 240, 8);
    ctx.fillRect(35, 380, 180, 8);

    ctx.font = "11px monospace";
    ctx.fillStyle = "#b45309";
    ctx.textAlign = "center";
    ctx.fillText("*** OCR DRAFT CANDIDATE: REQUIRES MANUAL RESOLUTION ***", 220, 440);

    return canvas.toDataURL("image/jpeg", 0.95);
  }

  // Standard Retail / Dining Expense Receipt
  ctx.fillStyle = "#faf9f6";
  ctx.fillRect(0, 0, 440, 560);

  // Top paper tear pattern
  ctx.fillStyle = "#e2e8f0";
  for (let i = 0; i < 440; i += 20) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 10, 8);
    ctx.lineTo(i + 20, 0);
    ctx.fill();
  }

  // Header
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText(merchant.toUpperCase(), 220, 50);

  ctx.font = "12px monospace";
  ctx.fillStyle = "#475569";
  ctx.fillText("OFFICIAL TAX INVOICE", 220, 72);
  ctx.fillText(`DATE: ${date}  |  TIME: 14:22:08`, 220, 90);
  ctx.fillText("TAX ID: 27AABCT3518Q1ZX", 220, 108);

  // Divider
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "#94a3b8";
  ctx.beginPath();
  ctx.moveTo(30, 125);
  ctx.lineTo(410, 125);
  ctx.stroke();

  // Column Headers
  ctx.setLineDash([]);
  ctx.textAlign = "left";
  ctx.font = "bold 12px monospace";
  ctx.fillStyle = "#334155";
  ctx.fillText("ITEM DESCRIPTION", 30, 145);
  ctx.textAlign = "right";
  ctx.fillText(`PRICE (${currency})`, 410, 145);

  // Items
  let y = 175;
  ctx.font = "13px monospace";
  ctx.fillStyle = "#0f172a";

  items.forEach((item) => {
    ctx.textAlign = "left";
    ctx.fillText(item.name.substring(0, 24), 30, y);
    ctx.textAlign = "right";
    ctx.fillText(`${currency}${item.price.toFixed(2)}`, 410, y);
    y += 26;
  });

  // Divider
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(30, y + 10);
  ctx.lineTo(410, y + 10);
  ctx.stroke();

  // Subtotals
  ctx.setLineDash([]);
  y += 35;
  const tax = Math.round(total * 0.05);
  const subtotal = total - tax;

  ctx.textAlign = "left";
  ctx.font = "12px monospace";
  ctx.fillStyle = "#64748b";
  ctx.fillText("SUBTOTAL:", 30, y);
  ctx.textAlign = "right";
  ctx.fillText(`${currency}${subtotal.toFixed(2)}`, 410, y);

  y += 20;
  ctx.textAlign = "left";
  ctx.fillText("TAX / VAT (5%):", 30, y);
  ctx.textAlign = "right";
  ctx.fillText(`${currency}${tax.toFixed(2)}`, 410, y);

  // Grand Total
  y += 30;
  ctx.fillStyle = "#047857";
  ctx.font = "bold 18px monospace";
  ctx.textAlign = "left";
  ctx.fillText("TOTAL AMOUNT:", 30, y);
  ctx.textAlign = "right";
  ctx.fillText(`${currency}${total.toFixed(2)}`, 410, y);

  // Payment method
  y += 35;
  ctx.font = "12px monospace";
  ctx.fillStyle = "#475569";
  ctx.textAlign = "center";
  ctx.fillText(`PAYMENT METHOD: ${paymentMethod.toUpperCase()}`, 220, y);
  ctx.fillText("STATUS: APPROVED & CLEARED", 220, y + 20);
  ctx.fillText("*** THANK YOU FOR YOUR VISIT ***", 220, y + 45);

  // Barcode representation
  ctx.fillStyle = "#1e293b";
  const startX = 70;
  const barY = y + 65;
  for (let i = 0; i < 48; i++) {
    const w = (i % 3 === 0 ? 4 : (i % 2 === 0 ? 2 : 1));
    ctx.fillRect(startX + i * 6, barY, w, 28);
  }

  return canvas.toDataURL("image/jpeg", 0.95);
}
