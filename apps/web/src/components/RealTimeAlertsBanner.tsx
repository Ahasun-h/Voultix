import React from "react";
import { AlertTriangle, AlertOctagon, Info, Check, X, BellRing, ArrowRight } from "lucide-react";
import { BudgetAlert } from "../types";

interface RealTimeAlertsBannerProps {
  alerts: BudgetAlert[];
  isOpen: boolean;
  onClose: () => void;
  onDismissAlert: (id: string) => void;
  onMarkAllAsRead: () => void;
  onNavigateToBudget: () => void;
  onOpenPushManager?: () => void;
  currency?: string;
}

export const RealTimeAlertsBanner: React.FC<RealTimeAlertsBannerProps> = ({
  alerts,
  isOpen,
  onClose,
  onDismissAlert,
  onMarkAllAsRead,
  onNavigateToBudget,
  onOpenPushManager,
  currency = "₹",
}) => {
  const criticalAlerts = alerts.filter((a) => a.type === "danger" && !a.read);
  const unreadAlerts = alerts.filter((a) => !a.read);

  // Helper to dynamically adapt currency symbols in static or generated alert strings
  const formatAlertText = (text: string) => {
    if (!currency || currency === "₹") return text;
    return text.replace(/₹/g, currency);
  };

  return (
    <>
      {/* Modern Floating Glassmorphic Critical Warning Card */}
      {criticalAlerts.length > 0 && !isOpen && (
        <div className="max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 pt-3">
          <div
            id="real-time-critical-alert-banner"
            className="bg-white/95 backdrop-blur-xl border border-rose-300/80 shadow-md shadow-rose-950/5 rounded-2xl p-3 sm:px-4 sm:py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3 text-xs transition-all animate-fadeIn"
          >
            {/* Left: Icon & Alert Summary */}
            <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0 flex-1 w-full">
              <div className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-300/60 flex items-center justify-center shrink-0 text-rose-600 shadow-2xs mt-0.5 sm:mt-0">
                <AlertOctagon className="w-4 h-4 animate-pulse" />
              </div>
              <div className="min-w-0 flex-1 flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-rose-600 text-white shadow-2xs shrink-0">
                  ⚠️ Budget Warning
                </span>
                <span className="font-bold text-slate-900 text-xs sm:text-sm whitespace-nowrap">
                  {criticalAlerts[0].title.replace(/^Critical Budget Breach:\s*/i, "").replace(/^Over-Budget Warning:\s*/i, "")}:
                </span>
                <span className="font-medium text-slate-600 text-xs sm:text-sm truncate">
                  {formatAlertText(criticalAlerts[0].message)}
                </span>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center justify-end w-full sm:w-auto gap-2 shrink-0 pt-1 sm:pt-0 border-t border-rose-100 sm:border-t-0">
              <button
                type="button"
                id="banner-review-budget-btn"
                onClick={onNavigateToBudget}
                className="px-3 sm:px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Review Budget</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                id="banner-dismiss-btn"
                onClick={() => onDismissAlert(criticalAlerts[0].id)}
                className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                title="Dismiss warning banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alerts Slide-over Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div
            id="alerts-drawer-panel"
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200"
          >
            {/* Header */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BellRing className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold font-display text-sm tracking-tight">Real-Time Budget Alerts</h3>
                {unreadAlerts.length > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-500 rounded-full">
                    {unreadAlerts.length} New
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadAlerts.length > 0 && (
                  <button
                    onClick={onMarkAllAsRead}
                    className="text-[11px] text-slate-300 hover:text-white underline underline-offset-2"
                  >
                    Mark read
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Web Push Notification Shortcut */}
            {onOpenPushManager && (
              <div className="px-4 py-2.5 bg-gradient-to-r from-indigo-50 to-emerald-50 border-b border-indigo-100/80 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-indigo-950">
                  <div className="w-6 h-6 rounded-lg bg-indigo-600/10 text-indigo-700 flex items-center justify-center shrink-0">
                    <BellRing className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-bold block leading-tight">Web Push Notification Alerts</span>
                    <span className="text-[10px] text-slate-500">Live OS banners for PC & Mobile</span>
                  </div>
                </div>
                <button
                  type="button"
                  id="open-push-center-from-alerts-btn"
                  onClick={() => {
                    onClose();
                    onOpenPushManager();
                  }}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold rounded-lg shadow-2xs transition-colors cursor-pointer shrink-0"
                >
                  Configure Push
                </button>
              </div>
            )}

            {/* Alert List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {alerts.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <Check className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
                  <p className="font-semibold text-sm text-slate-700">All Budgets Within Limits</p>
                  <p className="text-xs text-slate-400 mt-1">
                    No overspending alerts right now. Keep up the disciplined spending!
                  </p>
                </div>
              ) : (
                alerts.map((alert) => {
                  const isDanger = alert.type === "danger";
                  const isWarning = alert.type === "warning";

                  return (
                    <div
                      key={alert.id}
                      id={`alert-card-${alert.id}`}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isDanger
                          ? "bg-rose-50/70 border-rose-200 text-rose-900"
                          : isWarning
                          ? "bg-amber-50/70 border-amber-200 text-amber-900"
                          : "bg-blue-50/70 border-blue-200 text-blue-900"
                      } ${!alert.read ? "ring-2 ring-emerald-500/20 shadow-xs" : "opacity-80"}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          {isDanger ? (
                            <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                          ) : isWarning ? (
                            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                          ) : (
                            <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-xs">{alert.title}</h4>
                              {!alert.read && (
                                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                              )}
                            </div>
                            <p className="text-xs mt-1 leading-relaxed">{formatAlertText(alert.message)}</p>
                            <span className="text-[10px] text-slate-400 block mt-2">{alert.timestamp}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => onDismissAlert(alert.id)}
                          className="text-slate-400 hover:text-slate-700 p-1"
                          title="Dismiss alert"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Checked automatically against your budgets</span>
              <button
                onClick={() => {
                  onClose();
                  onNavigateToBudget();
                }}
                className="font-bold text-emerald-600 hover:text-emerald-700 underline"
              >
                Adjust Category Limits
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
