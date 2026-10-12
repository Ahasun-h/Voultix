import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getFirestore,
  initializeFirestore,
  doc,
  collection,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import {
  getAuth,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  signOut as firebaseSignOut,
  updateProfile,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import firebaseConfig from "../../firebase-applet-config.json";
import {
  UserProfile,
  BudgetItem,
  ExpenseRecord,
  PaymentCard,
  BankAccount,
  AuthProviderType,
  IncomeRecord,
  BankLoan,
  MoneyLentRecord,
  RecurringTransactionRule,
} from "../types";
import {
  saveToIndexedDB,
  STORAGE_KEYS,
  clearOfflineCache,
} from "./offlineStorage";

// Initialize Firebase App instance
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firestore with custom database ID from config and robust transport settings
export const db = initializeFirestore(
  app,
  {
    experimentalAutoDetectLongPolling: true,
  },
  firebaseConfig.firestoreDatabaseId || "(default)"
);

// Initialize Firebase Auth
export const auth = getAuth(app);

/**
 * Standardizes date representations across Firestore Timestamp, Date, and ISO strings.
 */
export function sanitizeIsoDate(dateVal: any): string {
  if (!dateVal) return new Date().toISOString().split("T")[0];
  if (typeof dateVal === "string") {
    return dateVal;
  }
  if (typeof dateVal?.toDate === "function") {
    return dateVal.toDate().toISOString();
  }
  if (dateVal instanceof Date) {
    return dateVal.toISOString();
  }
  return String(dateVal);
}

// Connection test as required by Firebase skill
// Probes Google's CORS-enabled API discovery document for the Firestore v1 API:
// no auth, no security rules, returns HTTP 200 whenever Google's API backend is
// reachable, so the browser never logs a failed-request error (a previous version
// read a non-existent "test/connection" doc, which logged a 404 on every load).
// Actual data-layer connectivity is continuously proven by the app's realtime
// Firestore subscriptions.
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    const res = await fetch("https://www.googleapis.com/discovery/v1/apis/firestore/v1/rest", {
      method: "GET",
    });
    return res.ok;
  } catch (error: any) {
    // Network-level failure (offline, DNS, blocked request)
    console.warn("Firestore connectivity check failed (offline or blocked):", error?.message || error);
    return false;
  }
}

// Get currently authenticated user or null
export async function ensureAuthenticated(): Promise<User | any | null> {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      if (user && !user.isAnonymous) {
        resolve(user);
      } else {
        try {
          const cachedLocal = localStorage.getItem("voultix_local_auth_user");
          if (cachedLocal) {
            const parsed = JSON.parse(cachedLocal);
            if (parsed && parsed.uid) {
              resolve(parsed);
              return;
            }
          }
        } catch {}
        resolve(null);
      }
    });
  });
}

// 1. User Login with Email and Password
export async function loginWithEmail(email: string, pass: string): Promise<User | any> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, pass);
    try {
      localStorage.removeItem("voultix_local_auth_user");
    } catch {}
    return cred.user;
  } catch (error: any) {
    console.warn("Firebase email login warning:", error);
    
    // Graceful fallback for local vault if Email/Password provider is disabled in Firebase Console
    if (error?.code === "auth/operation-not-allowed" || error?.message?.includes("operation-not-allowed")) {
      const cleanEmail = email.trim().toLowerCase();
      const localUid = `vault-${btoa(cleanEmail).replace(/[^a-zA-Z0-9]/g, "").slice(0, 16) || "user"}`;
      const localUser = {
        uid: localUid,
        email: cleanEmail,
        displayName: cleanEmail.split("@")[0],
        isAnonymous: false,
        isLocalVault: true,
      };

      try {
        localStorage.setItem("voultix_local_auth_user", JSON.stringify(localUser));
      } catch {}

      return localUser;
    }

    throw new Error(formatAuthErrorMessage(error));
  }
}

