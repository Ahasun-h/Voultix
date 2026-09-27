import localforage from "localforage";
import {
  UserProfile,
  BudgetItem,
  ExpenseRecord,
  PaymentCard,
  BankAccount,
  IncomeRecord,
  BankLoan,
  MoneyLentRecord,
  BudgetAlert,
  RecurringTransactionRule,
  RecurringExecutionRecord,
} from "../types";
import { StoredChatMessage } from "./firebase";

// Configure localForage with IndexedDB as priority driver
export const financialStore = localforage.createInstance({
  name: "VoultixFinanceDB",
  storeName: "voultix_financial_records",
  description: "Offline IndexedDB financial data store for Voultix FinVault AI",
  driver: [
    localforage.INDEXEDDB,
    localforage.WEBSQL,
    localforage.LOCALSTORAGE,
  ],
});

export const STORAGE_KEYS = {
  USER_PROFILE: "voultix_offline_user_profile",
  CURRENCY: "voultix_offline_currency",
  BUDGET_ITEMS: "voultix_offline_budget_items",
  EXPENSES: "voultix_offline_expenses",
  CARDS: "voultix_offline_cards",
  ACCOUNTS: "voultix_offline_accounts",
  INCOMES: "voultix_offline_incomes",
  BANK_LOANS: "voultix_offline_bank_loans",
  MONEY_LENT: "voultix_offline_money_lent",
  RECURRING_RULES: "voultix_offline_recurring_rules",
  RECURRING_LOGS: "voultix_offline_recurring_logs",
  ALERTS: "voultix_offline_alerts",
  CHAT_HISTORY: "voultix_offline_chat_history",
  LAST_SYNC_TIME: "voultix_offline_last_sync_timestamp",
  OFFLINE_MUTATION_QUEUE: "voultix_offline_pending_mutations",
} as const;

export interface AllFinancialData {
  userProfile?: UserProfile;
  currency?: string;
  budgetItems?: BudgetItem[];
  expenses?: ExpenseRecord[];
  cards?: PaymentCard[];
  accounts?: BankAccount[];
  incomes?: IncomeRecord[];
  bankLoans?: BankLoan[];
  moneyLent?: MoneyLentRecord[];
  recurringRules?: RecurringTransactionRule[];
  recurringLogs?: RecurringExecutionRecord[];
  alerts?: BudgetAlert[];
  chatHistory?: StoredChatMessage[];
}

export interface OfflineCacheStats {
  driver: string;
  isIndexedDB: boolean;
  lastSyncTimestamp: number | null;
  counts: {
    expenses: number;
    budgetItems: number;
    cards: number;
    accounts: number;
    incomes: number;
    bankLoans: number;
    moneyLent: number;
    chatMessages: number;
    alerts: number;
  };
  storageQuotaEstimatedMb?: number;
  storageUsageEstimatedMb?: number;
}

/**
 * Persist an individual entity type to IndexedDB
 */
export async function saveToIndexedDB<T>(key: string, data: T): Promise<void> {
  try {
    await financialStore.setItem(key, data);
  } catch (error) {
    console.warn(`[localForage IndexedDB] Error saving key "${key}":`, error);
  }
}

/**
 * Retrieve an individual entity type from IndexedDB
 */
export async function getFromIndexedDB<T>(key: string): Promise<T | null> {
  try {
    const data = await financialStore.getItem<T>(key);
    return data;
  } catch (error) {
    console.warn(`[localForage IndexedDB] Error reading key "${key}":`, error);
    return null;
  }
}

/**
 * Cache all active financial data into IndexedDB
 */
export async function cacheAllFinancialData(data: AllFinancialData): Promise<void> {
  const tasks: Promise<any>[] = [];

  if (data.userProfile !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.USER_PROFILE, data.userProfile));
  }
  if (data.currency !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.CURRENCY, data.currency));
  }
  if (data.budgetItems !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.BUDGET_ITEMS, data.budgetItems));
  }
  if (data.expenses !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.EXPENSES, data.expenses));
  }
  if (data.cards !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.CARDS, data.cards));
  }
  if (data.accounts !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.ACCOUNTS, data.accounts));
  }
  if (data.incomes !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.INCOMES, data.incomes));
  }
  if (data.bankLoans !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.BANK_LOANS, data.bankLoans));
  }
  if (data.moneyLent !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.MONEY_LENT, data.moneyLent));
  }
  if (data.recurringRules !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.RECURRING_RULES, data.recurringRules));
  }
  if (data.recurringLogs !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.RECURRING_LOGS, data.recurringLogs));
  }
  if (data.alerts !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.ALERTS, data.alerts));
  }
  if (data.chatHistory !== undefined) {
    tasks.push(saveToIndexedDB(STORAGE_KEYS.CHAT_HISTORY, data.chatHistory));
  }

  // Update sync timestamp
  tasks.push(saveToIndexedDB(STORAGE_KEYS.LAST_SYNC_TIME, Date.now()));

  await Promise.allSettled(tasks);
}

/**
 * Load entire cached portfolio snapshot from IndexedDB
 */
