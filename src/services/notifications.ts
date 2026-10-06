import { PushNotificationItem, PushNotificationPreferences } from "../types";

export type NotificationDeviceType = "pc" | "mobile" | "unknown";

export interface DeviceInfo {
  type: NotificationDeviceType;
  os: string;
  browser: string;
  isPWA: boolean;
}

// Detect operating system and device platform
export function getDeviceInfo(): DeviceInfo {
  const ua = navigator.userAgent || "";
  let os = "Unknown OS";
  let type: NotificationDeviceType = "pc";

  if (/Windows/i.test(ua)) os = "Windows PC";
  else if (/Macintosh|Mac OS X/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua) && !/Android/i.test(ua)) os = "Linux PC";
  else if (/Android/i.test(ua)) {
    os = "Android Mobile";
    type = "mobile";
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    os = "iOS Apple";
    type = "mobile";
  }

  let browser = "Browser";
  if (/Chrome/i.test(ua) && !/Edg/i.test(ua)) browser = "Google Chrome";
  else if (/Edg/i.test(ua)) browser = "Microsoft Edge";
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = "Apple Safari";
  else if (/Firefox/i.test(ua)) browser = "Mozilla Firefox";

  const isPWA = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true;

  return { type, os, browser, isPWA };
}

// Check notification support
export function isPushNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

// Check service worker support
export function isServiceWorkerSupported(): boolean {
  return typeof window !== "undefined" && "serviceWorker" in navigator;
}

// Get current permission status
export function getNotificationPermission(): NotificationPermission | "unsupported" {
  if (!isPushNotificationSupported()) return "unsupported";
  return Notification.permission;
}

let swRegistration: ServiceWorkerRegistration | null = null;
let swRegistrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;

// Register Service Worker for Push Notifications
// Idempotent: StrictMode double-mounting (and repeated calls) share a single
// registration instead of registering and logging twice.
export function registerPushServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!isServiceWorkerSupported()) return Promise.resolve(null);
  if (swRegistration) return Promise.resolve(swRegistration);
  if (!swRegistrationPromise) {
    swRegistrationPromise = navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((reg) => {
        swRegistration = reg;
        console.log("Service Worker registered successfully for Web Push:", reg.scope);
        return reg;
      })
      .catch((error) => {
        console.warn("Service Worker registration notice:", error);
        swRegistrationPromise = null; // allow a retry on the next call
        return null;
      });
  }
  return swRegistrationPromise;
}

// Request Notification Permission from the OS/Browser
export async function requestPushPermission(): Promise<NotificationPermission> {
  if (!isPushNotificationSupported()) {
    throw new Error("Web Push notifications are not supported on this browser/environment.");
  }

  // Register the service worker first if available
  await registerPushServiceWorker();

  const permission = await Notification.requestPermission();
  return permission;
}

// Storage key for notification history
const NOTIFICATIONS_STORAGE_KEY = "voultix_push_history";

export function getStoredNotifications(): PushNotificationItem[] {
  try {
    const stored = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY) || localStorage.getItem("finvault_push_history");
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    return [];
  }
}

export function saveStoredNotifications(items: PushNotificationItem[]) {
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(items.slice(0, 30)));
  } catch (e) {
    console.warn("Could not save push notification history:", e);
  }
}

// Play modern acoustic chime for notifications
export function playNotificationChime(): void {
  try {
    if (typeof window === "undefined") return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    // First tone (523.25 Hz - C5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(523.25, now);
    gain1.gain.setValueAtTime(0.08, now);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.35);

    // Second harmonic tone (783.99 Hz - G5)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(783.99, now + 0.1);
    gain2.gain.setValueAtTime(0.09, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.5);
  } catch (e) {
    // AudioContext might be awaiting user interaction or blocked
  }
}

