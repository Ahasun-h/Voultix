import { BudgetItem, ExpenseRecord, FinancialHealthMetrics, PaymentCard, BankAccount } from "../types";

export function formatCurrency(amount: number, symbol: string = "₹"): string {
  const rounded = Math.round(amount);
  // Format with commas for Indian or International format
  if (symbol === "₹") {
    // Indian numbering format (e.g. 1,00,000)
    return `${symbol}${rounded.toLocaleString("en-IN")}`;
  }
  return `${symbol}${rounded.toLocaleString("en-US")}`;
}

export function calculateFinancialHealth(
  monthlyIncome: number,
  budgetItems: BudgetItem[],
  cards: PaymentCard[],
  accounts: BankAccount[]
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

  // Total debt payments (credit card balances due + loans/debt)
  const totalDebtPayments = cards
    .filter((c) => c.cardType === "Credit")
    .reduce((acc, card) => acc + card.currentBalance, 0);

  // Total liquid emergency reserve from accounts
  const emergencyAccount = accounts.find((a) => a.type === "Emergency Fund");
  const emergencyReserve = emergencyAccount ? emergencyAccount.balance : 50000;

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
  const expenseRatio = monthlyExpenses / monthlyIncome;
  let adherencePoints = 20;
  if (expenseRatio > 1.0) adherencePoints = 4;
  else if (expenseRatio > 0.85) adherencePoints = 12;
  else if (expenseRatio > 0.7) adherencePoints = 16;
  else adherencePoints = 20;

  const healthScore = Math.round(savingsPoints + dtiPoints + runwayPoints + adherencePoints);

  let scoreRating: "Excellent" | "Good" | "Fair" | "Attention Needed" = "Fair";
  if (healthScore >= 80) scoreRating = "Excellent";
  else if (healthScore >= 65) scoreRating = "Good";
  else if (healthScore >= 50) scoreRating = "Fair";
  else scoreRating = "Attention Needed";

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
  paymentMethod: string
): string {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 520;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Receipt background paper texture
  ctx.fillStyle = "#faf9f6";
  ctx.fillRect(0, 0, 400, 520);

  // Top paper tear pattern
  ctx.fillStyle = "#e2e8f0";
  for (let i = 0; i < 400; i += 20) {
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
  ctx.fillText(merchant.toUpperCase(), 200, 50);

  ctx.font = "12px monospace";
  ctx.fillStyle = "#475569";
  ctx.fillText("OFFICIAL TAX INVOICE", 200, 72);
  ctx.fillText(`DATE: ${date}  |  TIME: 14:22:08`, 200, 90);
  ctx.fillText("GSTIN: 27AABCT3518Q1ZX", 200, 108);

  // Divider
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "#94a3b8";
  ctx.beginPath();
  ctx.moveTo(30, 125);
  ctx.lineTo(370, 125);
  ctx.stroke();

  // Column Headers
  ctx.setLineDash([]);
  ctx.textAlign = "left";
  ctx.font = "bold 12px monospace";
  ctx.fillStyle = "#334155";
  ctx.fillText("ITEM DESCRIPTION", 30, 145);
  ctx.textAlign = "right";
  ctx.fillText("PRICE", 370, 145);

  // Items
  let y = 175;
  ctx.font = "13px monospace";
  ctx.fillStyle = "#0f172a";

  items.forEach((item) => {
    ctx.textAlign = "left";
    ctx.fillText(item.name.substring(0, 24), 30, y);
    ctx.textAlign = "right";
    ctx.fillText(`₹${item.price.toFixed(2)}`, 370, y);
    y += 26;
  });

  // Divider
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(30, y + 10);
  ctx.lineTo(370, y + 10);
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
  ctx.fillText(`₹${subtotal.toFixed(2)}`, 370, y);

  y += 20;
  ctx.textAlign = "left";
  ctx.fillText("CGST + SGST (5%):", 30, y);
  ctx.textAlign = "right";
  ctx.fillText(`₹${tax.toFixed(2)}`, 370, y);

  // Grand Total
  y += 30;
  ctx.fillStyle = "#047857";
  ctx.font = "bold 18px monospace";
  ctx.textAlign = "left";
  ctx.fillText("TOTAL AMOUNT:", 30, y);
  ctx.textAlign = "right";
  ctx.fillText(`₹${total.toFixed(2)}`, 370, y);

  // Payment method
  y += 35;
  ctx.font = "12px monospace";
  ctx.fillStyle = "#475569";
  ctx.textAlign = "center";
  ctx.fillText(`PAYMENT METHOD: ${paymentMethod.toUpperCase()}`, 200, y);
  ctx.fillText("STATUS: APPROVED & CLEARED", 200, y + 20);
  ctx.fillText("*** THANK YOU FOR YOUR VISIT ***", 200, y + 45);

  // Barcode representation
  ctx.fillStyle = "#1e293b";
  const startX = 60;
  const barY = y + 65;
  for (let i = 0; i < 45; i++) {
    const w = (i % 3 === 0 ? 4 : (i % 2 === 0 ? 2 : 1));
    ctx.fillRect(startX + i * 6, barY, w, 28);
  }

  return canvas.toDataURL("image/jpeg", 0.95);
}
