import { BudgetItem, ExpenseRecord, BankAccount, PaymentCard, UserProfile, BudgetAlert, BudgetCategory, FinancialHealthMetrics } from "../types";

export const INITIAL_USER_PROFILE: UserProfile = {
  id: "user-1",
  name: "Habiba Hasun",
  email: "Habibahasun019@gmail.com",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
  currency: "₹",
  currencyConfigured: false,
  biometricRegistered: true,
  faceLoginEnrolled: true,
  pin: "1234",
  riskProfile: "Moderate",
  goals: ["Wealth Accumulation", "Emergency Fund", "Retirement"],
  monthlySalary: 32300,
};

export const DEFAULT_CATEGORIES: BudgetCategory[] = [
  "House Rent",
  "Electricity & Bills",
  "Groceries",
  "Food & Dining",
  "Travel",
  "Savings",
  "Investments",
  "Shopping",
  "Entertainment",
  "Emergency Fund",
  "Healthcare",
  "Other",
];

export const DEFAULT_FINANCIAL_HEALTH: FinancialHealthMetrics = {
  monthlyIncome: 32300,
  monthlyExpenses: 22300,
  monthlySavings: 10000,
  totalDebtPayments: 2750,
  savingsRatio: 30.9,
  debtToIncomeRatio: 8.5,
  emergencyFundRunwayMonths: 4.8,
  healthScore: 84,
  scoreRating: "Excellent",
};

export const INITIAL_SALARY = 32300;

// Directly from user's uploaded spreadsheet image
export const INITIAL_BUDGET_ITEMS: BudgetItem[] = [
  {
    id: "b-1",
    category: "House Rent",
    estimated: 7500,
    actual: 7500,
    iconName: "Home",
    color: "#6366f1", // Indigo
    notes: "Monthly apartment rent paid on 1st",
  },
  {
    id: "b-2",
    category: "Electricity & Bills",
    estimated: 1400,
    actual: 1400,
    iconName: "Zap",
    color: "#f59e0b", // Amber
    notes: "Power, broadband & mobile post-paid",
  },
  {
    id: "b-3",
    category: "Groceries",
    estimated: 2500,
    actual: 2600,
    iconName: "ShoppingCart",
    color: "#10b981", // Emerald
    notes: "Fresh produce, dairy & supermarket essentials",
  },
  {
    id: "b-4",
    category: "Food & Dining",
    estimated: 2500,
    actual: 3300,
    iconName: "Utensils",
    color: "#f43f5e", // Rose
    notes: "Weekend dining out, coffee and Swiggy/Zomato",
  },
  {
    id: "b-5",
    category: "Travel",
    estimated: 3500,
    actual: 1600,
    iconName: "Car",
    color: "#0ea5e9", // Sky
    notes: "Daily metro pass & fuel",
  },
  {
    id: "b-6",
    category: "Savings",
    estimated: 3500,
    actual: 2500,
    iconName: "PiggyBank",
    color: "#14b8a6", // Teal
    notes: "Direct transfer to high-yield recurring deposit",
  },
  {
    id: "b-7",
    category: "Investments",
    estimated: 2500,
    actual: 2500,
    iconName: "TrendingUp",
    color: "#8b5cf6", // Purple
    notes: "Nifty 50 Index Mutual Fund SIP",
  },
  {
    id: "b-8",
    category: "Shopping",
    estimated: 2000,
    actual: 3500,
    iconName: "ShoppingBag",
    color: "#ec4899", // Pink
    notes: "Apparel & electronics",
  },
  {
    id: "b-9",
    category: "Entertainment",
    estimated: 4000,
    actual: 4000,
    iconName: "Film",
    color: "#a855f7", // Violet
    notes: "Cinema tickets & streaming OTT subscriptions",
  },
  {
    id: "b-10",
    category: "Emergency Fund",
    estimated: 3000,
    actual: 3200,
    iconName: "ShieldAlert",
    color: "#059669", // Green
    notes: "Liquid emergency reserve",
  },
];