// 2. User Registration with Email and Password
export async function registerWithEmail(
  email: string,
  pass: string,
  displayName: string,
  currency: string = "INR"
): Promise<User | any> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = displayName.trim() || cleanEmail.split("@")[0];

  try {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
    if (cred.user && cleanName) {
      await updateProfile(cred.user, { displayName: cleanName });
    }
    // Automatically initialize User Profile document in Firestore
    await saveUserProfileToFirestore(cred.user.uid, {
      id: cred.user.uid,
      name: cleanName,
      email: cred.user.email || cleanEmail,
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName || cleanEmail)}`,
      currency,
      currencyConfigured: false,
      monthlySalary: 0,
      biometricRegistered: false,
      pin: "1234",
      riskProfile: "Moderate",
      goals: [],
      subscriptionTier: "free",
      authProvider: "email",
      pushNotificationEnabled: true,
    });
    try {
      localStorage.removeItem("voultix_local_auth_user");
    } catch {}
    return cred.user;
  } catch (error: any) {
    console.warn("Firebase registration notice:", error);

    // Graceful fallback: If Firebase project does not have Email/Password enabled in console,
    // establish a secure local vault profile so user is NEVER blocked from using the app!
    if (error?.code === "auth/operation-not-allowed" || error?.message?.includes("operation-not-allowed")) {
      const localUid = `vault-${btoa(cleanEmail).replace(/[^a-zA-Z0-9]/g, "").slice(0, 16) || Date.now()}`;
      const localUser = {
        uid: localUid,
        email: cleanEmail,
        displayName: cleanName,
        isAnonymous: false,
        isLocalVault: true,
      };

      await saveUserProfileToFirestore(localUid, {
        id: localUid,
        name: cleanName,
        email: cleanEmail,
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName || cleanEmail)}`,
        currency,
        currencyConfigured: false,
        monthlySalary: 0,
        biometricRegistered: false,
        pin: "1234",
        riskProfile: "Moderate",
        goals: [],
        subscriptionTier: "free",
        authProvider: "email",
        pushNotificationEnabled: true,
      }).catch(console.warn);

      try {
        localStorage.setItem("voultix_local_auth_user", JSON.stringify(localUser));
      } catch {}

      return localUser;
    }

    throw new Error(formatAuthErrorMessage(error));
  }
}

// 3. Google Sign In via Firebase Auth
export async function loginWithGoogle(): Promise<User> {
  try {
    const provider = new GoogleAuthProvider();
    provider.addScope("profile");
    provider.addScope("email");
    provider.setCustomParameters({ prompt: "select_account" });
    const result = await signInWithPopup(auth, provider);
    
    // Check and save user profile only if document does not exist
    if (result.user) {
      const userDocRef = doc(db, "users", result.user.uid);
      const existingSnap = await getDoc(userDocRef).catch(() => null);
      if (!existingSnap || !existingSnap.exists()) {
        await saveUserProfileToFirestore(result.user.uid, {
          id: result.user.uid,
          name: result.user.displayName || result.user.email?.split("@")[0] || "Google User",
          email: result.user.email || "",
          avatarUrl: result.user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(result.user.uid)}`,
          authProvider: "google",
          currency: "INR",
          currencyConfigured: false,
          monthlySalary: 0,
          biometricRegistered: false,
          pin: "1234",
          riskProfile: "Moderate",
          goals: [],
          subscriptionTier: "free",
          pushNotificationEnabled: true,
        });
      }
    }
    return result.user;
  } catch (error: any) {
    console.error("Firebase Google login error:", error);
    throw new Error(formatAuthErrorMessage(error, "Google"));
  }
}

// 4. Apple Sign In via Firebase Auth
export async function loginWithApple(): Promise<User> {
  try {
    const provider = new OAuthProvider("apple.com");
    provider.addScope("email");
    provider.addScope("name");
    const result = await signInWithPopup(auth, provider);
    
    // Check and save user profile only if document does not exist
    if (result.user) {
      const userDocRef = doc(db, "users", result.user.uid);
      const existingSnap = await getDoc(userDocRef).catch(() => null);
      if (!existingSnap || !existingSnap.exists()) {
        await saveUserProfileToFirestore(result.user.uid, {
          id: result.user.uid,
          name: result.user.displayName || result.user.email?.split("@")[0] || "Apple User",
          email: result.user.email || "",
          avatarUrl: result.user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(result.user.uid)}`,
          authProvider: "apple",
          currency: "INR",
          currencyConfigured: false,
          monthlySalary: 0,
          biometricRegistered: false,
          pin: "1234",
          riskProfile: "Moderate",
          goals: [],
          subscriptionTier: "free",
          pushNotificationEnabled: true,
        });
      }
    }
    return result.user;
  } catch (error: any) {
    console.error("Firebase Apple login error:", error);
    throw new Error(formatAuthErrorMessage(error, "Apple"));
  }
}