export async function loadAllCachedFinancialData(): Promise<AllFinancialData | null> {
  try {
    const [
      userProfile,
      currency,
      budgetItems,
      expenses,
      cards,
      accounts,
      incomes,
      bankLoans,
      moneyLent,
      recurringRules,
      recurringLogs,
      alerts,
      chatHistory,
    ] = await Promise.all([
      getFromIndexedDB<UserProfile>(STORAGE_KEYS.USER_PROFILE),
      getFromIndexedDB<string>(STORAGE_KEYS.CURRENCY),
      getFromIndexedDB<BudgetItem[]>(STORAGE_KEYS.BUDGET_ITEMS),
      getFromIndexedDB<ExpenseRecord[]>(STORAGE_KEYS.EXPENSES),
      getFromIndexedDB<PaymentCard[]>(STORAGE_KEYS.CARDS),
      getFromIndexedDB<BankAccount[]>(STORAGE_KEYS.ACCOUNTS),
      getFromIndexedDB<IncomeRecord[]>(STORAGE_KEYS.INCOMES),
      getFromIndexedDB<BankLoan[]>(STORAGE_KEYS.BANK_LOANS),
      getFromIndexedDB<MoneyLentRecord[]>(STORAGE_KEYS.MONEY_LENT),
      getFromIndexedDB<RecurringTransactionRule[]>(STORAGE_KEYS.RECURRING_RULES),
      getFromIndexedDB<RecurringExecutionRecord[]>(STORAGE_KEYS.RECURRING_LOGS),
      getFromIndexedDB<BudgetAlert[]>(STORAGE_KEYS.ALERTS),
      getFromIndexedDB<StoredChatMessage[]>(STORAGE_KEYS.CHAT_HISTORY),
    ]);

    // Check if we actually have stored data
    const hasData =
      Boolean(userProfile) ||
      (budgetItems && budgetItems.length > 0) ||
      (expenses && expenses.length > 0) ||
      (cards && cards.length > 0) ||
      (accounts && accounts.length > 0) ||
      (incomes && incomes.length > 0) ||
      (bankLoans && bankLoans.length > 0) ||
      (moneyLent && moneyLent.length > 0) ||
      (recurringRules && recurringRules.length > 0);

    if (!hasData) {
      return null;
    }

    return {
      userProfile: userProfile || undefined,
      currency: currency || undefined,
      budgetItems: budgetItems || [],
      expenses: expenses || [],
      cards: cards || [],
      accounts: accounts || [],
      incomes: incomes || [],
      bankLoans: bankLoans || [],
      moneyLent: moneyLent || [],
      recurringRules: recurringRules || [],
      recurringLogs: recurringLogs || [],
      alerts: alerts || [],
      chatHistory: chatHistory || [],
    };
  } catch (error) {
    console.warn("[localForage IndexedDB] Error loading all cached data:", error);
    return null;
  }
}

/**
 * Get comprehensive stats of the IndexedDB offline database
 */
export async function getOfflineCacheStats(): Promise<OfflineCacheStats> {
  const currentDriver = financialStore.driver();
  const isIndexedDB = currentDriver === localforage.INDEXEDDB;

  const [
    lastSyncTimestamp,
    expenses,
    budgetItems,
    cards,
    accounts,
    incomes,
    bankLoans,
    moneyLent,
    chatMessages,
    alerts,
  ] = await Promise.all([
    getFromIndexedDB<number>(STORAGE_KEYS.LAST_SYNC_TIME),
    getFromIndexedDB<ExpenseRecord[]>(STORAGE_KEYS.EXPENSES),
    getFromIndexedDB<BudgetItem[]>(STORAGE_KEYS.BUDGET_ITEMS),
    getFromIndexedDB<PaymentCard[]>(STORAGE_KEYS.CARDS),
    getFromIndexedDB<BankAccount[]>(STORAGE_KEYS.ACCOUNTS),
    getFromIndexedDB<IncomeRecord[]>(STORAGE_KEYS.INCOMES),
    getFromIndexedDB<BankLoan[]>(STORAGE_KEYS.BANK_LOANS),
    getFromIndexedDB<MoneyLentRecord[]>(STORAGE_KEYS.MONEY_LENT),
    getFromIndexedDB<StoredChatMessage[]>(STORAGE_KEYS.CHAT_HISTORY),
    getFromIndexedDB<BudgetAlert[]>(STORAGE_KEYS.ALERTS),
  ]);

  let storageQuotaEstimatedMb: number | undefined;
  let storageUsageEstimatedMb: number | undefined;

  if (typeof navigator !== "undefined" && "storage" in navigator && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      if (estimate.quota) {
        storageQuotaEstimatedMb = Math.round((estimate.quota / (1024 * 1024)) * 10) / 10;
      }
      if (estimate.usage) {
        storageUsageEstimatedMb = Math.round((estimate.usage / (1024 * 1024)) * 100) / 100;
      }
    } catch {
      // ignore
    }
  }

  return {
    driver: currentDriver,
    isIndexedDB,
    lastSyncTimestamp: lastSyncTimestamp || null,
    counts: {
      expenses: expenses?.length || 0,
      budgetItems: budgetItems?.length || 0,
      cards: cards?.length || 0,
      accounts: accounts?.length || 0,
      incomes: incomes?.length || 0,
      bankLoans: bankLoans?.length || 0,
      moneyLent: moneyLent?.length || 0,
      chatMessages: chatMessages?.length || 0,
      alerts: alerts?.length || 0,
    },
    storageQuotaEstimatedMb,
    storageUsageEstimatedMb,
  };
}

/**
 * Clear the offline IndexedDB cache
 */
export async function clearOfflineCache(): Promise<void> {
  try {
    await financialStore.clear();
  } catch (error) {
    console.warn("[localForage IndexedDB] Error clearing offline store:", error);
  }
}