export const INITIAL_ACCOUNTS: BankAccount[] = [
  {
    id: "acc-1",
    name: "Primary Salary Account",
    institution: "HDFC Bank",
    type: "Checking",
    balance: 18450,
    accountNumberMask: "•••• 4920",
    color: "#1e3a8a",
  },
  {
    id: "acc-2",
    name: "High-Yield Growth Savings",
    institution: "ICICI Bank",
    type: "Savings",
    balance: 45200,
    accountNumberMask: "•••• 8104",
    color: "#b91c1c",
  },
  {
    id: "acc-3",
    name: "Emergency Liquid Fixed Deposit",
    institution: "State Bank of India",
    type: "Emergency Fund",
    balance: 62000,
    accountNumberMask: "•••• 2289",
    color: "#047857",
  },
  {
    id: "acc-4",
    name: "Demat & Equity Portfolio",
    institution: "Zerodha Demat",
    type: "Investment / Demat",
    balance: 85000,
    accountNumberMask: "•••• 7712",
    color: "#6d28d9",
  },
];

export const INITIAL_CARDS: PaymentCard[] = [
  {
    id: "card-1",
    name: "HDFC Millennia Credit Card",
    cardType: "Credit",
    network: "Visa",
    cardMask: "•••• 8831",
    currentBalance: 6800,
    creditLimit: 75000,
    dueDate: "2026-10-05",
    color: "#0f172a",
  },
  {
    id: "card-2",
    name: "SBI SimplyClick Credit Card",
    cardType: "Credit",
    network: "Mastercard",
    cardMask: "•••• 3192",
    currentBalance: 3200,
    creditLimit: 50000,
    dueDate: "2026-10-12",
    color: "#1e293b",
  },
  {
    id: "card-3",
    name: "ICICI Platinum Debit Card",
    cardType: "Debit",
    network: "RuPay",
    cardMask: "•••• 5540",
    currentBalance: 0,
    linkedAccountId: "acc-2",
    color: "#334155",
  },
];

// Sample Daily Expenses for the current month
export const INITIAL_EXPENSES: ExpenseRecord[] = [
  {
    id: "exp-1",
    date: "2026-09-20",
    merchantName: "Nature's Basket Supermarket",
    amount: 1450,
    category: "Groceries",
    paymentMethod: "UPI / Digital Wallet",
    accountId: "acc-1",
    items: [
      { name: "Organic Brown Rice (5kg)", quantity: 1, price: 450 },
      { name: "Farm Fresh Eggs (30 pack)", quantity: 1, price: 240 },
      { name: "Extra Virgin Olive Oil (1L)", quantity: 1, price: 620 },
      { name: "Greek Yogurt (400g)", quantity: 2, price: 140 },
    ],
    taxAmount: 72,
    notes: "Weekly pantry groceries",
  },
  {
    id: "exp-2",
    date: "2026-09-19",
    merchantName: "The Bistro Grill & Cafe",
    amount: 1250,
    category: "Food & Dining",
    paymentMethod: "Credit Card",
    cardId: "card-1",
    items: [
      { name: "Smoked Grilled Chicken Platter", quantity: 1, price: 650 },
      { name: "Wood-Fired Margherita", quantity: 1, price: 420 },
      { name: "Artisanal Cold Brew", quantity: 1, price: 180 },
    ],
    taxAmount: 62,
    notes: "Dinner with colleagues",
  },
  {
    id: "exp-3",
    date: "2026-09-18",
    merchantName: "Zara Fashion Store",
    amount: 2100,
    category: "Shopping",
    paymentMethod: "Credit Card",
    cardId: "card-1",
    items: [
      { name: "Linen Casual Shirt", quantity: 1, price: 1500 },
      { name: "Classic Chino Belt", quantity: 1, price: 600 },
    ],
    taxAmount: 252,
    notes: "Work clothing purchase",
  },
  {
    id: "exp-4",
    date: "2026-09-17",
    merchantName: "Metro Transit Authority",
    amount: 600,
    category: "Travel",
    paymentMethod: "UPI / Digital Wallet",
    accountId: "acc-1",
    items: [{ name: "Monthly Smart Card Top-up", quantity: 1, price: 600 }],
    taxAmount: 0,
    notes: "Commuter card recharge",
  },
  {
    id: "exp-5",
    date: "2026-09-15",
    merchantName: "City Power & Gas Distribution",
    amount: 1400,
    category: "Electricity & Bills",
    paymentMethod: "Net Banking",
    accountId: "acc-1",
    items: [{ name: "Electricity Utility Bill", quantity: 1, price: 1400 }],
    taxAmount: 70,
    notes: "Monthly power bill cleared",
  },
  {
    id: "exp-6",
    date: "2026-09-12",
    merchantName: "PVR Cinemax Multiplex",
    amount: 1800,
    category: "Entertainment",
    paymentMethod: "Credit Card",
    cardId: "card-2",
    items: [
      { name: "IMAX Movie Tickets (2x)", quantity: 2, price: 1100 },
      { name: "Gourmet Popcorn Combo", quantity: 1, price: 700 },
    ],
    taxAmount: 180,
    notes: "Weekend movie outing",
  },
  {
    id: "exp-7",
    date: "2026-09-01",
    merchantName: "Apartment Housing Society",
    amount: 7500,
    category: "House Rent",
    paymentMethod: "Net Banking",
    accountId: "acc-1",
    items: [{ name: "Monthly Residential Rent", quantity: 1, price: 7500 }],
    taxAmount: 0,
    notes: "Rent cleared for September",
  },
];