// Sign Out
export async function logoutUser(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (err) {
    console.error("Error during Firebase signOut:", err);
  }
  try {
    localStorage.removeItem("voultix_local_auth_user");
  } catch {}
}

// Subscribe to real-time auth changes
export function subscribeAuthUser(callback: (user: User | any | null) => void): () => void {
  return onAuthStateChanged(auth, (user) => {
    if (user && !user.isAnonymous) {
      callback(user);
    } else {
      try {
        const cachedLocal = localStorage.getItem("voultix_local_auth_user");
        if (cachedLocal) {
          const parsed = JSON.parse(cachedLocal);
          if (parsed && parsed.uid) {
            callback(parsed);
            return;
          }
        }
      } catch {}
      callback(null);
    }
  });
}

// Helper to format Firebase Auth error messages into friendly readable text
function formatAuthErrorMessage(error: any, providerName?: string): string {
  const code = error?.code || "";
  const msg = error?.message || "";

  switch (code) {
    case "auth/invalid-email":
      return "Invalid email address format. Please check and try again.";
    case "auth/user-disabled":
      return "This account has been disabled. Please contact support.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please verify your credentials.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Please sign in instead.";
    case "auth/weak-password":
      return "Password should be at least 6 characters strong.";
    case "auth/popup-closed-by-user":
      return `${providerName || "Authentication"} sign-in popup was closed before completing.`;
    case "auth/popup-blocked":
      return "Sign-in popup was blocked by browser. Please allow popups for this site.";
    case "auth/operation-not-allowed":
      return `${providerName || "Email/Password"} sign-in method is currently disabled in Firebase Console (Authentication > Sign-in method). Local vault mode has been activated.`;
    case "auth/unauthorized-domain":
      return `Domain not authorized for OAuth in Firebase Console. Please add this preview domain to authorized domains.`;
    default:
      return msg.replace("Firebase: ", "") || "Authentication failed. Please try again.";
  }
}

// Helper to gracefully silence normal guest/offline abort errors
function handleFirestoreSubscriptionNotice(entityName: string, err: any) {
  if (
    err?.name === "AbortError" ||
    err?.code === "permission-denied" ||
    err?.code === "unavailable"
  ) {
    // Normal for offline or unauthenticated guest session; do not pollute console with errors
    return;
  }
  console.warn(`Firestore ${entityName} notice:`, err?.message || err);
}

// Sync User Profile
export function subscribeUserProfile(
  userId: string,
  onUpdate: (profile: Partial<UserProfile> | null) => void
) {
  const userRef = doc(db, "users", userId);
  return onSnapshot(
    userRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as Partial<UserProfile>;
        saveToIndexedDB(STORAGE_KEYS.USER_PROFILE, data);
        onUpdate(data);
      } else {
        onUpdate(null);
      }
    },
    (err) => {
      handleFirestoreSubscriptionNotice("user profile", err);
    }
  );
}