// Send a push notification immediately to the OS notification center (PC & Mobile)
export async function triggerPushNotification(params: {
  title: string;
  body: string;
  category?: "budget" | "salary" | "reminder" | "bill" | "ai";
  url?: string;
  tag?: string;
}): Promise<{ success: boolean; deliveredVia: "service-worker" | "web-notification" | "simulated"; message?: string }> {
  const { title, body, category = "budget", url = "/", tag = `voultix-${Date.now()}` } = params;

  // Record into history
  const newItem: PushNotificationItem = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    title,
    body,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " Today",
    category,
    url,
    read: false,
  };

  const existing = getStoredNotifications();
  saveStoredNotifications([newItem, ...existing]);

  // Dispatch custom window event for instant in-app reactivity
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent("voultix_push_notification", { detail: newItem }));
    } catch (e) {}
  }

  // Play auditory push notification chime
  playNotificationChime();

  // Check permission
  const perm = getNotificationPermission();

  if (perm === "granted") {
    // 1. Try Service Worker showNotification first (native PC & Mobile Web Push)
    if (isServiceWorkerSupported()) {
      try {
        const reg = swRegistration || (await navigator.serviceWorker.ready);
        if (reg && reg.showNotification) {
          await reg.showNotification(title, {
            body,
            icon: "/assets/icon.png",
            badge: "/assets/badge.png",
            vibrate: [200, 100, 200],
            tag,
            renotify: true,
            data: { url },
          } as any);
          return { success: true, deliveredVia: "service-worker" };
        }
      } catch (err) {
        console.warn("ServiceWorker showNotification failed, trying fallback:", err);
      }
    }

    // 2. Fallback to Window Notification constructor
    try {
      const n = new Notification(title, {
        body,
        icon: "/assets/icon.png",
        badge: "/assets/badge.png",
        tag,
      } as any);
      n.onclick = () => {
        window.focus();
        n.close();
      };
      return { success: true, deliveredVia: "web-notification" };
    } catch (err) {
      console.warn("Window Notification fallback notice:", err);
    }
  }

  // 3. If in iframe sandbox or permission not granted, return simulated delivery
  return {
    success: true,
    deliveredVia: "simulated",
    message: perm === "denied" 
      ? "Browser notifications blocked. Notification stored in in-app alerts."
      : "Delivered to in-app notification center. Enable browser push for OS banners."
  };
}

// Preset Financial Push Notification Scenarios
export const PUSH_NOTIFICATION_PRESETS = [
  {
    id: "preset-budget-alert",
    title: "🚨 Budget Alert: 85% Limit Exceeded",
    body: "You've spent ₹7,140 out of your ₹8,400 Food & Dining budget this month. 4 days remaining.",
    category: "budget" as const,
    description: "Instant trigger when expense approaches monthly category threshold.",
  },
  {
    id: "preset-salary-credit",
    title: "💰 Salary Deposit Credited: ₹32,300",
    body: "Your monthly salary has arrived in HDFC Salary Account. 50/30/20 budget allocated.",
    category: "salary" as const,
    description: "Automated monthly payroll alert with automatic budget allocation summary.",
  },
  {
    id: "preset-daily-reminder",
    title: "🧾 Daily Expense Evening Check-in",
    body: "Did you spend anything on coffee, groceries, or travel today? Scan your receipts before bed!",
    category: "reminder" as const,
    description: "Daily reminder for mobile and desktop users to maintain healthy tracking habits.",
  },
  {
    id: "preset-bill-due",
    title: "💳 Credit Card Payment Due in 3 Days",
    body: "HDFC Regalia total bill ₹4,850 due on 25th. Pay now to avoid 3.5% late interest charge.",
    category: "bill" as const,
    description: "Timely bill payment reminder to safeguard credit health score.",
  },
  {
    id: "preset-ai-tip",
    title: "🤖 AI Financial Advisor Recommendation",
    body: "Your Emergency Shield runway is now 4.2 months. You're in a great position to start an index SIP.",
    category: "ai" as const,
    description: "Smart wealth tips personalized to your live savings and spending ratio.",
  },
];
