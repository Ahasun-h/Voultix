import {
  RecurringTransactionRule,
  RecurringExecutionRecord,
  RecurringFrequency,
  RecurringRuleType,
  ExpenseRecord,
  IncomeRecord,
  BudgetCategory,
  IncomeCategory,
} from "../types";

/**
 * Format a Date to YYYY-MM-DD string in local time
 */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Parse YYYY-MM-DD safely to a Date object at local midnight
 */
export function parseDate(dateStr: string): Date {
  const parts = dateStr.split("-").map(Number);
  if (parts.length === 3) {
    return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0);
  }
  return new Date();
}

/**
 * Get the number of days in a given year and month (month is 0-indexed)
 */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * Computes the next scheduled due date for a recurring rule strictly after `afterDate`.
 * If afterDate is not provided, computes from startDate or today.
 */
export function computeNextDueDate(params: {
  frequency: RecurringFrequency;
  startDate: string;
  dayOfMonth?: number;
  dayOfWeek?: number;
  afterDate?: string;
}): string {
  const { frequency, startDate, dayOfMonth, dayOfWeek, afterDate } = params;
  const start = parseDate(startDate);
  const cutoff = afterDate ? parseDate(afterDate) : new Date(start.getTime() - 86400000); // 1 day before start so start can be candidate

  if (frequency === "monthly") {
    const targetDay = dayOfMonth !== undefined && dayOfMonth > 0 && dayOfMonth <= 31 
      ? dayOfMonth 
      : start.getDate();

    // Start looking from the cutoff month or next month
    let checkYear = cutoff.getFullYear();
    let checkMonth = cutoff.getMonth();

    // Check up to 24 months in the future
    for (let i = 0; i < 24; i++) {
      const maxDays = getDaysInMonth(checkYear, checkMonth);
      const effectiveDay = Math.min(targetDay, maxDays);
      const candidate = new Date(checkYear, checkMonth, effectiveDay, 0, 0, 0, 0);

      // Must be strictly after cutoff date AND >= start date
      if (candidate.getTime() > cutoff.getTime() && candidate.getTime() >= start.getTime()) {
        return formatDate(candidate);
      }

      // Increment month
      checkMonth++;
      if (checkMonth > 11) {
        checkMonth = 0;
        checkYear++;
      }
    }
  } else if (frequency === "weekly") {
    // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const targetDayOfWeek = dayOfWeek !== undefined ? dayOfWeek : start.getDay();
    let candidate = new Date(Math.max(start.getTime(), cutoff.getTime() + 86400000));

    // Find the next day that matches targetDayOfWeek
    for (let i = 0; i < 14; i++) {
      if (candidate.getDay() === targetDayOfWeek && candidate.getTime() > cutoff.getTime() && candidate.getTime() >= start.getTime()) {
        return formatDate(candidate);
      }
      candidate.setDate(candidate.getDate() + 1);
    }
  } else if (frequency === "bi-weekly") {
    // Every 14 days starting from startDate
    let candidate = new Date(start.getTime());
    while (candidate.getTime() <= cutoff.getTime()) {
      candidate.setDate(candidate.getDate() + 14);
    }
    return formatDate(candidate);
  } else if (frequency === "daily") {
    // Every day
    const candidate = new Date(Math.max(start.getTime(), cutoff.getTime() + 86400000));
    return formatDate(candidate);
  } else if (frequency === "yearly") {
    // Same month and day next year
    let checkYear = Math.max(start.getFullYear(), cutoff.getFullYear());
    const targetMonth = start.getMonth();
    const targetDay = start.getDate();

    for (let i = 0; i < 5; i++) {
      const maxDays = getDaysInMonth(checkYear, targetMonth);
      const effectiveDay = Math.min(targetDay, maxDays);
      const candidate = new Date(checkYear, targetMonth, effectiveDay, 0, 0, 0, 0);
      if (candidate.getTime() > cutoff.getTime() && candidate.getTime() >= start.getTime()) {
        return formatDate(candidate);
      }
      checkYear++;
    }
  }

  // Fallback: 30 days after cutoff
  const fallback = new Date(cutoff.getTime() + 30 * 86400000);
  return formatDate(fallback);
}

/**
 * Returns difference in calendar days between today and the due date.
 * Positive = in the future, 0 = today, negative = past due
 */