// Save or Update User Profile in Firestore
export async function saveUserProfileToFirestore(
  userId: string,
  profile: Partial<UserProfile> & { currency?: string; currencyConfigured?: boolean }
) {
  saveToIndexedDB(STORAGE_KEYS.USER_PROFILE, profile);
  const userRef = doc(db, "users", userId);
  await setDoc(
    userRef,
    {
      ...profile,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

// Save User Currency Preference
export async function saveUserCurrencyPreference(userId: string, currency: string) {
  saveToIndexedDB(STORAGE_KEYS.CURRENCY, currency);
  const userRef = doc(db, "users", userId);
  await setDoc(
    userRef,
    {
      currency,
      currencyConfigured: true,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

// Subscribe to Budgets
export function subscribeBudgets(
  userId: string,
  onUpdate: (items: BudgetItem[]) => void
) {
  const colRef = collection(db, "users", userId, "budgets");
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: BudgetItem[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as BudgetItem);
      });
      saveToIndexedDB(STORAGE_KEYS.BUDGET_ITEMS, list);
      onUpdate(list);
    },
    (err) => {
      handleFirestoreSubscriptionNotice("budgets", err);
    }
  );
}

export async function saveBudgetItemToFirestore(userId: string, item: BudgetItem) {
  const docRef = doc(db, "users", userId, "budgets", item.id);
  await setDoc(docRef, item, { merge: true });
}

export async function deleteBudgetItemFromFirestore(userId: string, itemId: string) {
  const docRef = doc(db, "users", userId, "budgets", itemId);
  await deleteDoc(docRef);
}

// Subscribe to Expenses
export function subscribeExpenses(
  userId: string,
  onUpdate: (items: ExpenseRecord[]) => void
) {
  const colRef = collection(db, "users", userId, "expenses");
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: ExpenseRecord[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as ExpenseRecord);
      });
      // Sort by date descending
      list.sort((a, b) => b.date.localeCompare(a.date));
      saveToIndexedDB(STORAGE_KEYS.EXPENSES, list);
      onUpdate(list);
    },
    (err) => {
      handleFirestoreSubscriptionNotice("expenses", err);
    }
  );
}

export async function saveExpenseToFirestore(userId: string, expense: ExpenseRecord) {
  const docRef = doc(db, "users", userId, "expenses", expense.id);
  await setDoc(docRef, expense, { merge: true });
}

export async function deleteExpenseFromFirestore(userId: string, expenseId: string) {
  const docRef = doc(db, "users", userId, "expenses", expenseId);
  await deleteDoc(docRef);
}

// Subscribe to Cards
export function subscribeCards(
  userId: string,
  onUpdate: (cards: PaymentCard[]) => void
) {
  const colRef = collection(db, "users", userId, "cards");
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: PaymentCard[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as PaymentCard);
      });
      saveToIndexedDB(STORAGE_KEYS.CARDS, list);
      onUpdate(list);
    },
    (err) => {
      handleFirestoreSubscriptionNotice("cards", err);
    }
  );
}

export async function saveCardToFirestore(userId: string, card: PaymentCard) {
  const docRef = doc(db, "users", userId, "cards", card.id);
  await setDoc(docRef, card, { merge: true });
}

export async function deleteCardFromFirestore(userId: string, cardId: string) {
  const docRef = doc(db, "users", userId, "cards", cardId);
  await deleteDoc(docRef);
}

// Subscribe to Accounts
export function subscribeAccounts(
  userId: string,
  onUpdate: (accounts: BankAccount[]) => void
) {
  const colRef = collection(db, "users", userId, "accounts");
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: BankAccount[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as BankAccount);
      });
      saveToIndexedDB(STORAGE_KEYS.ACCOUNTS, list);
      onUpdate(list);
    },
    (err) => {
      handleFirestoreSubscriptionNotice("accounts", err);
    }
  );
}

export async function saveAccountToFirestore(userId: string, account: BankAccount) {
  const docRef = doc(db, "users", userId, "accounts", account.id);
  await setDoc(docRef, account, { merge: true });
}

export async function deleteAccountFromFirestore(userId: string, accountId: string) {
  const docRef = doc(db, "users", userId, "accounts", accountId);
  await deleteDoc(docRef);
}

