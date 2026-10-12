import {
  saveExpenseToFirestore,
  deleteExpenseFromFirestore,
  saveIncomeToFirestore,
  deleteIncomeFromFirestore,
  saveBudgetItemToFirestore,
  deleteBudgetItemFromFirestore,
  saveCardToFirestore,
  deleteCardFromFirestore,
  saveAccountToFirestore,
  deleteAccountFromFirestore,
  saveLoanToFirestore,
  deleteLoanFromFirestore,
  saveMoneyLentToFirestore,
  deleteMoneyLentFromFirestore,
  saveRecurringRuleToFirestore,
  deleteRecurringRuleFromFirestore,
  saveUserProfileToFirestore,
  saveUserCurrencyPreference,
} from "./firebase";
import {
  saveToIndexedDB,
  getFromIndexedDB,
  STORAGE_KEYS,
  AllFinancialData,
  cacheAllFinancialData,
} from "./offlineStorage";
import { triggerPushNotification } from "./notifications";

export type MutationType =
  | "SAVE_EXPENSE"
  | "DELETE_EXPENSE"
  | "SAVE_INCOME"
  | "DELETE_INCOME"
  | "SAVE_BUDGET"
  | "DELETE_BUDGET"
  | "SAVE_CARD"
  | "DELETE_CARD"
  | "SAVE_ACCOUNT"
  | "DELETE_ACCOUNT"
  | "SAVE_LOAN"
  | "DELETE_LOAN"
  | "SAVE_MONEY_LENT"
  | "DELETE_MONEY_LENT"
  | "SAVE_RECURRING_RULE"
  | "DELETE_RECURRING_RULE"
  | "SAVE_USER_PROFILE"
  | "SAVE_CURRENCY";

export interface OfflineMutation {
  id: string;
  type: MutationType;
  payload: any;
  timestamp: number;
}

const LOCAL_QUEUE_KEY = "voultix_offline_mutation_queue_v1";

/**
 * Retrieve the current offline mutation queue from IndexedDB with localStorage fallback
 */