export function getDaysUntilDue(dueDate: string, todayStr?: string): number {
  const today = todayStr ? parseDate(todayStr) : new Date();
  today.setHours(0, 0, 0, 0);
  const due = parseDate(dueDate);
  due.setHours(0, 0, 0, 0);
  const diffTime = due.getTime() - today.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Formats a friendly status label and badge color for a due date
 */
export function formatDueStatus(dueDate: string, todayStr?: string): {
  label: string;
  color: "emerald" | "amber" | "rose" | "blue" | "slate";
  isDueToday: boolean;
  isOverdue: boolean;
} {
  const days = getDaysUntilDue(dueDate, todayStr);
  if (days < 0) {
    const overdueDays = Math.abs(days);
    return {
      label: overdueDays === 1 ? "Overdue by 1 day" : `Overdue by ${overdueDays} days`,
      color: "rose",
      isDueToday: false,
      isOverdue: true,
    };
  }
  if (days === 0) {
    return {
      label: "Due Today",
      color: "amber",
      isDueToday: true,
      isOverdue: false,
    };
  }
  if (days === 1) {
    return {
      label: "Due Tomorrow",
      color: "blue",
      isDueToday: false,
      isOverdue: false,
    };
  }
  if (days <= 7) {
    return {
      label: `Due in ${days} days`,
      color: "blue",
      isDueToday: false,
      isOverdue: false,
    };
  }
  return {
    label: `Due ${dueDate}`,
    color: "slate",
    isDueToday: false,
    isOverdue: false,
  };
}

/**
 * Day of week names mapping
 */
export const DAY_OF_WEEK_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const DAY_OF_WEEK_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Converts frequency and schedule to human-readable string
 */
export function formatRecurringSchedule(rule: RecurringTransactionRule): string {
  if (rule.frequency === "monthly") {
    const day = rule.dayOfMonth || parseDate(rule.startDate).getDate();
    const suffix =
      day === 1 || day === 21 || day === 31
        ? "st"
        : day === 2 || day === 22
        ? "nd"
        : day === 3 || day === 23
        ? "rd"
        : "th";
    return `Monthly on the ${day}${suffix}`;
  }
  if (rule.frequency === "weekly") {
    const dow = rule.dayOfWeek !== undefined ? rule.dayOfWeek : parseDate(rule.startDate).getDay();
    return `Weekly on ${DAY_OF_WEEK_NAMES[dow] || "the day"}`;
  }
  if (rule.frequency === "bi-weekly") {
    return `Every 2 weeks`;
  }
  if (rule.frequency === "daily") {
    return `Daily`;
  }
  if (rule.frequency === "yearly") {
    return `Annually`;
  }
  return rule.frequency;
}

/**
 * Computes projected monthly amount for a recurring rule
 */
export function getMonthlyEquivalentAmount(amount: number, frequency: RecurringFrequency): number {
  switch (frequency) {
    case "monthly":
      return amount;
    case "weekly":
      return Math.round(amount * 4.333);
    case "bi-weekly":
      return Math.round(amount * 2.167);
    case "daily":
      return Math.round(amount * 30.416);
    case "yearly":
      return Math.round(amount / 12);
    default:
      return amount;
  }
}

/**
 * Pre-configured recurring rule templates for fast 1-click addition
 */
export interface RecurringPresetTemplate {
  name: string;
  type: RecurringRuleType;
  defaultAmount: number;
  category: BudgetCategory | IncomeCategory;
  frequency: RecurringFrequency;
  dayOfMonth?: number;
  dayOfWeek?: number;
  description: string;
  suggestedPaymentMethod: "Credit Card" | "Debit Card" | "Cash" | "UPI / Digital Wallet" | "Net Banking";
}

export const PRESET_RECURRING_TEMPLATES: RecurringPresetTemplate[] = [
  {
    name: "Monthly Salary / Paycheck",
    type: "income",
    defaultAmount: 32300,
    category: "Salary",
    frequency: "monthly",
    dayOfMonth: 1,
    description: "Primary employment paycheck credited on 1st of month",
    suggestedPaymentMethod: "Net Banking",
  },
  {
    name: "House Rent / Lease",
    type: "expense",
    defaultAmount: 7500,
    category: "House Rent",
    frequency: "monthly",
    dayOfMonth: 1,
    description: "Monthly apartment or residential rental lease payment",
    suggestedPaymentMethod: "Net Banking",
  },
  {
    name: "Electricity & Utility Bill",
    type: "expense",
    defaultAmount: 1400,
    category: "Electricity & Bills",
    frequency: "monthly",
    dayOfMonth: 10,
    description: "Electricity, power grid and state utility bills",
    suggestedPaymentMethod: "UPI / Digital Wallet",
  },
  {
    name: "High-Speed Internet & Wifi",
    type: "expense",
    defaultAmount: 899,
    category: "Electricity & Bills",
    frequency: "monthly",
    dayOfMonth: 5,
    description: "Broadband fiber internet and home network plan",
    suggestedPaymentMethod: "UPI / Digital Wallet",
  },
  {
    name: "Weekly Family Groceries",
    type: "expense",
    defaultAmount: 650,
    category: "Groceries",
    frequency: "weekly",
    dayOfWeek: 6, // Saturday
    description: "Weekend supermarket grocery restock & fresh produce",
    suggestedPaymentMethod: "Debit Card",
  },
  {
    name: "OTT & Cloud Subscriptions",
    type: "expense",
    defaultAmount: 799,
    category: "Entertainment",
    frequency: "monthly",
    dayOfMonth: 15,
    description: "Netflix, Spotify, Google One & digital subscriptions",
    suggestedPaymentMethod: "Credit Card",
  },
  {
    name: "Gym & Fitness Membership",
    type: "expense",
    defaultAmount: 1200,
    category: "Healthcare",
    frequency: "monthly",
    dayOfMonth: 1,
    description: "Monthly gym, crossfit or fitness studio membership fee",
    suggestedPaymentMethod: "Credit Card",
  },
  {
    name: "Freelance Retainer / Consulting",
    type: "income",
    defaultAmount: 12000,
    category: "Freelance",
    frequency: "bi-weekly",
    description: "Bi-weekly client consulting and retainer payments",
    suggestedPaymentMethod: "Net Banking",
  },
];

/**
 * Automated Date-Based Ledger Processing Engine
 * Evaluates all active recurring rules against the current date (todayStr).
 * Any rule with autoLog: true and nextDueDate <= todayStr will be processed into the ledger.
 */
export function processDueRecurringRules(
  rules: RecurringTransactionRule[],
  todayStr: string = formatDate(new Date())
): {
  createdExpenses: Omit<ExpenseRecord, "id">[];
  createdIncomes: Omit<IncomeRecord, "id">[];
  updatedRules: RecurringTransactionRule[];
  executionRecords: RecurringExecutionRecord[];
} {
  const createdExpenses: Omit<ExpenseRecord, "id">[] = [];
  const createdIncomes: Omit<IncomeRecord, "id">[] = [];
  const updatedRules: RecurringTransactionRule[] = [];
  const executionRecords: RecurringExecutionRecord[] = [];

  const today = parseDate(todayStr);

  for (const rule of rules) {
    // Skip if rule is paused or autoLog is disabled
    if (!rule.isActive || !rule.autoLog) {
      updatedRules.push(rule);
      continue;
    }

    // Check if rule has expired
    if (rule.endDate && parseDate(rule.endDate).getTime() < today.getTime()) {
      updatedRules.push({
        ...rule,
        isActive: false,
      });
      continue;
    }

    const due = parseDate(rule.nextDueDate);
    // Is rule due on or before today?
    if (due.getTime() <= today.getTime()) {
      const executedDate = rule.nextDueDate;
      const executionTimestamp = new Date().toISOString();
      const generatedTempId = `auto-rec-${rule.id}-${Date.now()}`;

      if (rule.type === "expense") {
        const newExpense: Omit<ExpenseRecord, "id"> = {
          date: executedDate,
          merchantName: rule.name,
          amount: rule.amount,
          category: (rule.category as BudgetCategory) || "Other",
          paymentMethod: rule.paymentMethod || "UPI / Digital Wallet",
          transactionType: "expense",
          accountId: rule.accountId,
          cardId: rule.cardId,
          notes: `🤖 Automated recurring rule execution: ${rule.name} (${formatRecurringSchedule(rule)})`,
        };
        createdExpenses.push(newExpense);

        executionRecords.push({
          id: `exec-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          ruleId: rule.id,
          ruleName: rule.name,
          type: "expense",
          amount: rule.amount,
          category: String(rule.category),
          executedDate,
          timestamp: executionTimestamp,
          createdRecordId: generatedTempId,
          status: "auto_logged",
          notes: `Logged expense of ${rule.amount} to category ${rule.category}`,
        });
      } else {
        const newIncome: Omit<IncomeRecord, "id"> = {
          sourceName: rule.name,
          amount: rule.amount,
          date: executedDate,
          receivedDate: executedDate,
          frequency:
            rule.frequency === "weekly"
              ? "Weekly"
              : rule.frequency === "bi-weekly"
              ? "Bi-Weekly"
              : rule.frequency === "yearly"
              ? "Annual"
              : "Monthly",
          category: (rule.category as IncomeCategory) || "Salary",
          destinationAccountId: rule.accountId,
          isRecurring: true,
          notes: `🤖 Automated recurring rule execution: ${rule.name} (${formatRecurringSchedule(rule)})`,
        };
        createdIncomes.push(newIncome);

        executionRecords.push({
          id: `exec-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          ruleId: rule.id,
          ruleName: rule.name,
          type: "income",
          amount: rule.amount,
          category: String(rule.category),
          executedDate,
          timestamp: executionTimestamp,
          createdRecordId: generatedTempId,
          status: "auto_logged",
          notes: `Logged income of ${rule.amount} to category ${rule.category}`,
        });
      }

      // Advance nextDueDate strictly after executedDate
      const nextDue = computeNextDueDate({
        frequency: rule.frequency,
        startDate: rule.startDate,
        dayOfMonth: rule.dayOfMonth,
        dayOfWeek: rule.dayOfWeek,
        afterDate: executedDate,
      });

      updatedRules.push({
        ...rule,
        lastLoggedDate: executedDate,
        nextDueDate: nextDue,
        totalLoggedCount: (rule.totalLoggedCount || 0) + 1,
      });
    } else {
      updatedRules.push(rule);
    }
  }

  return {
    createdExpenses,
    createdIncomes,
    updatedRules,
    executionRecords,
  };
}