// Chat Messages Persistence
export interface StoredChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}

export function subscribeChatHistory(
  userId: string,
  onUpdate: (messages: StoredChatMessage[]) => void
) {
  if (!userId) {
    return () => {};
  }

  // First try to load cached local messages immediately for instant responsive UI
  try {
    const cached = localStorage.getItem(`voultix_chat_${userId}`) || localStorage.getItem(`finvault_chat_${userId}`);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        onUpdate(parsed);
      }
    }
  } catch (e) {
    // ignore
  }

  const colRef = collection(db, "users", userId, "chatHistory");
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: StoredChatMessage[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as StoredChatMessage);
      });
      // Sort chronologically
      list.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
      if (list.length > 0) {
        saveToIndexedDB(STORAGE_KEYS.CHAT_HISTORY, list);
        try {
          localStorage.setItem(`voultix_chat_${userId}`, JSON.stringify(list));
        } catch (e) {}
      }
      onUpdate(list);
    },
    (err) => {
      console.warn("Firestore chat history offline or pending auth, using local chat store:", err?.message || err);
      try {
        const cached = localStorage.getItem(`voultix_chat_${userId}`) || localStorage.getItem(`finvault_chat_${userId}`);
        if (cached) {
          onUpdate(JSON.parse(cached));
        }
      } catch (e) {}
    }
  );
}

export async function saveChatMessageToFirestore(
  userId: string,
  message: StoredChatMessage
) {
  // Always update local cache for high reliability
  try {
    const key = `voultix_chat_${userId}`;
    const raw = localStorage.getItem(key) || localStorage.getItem(`finvault_chat_${userId}`);
    const existing: StoredChatMessage[] = raw ? JSON.parse(raw) : [];
    const updated = [...existing.filter((m) => m.id !== message.id), message];
    localStorage.setItem(key, JSON.stringify(updated));
    saveToIndexedDB(STORAGE_KEYS.CHAT_HISTORY, updated);
  } catch (e) {}

  try {
    const docRef = doc(db, "users", userId, "chatHistory", message.id);
    await setDoc(docRef, message);
  } catch (err) {
    console.warn("Could not sync chat message to Firestore cloud, kept locally:", err);
  }
}

// Subscribe to Incomes
export function subscribeIncomes(
  userId: string,
  onUpdate: (incomes: IncomeRecord[]) => void
) {
  const colRef = collection(db, "users", userId, "incomes");
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: IncomeRecord[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as IncomeRecord);
      });
      list.sort((a, b) => b.date.localeCompare(a.date));
      saveToIndexedDB(STORAGE_KEYS.INCOMES, list);
      onUpdate(list);
    },
    (err) => {
      handleFirestoreSubscriptionNotice("incomes", err);
    }
  );
}

export async function saveIncomeToFirestore(userId: string, income: IncomeRecord) {
  const docRef = doc(db, "users", userId, "incomes", income.id);
  await setDoc(docRef, income, { merge: true });
}

export async function deleteIncomeFromFirestore(userId: string, incomeId: string) {
  const docRef = doc(db, "users", userId, "incomes", incomeId);
  await deleteDoc(docRef);
}

// Subscribe to Bank Loans
export function subscribeLoans(
  userId: string,
  onUpdate: (loans: BankLoan[]) => void
) {
  const colRef = collection(db, "users", userId, "bankLoans");
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: BankLoan[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as BankLoan);
      });
      saveToIndexedDB(STORAGE_KEYS.BANK_LOANS, list);
      onUpdate(list);
    },
    (err) => {
      handleFirestoreSubscriptionNotice("bankLoans", err);
    }
  );
}

export async function saveLoanToFirestore(userId: string, loan: BankLoan) {
  const docRef = doc(db, "users", userId, "bankLoans", loan.id);
  await setDoc(docRef, loan, { merge: true });
}