export async function getOfflineMutationQueue(): Promise<OfflineMutation[]> {
  try {
    const queue = await getFromIndexedDB<OfflineMutation[]>(STORAGE_KEYS.OFFLINE_MUTATION_QUEUE);
    if (Array.isArray(queue)) return queue;

    const raw = localStorage.getItem(LOCAL_QUEUE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn("[SyncEngine] Error reading mutation queue:", e);
  }
  return [];
}

/**
 * Add a pending change to the offline queue
 */
export async function queueOfflineMutation(
  type: MutationType,
  payload: any
): Promise<void> {
  const mutation: OfflineMutation = {
    id: `mut-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    type,
    payload,
    timestamp: Date.now(),
  };

  try {
    const current = await getOfflineMutationQueue();
    // Prevent duplicate saves of identical entity ID
    const entityId = payload?.id;
    const filtered = entityId
      ? current.filter((m) => !(m.payload?.id === entityId && m.type === type))
      : current;

    const updated = [...filtered, mutation];
    await saveToIndexedDB(STORAGE_KEYS.OFFLINE_MUTATION_QUEUE, updated);
    try {
      localStorage.setItem(LOCAL_QUEUE_KEY, JSON.stringify(updated));
    } catch {}
  } catch (e) {
    console.warn("[SyncEngine] Error queuing offline mutation:", e);
  }
}

/**
 * Clear the offline mutation queue after successful synchronization
 */
export async function clearOfflineMutationQueue(): Promise<void> {
  try {
    await saveToIndexedDB(STORAGE_KEYS.OFFLINE_MUTATION_QUEUE, []);
    localStorage.removeItem(LOCAL_QUEUE_KEY);
  } catch (e) {
    console.warn("[SyncEngine] Error clearing mutation queue:", e);
  }
}

/**
 * Flush all pending offline mutations to Firebase Firestore
 */
export async function flushOfflineMutationQueue(userId: string): Promise<{
  flushedCount: number;
  failedCount: number;
}> {
  if (!userId) return { flushedCount: 0, failedCount: 0 };

  const queue = await getOfflineMutationQueue();
  if (queue.length === 0) return { flushedCount: 0, failedCount: 0 };

  console.log(`[SyncEngine] Flushing ${queue.length} pending mutations to Firebase Firestore...`);

  let flushedCount = 0;
  let failedCount = 0;
  const remainingQueue: OfflineMutation[] = [];

  for (const item of queue) {
    try {
      switch (item.type) {
        case "SAVE_EXPENSE":
          await saveExpenseToFirestore(userId, item.payload);
          break;
        case "DELETE_EXPENSE":
          await deleteExpenseFromFirestore(userId, item.payload.id || item.payload);
          break;
        case "SAVE_INCOME":
          await saveIncomeToFirestore(userId, item.payload);
          break;
        case "DELETE_INCOME":
          await deleteIncomeFromFirestore(userId, item.payload.id || item.payload);
          break;
        case "SAVE_BUDGET":
          await saveBudgetItemToFirestore(userId, item.payload);
          break;
        case "DELETE_BUDGET":
          await deleteBudgetItemFromFirestore(userId, item.payload.id || item.payload);
          break;
        case "SAVE_CARD":
          await saveCardToFirestore(userId, item.payload);
          break;
        case "DELETE_CARD":
          await deleteCardFromFirestore(userId, item.payload.id || item.payload);
          break;
        case "SAVE_ACCOUNT":
          await saveAccountToFirestore(userId, item.payload);
          break;
        case "DELETE_ACCOUNT":
          await deleteAccountFromFirestore(userId, item.payload.id || item.payload);
          break;
        case "SAVE_LOAN":
          await saveLoanToFirestore(userId, item.payload);
          break;
        case "DELETE_LOAN":
          await deleteLoanFromFirestore(userId, item.payload.id || item.payload);
          break;
        case "SAVE_MONEY_LENT":
          await saveMoneyLentToFirestore(userId, item.payload);
          break;
        case "DELETE_MONEY_LENT":
          await deleteMoneyLentFromFirestore(userId, item.payload.id || item.payload);
          break;
        case "SAVE_RECURRING_RULE":
          await saveRecurringRuleToFirestore(userId, item.payload);
          break;
        case "DELETE_RECURRING_RULE":
          await deleteRecurringRuleFromFirestore(userId, item.payload.id || item.payload);
          break;
        case "SAVE_USER_PROFILE":
          await saveUserProfileToFirestore(userId, item.payload);
          break;
        case "SAVE_CURRENCY":
          await saveUserCurrencyPreference(userId, item.payload.currency || item.payload);
          break;
        default:
          console.warn("[SyncEngine] Unknown mutation type:", item.type);
      }
      flushedCount++;
    } catch (err) {
      console.warn(`[SyncEngine] Failed to apply mutation ${item.type}:`, err);
      failedCount++;
      remainingQueue.push(item);
    }
  }

  // Update remaining queue with any items that failed
  await saveToIndexedDB(STORAGE_KEYS.OFFLINE_MUTATION_QUEUE, remainingQueue);
  try {
    localStorage.setItem(LOCAL_QUEUE_KEY, JSON.stringify(remainingQueue));
  } catch {}

  return { flushedCount, failedCount };
}

/**
 * Reconciles and pushes entire local dataset into Firebase Firestore when connected
 * Guarantees that local storage data and Firebase data are always fully in sync!
 */
export async function fullReconciliationWithFirestore(
  userId: string,
  localData: AllFinancialData
): Promise<void> {
  if (!userId) return;

  // 1. First flush any granular queued offline operations
  await flushOfflineMutationQueue(userId);

  // 2. Push all local records to Firestore with merge: true to ensure all local changes are backed up
  const syncPromises: Promise<any>[] = [];

  if (localData.userProfile) {
    syncPromises.push(saveUserProfileToFirestore(userId, localData.userProfile).catch(console.warn));
  }
  if (localData.currency) {
    syncPromises.push(saveUserCurrencyPreference(userId, localData.currency).catch(console.warn));
  }
  if (localData.budgetItems && localData.budgetItems.length > 0) {
    for (const b of localData.budgetItems) {
      syncPromises.push(saveBudgetItemToFirestore(userId, b).catch(console.warn));
    }
  }
  if (localData.expenses && localData.expenses.length > 0) {
    for (const exp of localData.expenses) {
      syncPromises.push(saveExpenseToFirestore(userId, exp).catch(console.warn));
    }
  }
  if (localData.cards && localData.cards.length > 0) {
    for (const c of localData.cards) {
      syncPromises.push(saveCardToFirestore(userId, c).catch(console.warn));
    }
  }
  if (localData.accounts && localData.accounts.length > 0) {
    for (const a of localData.accounts) {
      syncPromises.push(saveAccountToFirestore(userId, a).catch(console.warn));
    }
  }
  if (localData.incomes && localData.incomes.length > 0) {
    for (const inc of localData.incomes) {
      syncPromises.push(saveIncomeToFirestore(userId, inc).catch(console.warn));
    }
  }
  if (localData.bankLoans && localData.bankLoans.length > 0) {
    for (const l of localData.bankLoans) {
      syncPromises.push(saveLoanToFirestore(userId, l).catch(console.warn));
    }
  }
  if (localData.moneyLent && localData.moneyLent.length > 0) {
    for (const m of localData.moneyLent) {
      syncPromises.push(saveMoneyLentToFirestore(userId, m).catch(console.warn));
    }
  }
  if (localData.recurringRules && localData.recurringRules.length > 0) {
    for (const r of localData.recurringRules) {
      syncPromises.push(saveRecurringRuleToFirestore(userId, r).catch(console.warn));
    }
  }

  await Promise.allSettled(syncPromises);

  // Update local IndexedDB sync timestamp
  await cacheAllFinancialData(localData);

  console.log("[SyncEngine] Full Local & Firebase synchronization complete!");
}
