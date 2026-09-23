import {
  calculateFinancialHealth,
  calculateSafeToSpendDaily,
  calculateAmortizationProjection,
  generateIncomeAllocationBlueprint,
} from "../src/utils/finance";
import {
  BudgetItem,
  PaymentCard,
  BankAccount,
  BankLoan,
  MoneyLentRecord,
  IncomeRecord,
} from "../src/types";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`✅ PASS: ${msg}`);
}

console.log("=== RUNNING PERSONAL FINANCE ASSISTANT SUITE ===");

// 1. Initial State Data
const sampleAccounts: BankAccount[] = [
  { id: "acc-1", name: "Salary Account", institution: "HDFC", type: "Checking", balance: 20000, accountNumberMask: "•••• 1111", color: "#1e3a8a" },
  { id: "acc-2", name: "Savings Account", institution: "ICICI", type: "Savings", balance: 50000, accountNumberMask: "•••• 2222", color: "#b91c1c" },
];

const sampleCards: PaymentCard[] = [
  { id: "card-1", name: "HDFC Millennia", cardType: "Credit", network: "Visa", cardMask: "•••• 8831", currentBalance: 5000, creditLimit: 50000, color: "#000" },
];

const sampleLoans: BankLoan[] = [
  {
    id: "loan-1",
    loanName: "Car Loan",
    lender: "ICICI Bank",
    loanType: "Auto / Car Loan",
    principalAmount: 200000,
    outstandingBalance: 80000,
    interestRate: 8.5,
    monthlyEmi: 5000,
    tenureMonthsRemaining: 18,
    startDate: "2024-01-01",
    nextDueDate: "2026-10-05",
    color: "#0284c7",
    status: "Active",
  },
];

const sampleMoneyLent: MoneyLentRecord[] = [
  {
    id: "lent-1",
    borrowerName: "Alex Smith",
    relationship: "Friend",
    contactInfo: "+91 98765 43210",
    amountLent: 15000,
    amountRepaid: 5000,
    remainingBalance: 10000,
    dateLent: "2026-08-15",
    expectedReturnDate: "2026-10-15",
    status: "Partially Repaid",
  },
  {
    id: "lent-2",
    borrowerName: "Sarah Connor",
    relationship: "Family",
    amountLent: 12000,
    amountRepaid: 12000,
    remainingBalance: 0,
    dateLent: "2026-06-01",
    expectedReturnDate: "2026-08-01",
    status: "Settled",
  },
];

const sampleBudgetItems: BudgetItem[] = [
  { id: "b-1", category: "House Rent", estimated: 7500, actual: 7500, iconName: "Home", color: "#6366f1" },
  { id: "b-2", category: "Groceries", estimated: 3000, actual: 2500, iconName: "ShoppingCart", color: "#10b981" },
  { id: "b-3", category: "Food & Dining", estimated: 3000, actual: 2000, iconName: "Utensils", color: "#f43f5e" },
  { id: "b-4", category: "Savings", estimated: 5000, actual: 5000, iconName: "PiggyBank", color: "#14b8a6" },
];

// Test 1: Comprehensive Net Worth
// Bank Balances = 20,000 + 50,000 = 70,000
// Money Lent Receivables = 10,000 (Alex) + 0 (Sarah settled) = 10,000
// Total Assets = 70,000 + 10,000 = 80,000
// Credit Card Dues = 5,000
// Bank Loans Debt = 80,000
// Total Liabilities = 5,000 + 80,000 = 85,000
// Net Worth = Assets - Liabilities = 80,000 - 85,000 = -5,000
const metrics = calculateFinancialHealth(
  35000,
  sampleBudgetItems,
  sampleCards,
  sampleAccounts,
  sampleLoans,
  sampleMoneyLent
);

assert(metrics.totalBankBalances === 70000, `Total Bank Balances = ${metrics.totalBankBalances} (expected 70000)`);
assert(metrics.totalMoneyLentReceivable === 10000, `Money Lent Receivable = ${metrics.totalMoneyLentReceivable} (expected 10000)`);
assert(metrics.totalCreditCardDebt === 5000, `Credit Card Debt = ${metrics.totalCreditCardDebt} (expected 5000)`);
assert(metrics.totalBankLoansDebt === 80000, `Bank Loans Debt = ${metrics.totalBankLoansDebt} (expected 80000)`);
assert(metrics.netWorth === -5000, `Consolidated Net Worth = ${metrics.netWorth} (expected -5000)`);