export const INITIAL_ALERTS: BudgetAlert[] = [
  {
    id: "alt-1",
    category: "Shopping",
    type: "danger",
    title: "Critical Budget Breach: Shopping",
    message: "Shopping spending is at ₹3,500, which exceeds your planned ₹2,000 monthly limit by ₹1,500 (+75%).",
    timestamp: "2026-09-20 18:30",
    read: false,
    excessAmount: 1500,
  },
  {
    id: "alt-2",
    category: "Food & Dining",
    type: "warning",
    title: "Over-Budget Warning: Food & Dining",
    message: "Dining out has reached ₹3,300, exceeding your ₹2,500 budget by ₹800 (+32%). Consider home cooking for remaining days.",
    timestamp: "2026-09-19 21:15",
    read: false,
    excessAmount: 800,
  },
  {
    id: "alt-3",
    category: "Entertainment",
    type: "info",
    title: "Budget Cap Reached: Entertainment",
    message: "You have used 100% of your ₹4,000 entertainment budget. Spending is locked for the remainder of this cycle.",
    timestamp: "2026-09-17 14:00",
    read: true,
  },
];

// Pre-packaged realistic sample receipt images (rendered with SVG canvas data-urls)
// for instant 1-click OCR scanning test!
export const SAMPLE_RECEIPTS = [
  {
    id: "sample-grocery",
    title: "Supermarket Grocery Receipt",
    merchant: "GreenGrocer Organics",
    amount: "₹840.00",
    category: "Groceries",
    items: "Milk, Whole Wheat Bread, Farm Eggs, Apples",
    svgText: `RECEIPT\nGreenGrocer Organics\nDate: 2026-09-20\nMilk 2L: 130\nEggs 12pk: 150\nWheat Bread: 60\nApples 1kg: 220\nVegetables: 280\nTOTAL: ₹840.00\nPAID BY UPI`,
  },
  {
    id: "sample-dining",
    title: "Restaurant Dining Bill",
    merchant: "Spice Bistro & Grill",
    amount: "₹1,450.00",
    category: "Food & Dining",
    items: "Paneer Tikka, Biryani, Naan, Beverages",
    svgText: `TAX INVOICE\nSpice Bistro & Grill\nTable 7 | 2026-09-19\nPaneer Tikka: 420\nChef Biryani: 550\nGarlic Naan (2): 160\nFresh Lime (2): 180\nGST 5%: 140\nTOTAL: ₹1,450.00\nPAID BY CREDIT CARD`,
  },
  {
    id: "sample-electronics",
    title: "Electronics & Cable Bill",
    merchant: "TechWorld Electronics",
    amount: "₹1,200.00",
    category: "Shopping",
    items: "65W GaN Fast Charger, Braided USB-C Cable",
    svgText: `TechWorld Retail\nDate: 2026-09-18\n65W Fast Charger: 850\nBraided Type-C Cable: 350\nTOTAL: ₹1,200.00\nPAID BY DEBIT CARD`,
  },
];