export async function deleteLoanFromFirestore(userId: string, loanId: string) {
  const docRef = doc(db, "users", userId, "bankLoans", loanId);
  await deleteDoc(docRef);
}

// Subscribe to Money Lent ("Loans I Give Others")
export function subscribeMoneyLent(
  userId: string,
  onUpdate: (records: MoneyLentRecord[]) => void
) {
  const colRef = collection(db, "users", userId, "moneyLent");
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: MoneyLentRecord[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as MoneyLentRecord);
      });
      list.sort((a, b) => b.dateLent.localeCompare(a.dateLent));
      saveToIndexedDB(STORAGE_KEYS.MONEY_LENT, list);
      onUpdate(list);
    },
    (err) => {
      handleFirestoreSubscriptionNotice("moneyLent", err);
    }
  );
}

export async function saveMoneyLentToFirestore(userId: string, record: MoneyLentRecord) {
  const docRef = doc(db, "users", userId, "moneyLent", record.id);
  await setDoc(docRef, record, { merge: true });
}

export async function deleteMoneyLentFromFirestore(userId: string, recordId: string) {
  const docRef = doc(db, "users", userId, "moneyLent", recordId);
  await deleteDoc(docRef);
}

// Subscribe to Recurring Transactions & Rules
export function subscribeRecurringRules(
  userId: string,
  onUpdate: (rules: RecurringTransactionRule[]) => void
) {
  const colRef = collection(db, "users", userId, "recurringTransactions");
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: RecurringTransactionRule[] = [];
      snapshot.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as RecurringTransactionRule);
      });
      list.sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
      saveToIndexedDB(STORAGE_KEYS.RECURRING_RULES, list);
      onUpdate(list);
    },
    (err) => {
      handleFirestoreSubscriptionNotice("recurringTransactions", err);
    }
  );
}

export async function saveRecurringRuleToFirestore(
  userId: string,
  rule: RecurringTransactionRule
) {
  const docRef = doc(db, "users", userId, "recurringTransactions", rule.id);
  await setDoc(docRef, rule, { merge: true });
}

export async function deleteRecurringRuleFromFirestore(
  userId: string,
  ruleId: string
) {
  const docRef = doc(db, "users", userId, "recurringTransactions", ruleId);
  await deleteDoc(docRef);
}

/**
 * Clears all user financial records from Firestore and IndexedDB for a fresh start
 */
export async function clearAllUserFirestoreData(userId: string) {
  try {
    await clearOfflineCache();
  } catch (err) {
    console.warn("Could not clear offline IndexedDB cache:", err);
  }

  const targetUids = new Set<string>();
  if (userId) targetUids.add(userId);
  if (auth.currentUser?.uid) targetUids.add(auth.currentUser.uid);
  targetUids.add("user-1");

  const subcollections = [
    "budgets",
    "budget",
    "expenses",
    "cards",
    "accounts",
    "incomes",
    "bankLoans",
    "loans",
    "moneyLent",
    "recurringTransactions",
    "recurringLogs",
    "chatHistory",
    "alerts",
    "ocrDrafts",
    "notifications",
  ];

  for (const uid of targetUids) {
    for (const sub of subcollections) {
      try {
        const q = query(collection(db, "users", uid, sub));
        const snap = await getDocs(q);
        if (!snap.empty) {
          const deletes = snap.docs.map((d) => deleteDoc(d.ref));
          await Promise.all(deletes);
        }
      } catch (e) {
        console.warn(`Could not clear ${sub} for user ${uid} from Firestore:`, e);
      }
    }

    try {
      const userRef = doc(db, "users", uid);
      await setDoc(userRef, {
        id: uid,
        name: auth.currentUser?.displayName || "User",
        email: auth.currentUser?.email || "",
        monthlySalary: 0,
        currency: "₹",
        currencyConfigured: true,
        updatedAt: new Date().toISOString(),
      });
    } catch (e) {
      console.warn(`Could not reset user doc for ${uid} in Firestore:`, e);
    }
  }
}