// Test 2: Borrower Repayment Recoup Flow
// Alex repays remaining 10,000 -> deposited into acc-1 (HDFC)
let alexLent = { ...sampleMoneyLent[0] };
let hdfcAcc = { ...sampleAccounts[0] };
const repaymentAmount = 10000;

alexLent.amountRepaid += repaymentAmount;
alexLent.remainingBalance = Math.max(0, alexLent.remainingBalance - repaymentAmount);
if (alexLent.remainingBalance === 0) alexLent.status = "Settled";
hdfcAcc.balance += repaymentAmount;

assert(alexLent.remainingBalance === 0, `Alex remaining balance is 0 after repayment`);
assert(alexLent.status === "Settled", `Alex loan status is 'Settled'`);
assert(hdfcAcc.balance === 30000, `HDFC bank balance updated from 20000 to 30000`);

// Re-check Net Worth:
// Bank Balances = 30000 + 50000 = 80000
// Money Lent Receivables = 0
// Total Assets = 80000
// Liabilities = 85000
// Net Worth remains -5000 (asset conversion from receivable to cash)
const metricsAfterRepayment = calculateFinancialHealth(
  35000,
  sampleBudgetItems,
  sampleCards,
  [hdfcAcc, sampleAccounts[1]],
  sampleLoans,
  [alexLent, sampleMoneyLent[1]]
);
assert(metricsAfterRepayment.totalBankBalances === 80000, `Bank balance after repayment is 80000`);
assert(metricsAfterRepayment.totalMoneyLentReceivable === 0, `Money lent receivable is 0`);
assert(metricsAfterRepayment.netWorth === -5000, `Net Worth after cash recoup is preserved`);

// Test 3: Loan EMI Settlement Flow
// Pay Car Loan EMI of 5000 from acc-1 (HDFC 30000 -> 25000, Loan balance 80000 -> 75000)
let carLoan = { ...sampleLoans[0] };
hdfcAcc.balance -= carLoan.monthlyEmi;
carLoan.outstandingBalance -= carLoan.monthlyEmi;

assert(hdfcAcc.balance === 25000, `HDFC balance after EMI is 25000`);
assert(carLoan.outstandingBalance === 75000, `Loan balance after EMI is 75000`);

// Test 4: Safe Daily Spend Speedometer
const now = new Date(2026, 8, 20); // Sept 20th
// Month of Sept has 30 days. Days left = 30 - 20 + 1 = 11 days.
// Monthly income = 50,000, Fixed obligations = 30,000, Discretionary spent = 9,000
// Remaining discretionary = (50,000 - 30,000) - 9,000 = 11,000
// Daily safe spend = 11,000 / 11 = 1,000 / day
const safeResult = calculateSafeToSpendDaily(50000, 30000, 9000, now);
assert(safeResult.daysRemainingInMonth === 11, `Days remaining in month is 11`);
assert(safeResult.remainingDiscretionary === 11000, `Remaining discretionary is 11000`);
assert(safeResult.dailySafeAmount === 1000, `Safe daily spend is 1000/day`);
assert(safeResult.status === "Safe & On Track", `Status is 'Safe & On Track'`);

// Test 5: Amortization Projection
const amort = calculateAmortizationProjection(100000, 10, 5000);
assert(amort.estimatedMonths > 0 && amort.estimatedMonths <= 24, `Amortization calculated ${amort.estimatedMonths} months`);
assert(amort.totalPayment > 100000, `Total payment covers principal + interest`);

// Test 6: Fiduciary Blueprints
const bp50 = generateIncomeAllocationBlueprint(40000, "50_30_20");
assert(bp50.categories.find(c => c.type === "needs")?.allocatedAmount === 20000, `50% of 40,000 is 20,000 for Needs`);
assert(bp50.categories.find(c => c.type === "wants")?.allocatedAmount === 12000, `30% of 40,000 is 12,000 for Wants`);
assert(bp50.categories.find(c => c.type === "savings_debt")?.allocatedAmount === 8000, `20% of 40,000 is 8,000 for Savings/Debt`);

const bp70 = generateIncomeAllocationBlueprint(40000, "70_20_10");
assert(bp70.categories[0].allocatedAmount === 28000, `70% of 40,000 is 28,000 for Living`);

console.log("\n🎉 ALL FINANCIAL ASSISTANT LOGIC UNIT TESTS PASSED WITH 100% SUCCESS!");
