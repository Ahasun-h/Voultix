import React, { useState, useEffect } from "react";
import {
  Bell,
  BellRing,
  CheckCircle2,
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Smartphone,
  Monitor,
  Send,
  Clock,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
  CreditCard,
  Wallet,
  Receipt,
  RotateCcw,
  Check,
  ArrowRight,
  Trash2,
} from "lucide-react";
import {
  getDeviceInfo,
  getNotificationPermission,
  requestPushPermission,
  triggerPushNotification,
  PUSH_NOTIFICATION_PRESETS,
  getStoredNotifications,
  saveStoredNotifications,
  DeviceInfo,
} from "../services/notifications";
import { PushNotificationItem, PushNotificationPreferences, BudgetAlert } from "../types";

interface PushNotificationManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
  onNavigateToTab?: (tab: string) => void;
  alerts?: BudgetAlert[];
  onDismissAlert?: (id: string) => void;
  onMarkAllAlertsRead?: () => void;
}

export const PushNotificationManager: React.FC<PushNotificationManagerProps> = ({
  isOpen,
  onClose,
  currency,
  onNavigateToTab,
  alerts = [],
  onDismissAlert,
  onMarkAllAlertsRead,
}) => {
  const [activeTab, setActiveTab] = useState<"push" | "alerts" | "settings">("push");
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    type: "pc",
    os: "Detecting...",
    browser: "Detecting...",
    isPWA: false,
  });
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [customTitle, setCustomTitle] = useState<string>("");
  const [customBody, setCustomBody] = useState<string>("");
  const [useCustomMessage, setUseCustomMessage] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [notifications, setNotifications] = useState<PushNotificationItem[]>([]);
  const [preferences, setPreferences] = useState<PushNotificationPreferences>({
    budgetAlerts: true,
    dailyReminder: true,
    billDueDates: true,
    aiAdvisorTips: true,
    salaryCredit: true,
  });

  // Refresh status on open
  useEffect(() => {
    if (isOpen) {
      setDeviceInfo(getDeviceInfo());
      setPermission(getNotificationPermission());
      setNotifications(getStoredNotifications());
    }
  }, [isOpen]);

  // Real-time listener for incoming push events
  useEffect(() => {
    const handlePushEvent = () => {
      setNotifications(getStoredNotifications());
    };
    window.addEventListener("voultix_push_notification", handlePushEvent);
    return () => window.removeEventListener("voultix_push_notification", handlePushEvent);
  }, []);

  // Countdown timer for scheduled push
  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      handleDispatchPush(true);
      return;
    }
    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  if (!isOpen) return null;

  // Request browser permission
  const handleRequestPermission = async () => {
    try {
      const result = await requestPushPermission();
      setPermission(result);
      if (result === "granted") {
        setStatusFeedback("Permission granted! Real-time OS push notifications are now active on your device.");
        // Send a celebratory welcome push
        await triggerPushNotification({
          title: "Voultix Push Notifications Active! 🔔",
          body: `Real-time financial alerts, budget warnings, and daily reminders are now enabled for your ${deviceInfo.type === "mobile" ? "Mobile device" : "PC / Desktop"}.`,
          category: "budget",
        });
        setNotifications(getStoredNotifications());
      } else if (result === "denied") {
        setStatusFeedback("Notifications were blocked. Please enable them in your browser or device settings to receive alerts.");
      }
    } catch (err: any) {
      setStatusFeedback(err.message || "Failed to request permission.");
    }
  };

  // Dispatch push immediately or after countdown
  const handleDispatchPush = async (isScheduled = false) => {
    setIsSending(true);
    setStatusFeedback(null);

    const preset = PUSH_NOTIFICATION_PRESETS[selectedPresetIndex];
    const title = useCustomMessage ? customTitle || "Voultix Alert" : preset.title;
    const body = useCustomMessage ? customBody || "New update in your account." : preset.body;
    const category = preset.category;

    try {
      const res = await triggerPushNotification({
        title,
        body,
        category,
      });

      setNotifications(getStoredNotifications());
      if (res.deliveredVia === "service-worker" || res.deliveredVia === "web-notification") {
        setStatusFeedback(`Push sent to your ${deviceInfo.type === "pc" ? "PC Desktop" : "Mobile device"}! Check your screen corner or notification shade.`);
      } else {
        setStatusFeedback(res.message || "Notification recorded in your in-app activity log.");
      }
    } catch (err: any) {
      setStatusFeedback(`Could not deliver push: ${err.message}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleSchedule5Sec = () => {
    setCountdown(5);
    setStatusFeedback("Push scheduled in 5 seconds. You can switch tabs or minimize to test background delivery!");
  };

  const handleClearHistory = () => {
    saveStoredNotifications([]);
    setNotifications([]);
  };

  const handleTogglePref = (key: keyof PushNotificationPreferences) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const unreadAlertsCount = alerts.filter((a) => !a.read).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[90dvh]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shadow-inner">
              <BellRing className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold flex items-center gap-2">
                Push Notifications Center
                <span className="text-[10px] px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded-full font-mono border border-emerald-500/30">
                  PC & Mobile
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Real-time financial alerts, budget warnings, and daily reminders
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-4 sm:px-6 pt-2 bg-slate-900 border-b border-slate-800 text-xs shrink-0">
          <button
            type="button"
            id="push-tab-dispatcher-btn"
            onClick={() => setActiveTab("push")}
            className={`px-3 py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "push"
                ? "border-emerald-400 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Push Center & Test</span>
          </button>
          <button
            type="button"
            id="push-tab-alerts-btn"
            onClick={() => setActiveTab("alerts")}
            className={`px-3 py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "alerts"
                ? "border-emerald-400 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Live Budget Alerts</span>
            {unreadAlertsCount > 0 && (
              <span className="px-1.5 py-0.5 bg-rose-500 text-white text-[10px] font-bold rounded-full">
                {unreadAlertsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            id="push-tab-settings-btn"
            onClick={() => setActiveTab("settings")}
            className={`px-3 py-2 font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === "settings"
                ? "border-emerald-400 text-emerald-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Preferences & Device</span>
          </button>
        </div>

        {/* Permission Warning Hero Banner */}
        {permission !== "granted" && (
          <div className="px-4 sm:px-6 py-2.5 bg-gradient-to-r from-amber-500/15 via-amber-500/25 to-amber-500/15 border-b border-amber-300 text-amber-950 text-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 font-medium">
              <Bell className="w-4 h-4 text-amber-700 animate-bounce" />
              <span>
                <strong>OS Push Notifications Not Enabled:</strong> Allow browser push to receive instant lock-screen & desktop popups.
              </span>
            </div>
            <button
              type="button"
              id="header-enable-push-permission-btn"
              onClick={handleRequestPermission}
              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-all active:scale-95 shadow-xs cursor-pointer"
            >
              Enable OS Push Now
            </button>
          </div>
        )}

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6 overflow-y-auto text-sm text-slate-700 flex-1">
          {/* Feedback Message */}
          {statusFeedback && (
            <div className="p-3 bg-indigo-50 border border-indigo-200 text-indigo-900 rounded-2xl text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>{statusFeedback}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusFeedback(null)}
                className="text-indigo-400 hover:text-indigo-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* TAB 1: PUSH DISPATCHER & RECENT PUSH LOG */}
          {activeTab === "push" && (
            <>
              {/* Interactive Test Suite */}
              <div className="p-4 bg-gradient-to-br from-slate-50 to-emerald-50/40 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Send className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      Test Push Dispatcher (PC & Mobile)
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUseCustomMessage(!useCustomMessage)}
                    className="text-[11px] text-emerald-700 hover:underline font-semibold cursor-pointer"
                  >
                    {useCustomMessage ? "Use Preset Alerts" : "Write Custom Alert"}
                  </button>
                </div>

                {!useCustomMessage ? (
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-slate-600 block">
                      Select Financial Scenario to Simulate:
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {PUSH_NOTIFICATION_PRESETS.map((preset, index) => {
                        const isSelected = selectedPresetIndex === index;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setSelectedPresetIndex(index)}
                            className={`text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                              isSelected
                                ? "bg-white border-emerald-500 shadow-xs ring-1 ring-emerald-500"
                                : "bg-white/80 border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <div className="font-bold text-slate-900 truncate flex items-center justify-between">
                              <span>{preset.title}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                              {preset.body}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div>
                      <label className="text-xs font-medium text-slate-600 block mb-1">
                        Notification Title:
                      </label>
                      <input
                        type="text"
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                        placeholder="e.g., 💳 HDFC Credit Card Bill Due"
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-600 block mb-1">
                        Notification Body Text:
                      </label>
                      <input
                        type="text"
                        value={customBody}
                        onChange={(e) => setCustomBody(e.target.value)}
                        placeholder="e.g., Your statement of ₹3,450 is ready. Due in 5 days."
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                )}

                {/* Push Action Controls */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    id="send-push-now-btn"
                    disabled={isSending || countdown !== null}
                    onClick={() => handleDispatchPush(false)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSending ? "Sending Push..." : "Send Push Immediately"}</span>
                  </button>

                  <button
                    type="button"
                    id="schedule-push-5s-btn"
                    disabled={isSending || countdown !== null}
                    onClick={handleSchedule5Sec}
                    className="flex items-center gap-2 px-3.5 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs rounded-xl shadow-2xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5 text-indigo-600" />
                    <span>
                      {countdown !== null ? `Triggering in ${countdown}s...` : "Schedule in 5s (Test Background)"}
                    </span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 italic">
                  💡 Tip: Click "Schedule in 5s", then minimize your browser or switch apps to verify lock screen and desktop OS popups!
                </p>
              </div>

              {/* Activity / Delivery Log */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-500" />
                    Recent Push Notifications Log ({notifications.length})
                  </h3>
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="text-[11px] text-slate-400 hover:text-rose-600 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Clear Log</span>
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
                    No push notifications logged yet. Try triggering a test alert above!
                  </div>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className="p-3 bg-white rounded-xl border border-slate-200 text-xs shadow-2xs flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate">{notif.title}</div>
                          <p className="text-[11px] text-slate-600 mt-0.5">{notif.body}</p>
                          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-2">
                            <span>{notif.timestamp}</span>
                            <span>•</span>
                            <span className="capitalize">{notif.category}</span>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md border border-emerald-200 shrink-0">
                          Delivered
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: LIVE BUDGET ALERTS */}
          {activeTab === "alerts" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Live Account & Budget Alerts ({alerts.length})
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Automatic breach alerts triggered by transactions and expenses
                  </p>
                </div>
                {unreadAlertsCount > 0 && onMarkAllAlertsRead && (
                  <button
                    type="button"
                    onClick={onMarkAllAlertsRead}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
                  >
                    Mark All as Read
                  </button>
                )}
              </div>

              {alerts.length === 0 ? (
                <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                  <h4 className="text-xs font-bold text-slate-800">All Budgets Within Healthy Limits</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    No active category overspending or critical debt warnings.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {alerts.map((alert) => {
                    const isDanger = alert.type === "danger";
                    const isWarning = alert.type === "warning";
                    return (
                      <div
                        key={alert.id}
                        className={`p-3.5 rounded-2xl border transition-all ${
                          isDanger
                            ? "bg-rose-50/80 border-rose-200 text-rose-950"
                            : isWarning
                            ? "bg-amber-50/80 border-amber-200 text-amber-950"
                            : "bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div className="mt-0.5 shrink-0">
                              {isDanger ? (
                                <AlertOctagon className="w-4 h-4 text-rose-600" />
                              ) : isWarning ? (
                                <AlertTriangle className="w-4 h-4 text-amber-600" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-xs truncate">{alert.title}</div>
                              <p className="text-[11px] opacity-90 mt-0.5">{alert.message}</p>
                              <span className="text-[10px] opacity-60 mt-1 block">
                                {alert.timestamp}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {onNavigateToTab && (
                              <button
                                type="button"
                                onClick={() => {
                                  onNavigateToTab("budget_planner");
                                  onClose();
                                }}
                                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-[11px] font-bold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <span>Review</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                            {onDismissAlert && (
                              <button
                                type="button"
                                onClick={() => onDismissAlert(alert.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                                title="Dismiss alert"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DEVICE & PREFERENCES */}
          {activeTab === "settings" && (
            <div className="space-y-5">
              {/* Device & Permission Status Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Device Info */}
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                    {deviceInfo.type === "mobile" ? (
                      <Smartphone className="w-5 h-5" />
                    ) : (
                      <Monitor className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Target Device
                    </div>
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {deviceInfo.os} ({deviceInfo.browser})
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {deviceInfo.type === "mobile" ? "Mobile Web & PWA Ready" : "Desktop Web Push Supported"}
                    </div>
                  </div>
                </div>

                {/* Permission State */}
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        permission === "granted"
                          ? "bg-emerald-100 text-emerald-700"
                          : permission === "denied"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {permission === "granted" ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : permission === "denied" ? (
                        <AlertCircle className="w-5 h-5" />
                      ) : (
                        <Bell className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Push Permission
                      </div>
                      <div className="text-xs font-bold text-slate-900 capitalize">
                        {permission === "granted"
                          ? "Active & Granted"
                          : permission === "denied"
                          ? "Blocked in Browser"
                          : "Prompt Needed"}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {permission === "granted"
                          ? "OS Push banners active"
                          : permission === "denied"
                          ? "Allow in site settings"
                          : "Click to enable"}
                      </div>
                    </div>
                  </div>

                  {permission !== "granted" && (
                    <button
                      type="button"
                      id="enable-push-permission-btn"
                      onClick={handleRequestPermission}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0 cursor-pointer"
                    >
                      Enable Push
                    </button>
                  )}
                </div>
              </div>

              {/* Notification Category Preferences */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Settings className="w-4 h-4 text-slate-500" />
                  Push Notification Triggers
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { key: "budgetAlerts", label: "80% & 100% Budget Limits", desc: "Alert when close to spending caps" },
                    { key: "salaryCredit", label: "Monthly Salary Credited", desc: "Instant alert on payday arrival" },
                    { key: "dailyReminder", label: "Daily Expense Log Reminder", desc: "Evening prompt to scan receipts" },
                    { key: "billDueDates", label: "Credit Card & Bill Due Dates", desc: "3-day and 1-day payment warnings" },
                    { key: "aiAdvisorTips", label: "AI Fiduciary Advice", desc: "Proactive cashflow & savings tips" },
                  ].map((item) => {
                    const active = preferences[item.key as keyof PushNotificationPreferences];
                    return (
                      <div
                        key={item.key}
                        onClick={() => handleTogglePref(item.key as keyof PushNotificationPreferences)}
                        className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200 flex items-center justify-between cursor-pointer transition-colors"
                      >
                        <div>
                          <div className="text-xs font-bold text-slate-900">{item.label}</div>
                          <div className="text-[10px] text-slate-500">{item.desc}</div>
                        </div>
                        <div
                          className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ${
                            active ? "bg-emerald-600" : "bg-slate-300"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full bg-white transition-transform ${
                              active ? "translate-x-4" : "translate-x-0"
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Encrypted Web Push via W3C Push API</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
