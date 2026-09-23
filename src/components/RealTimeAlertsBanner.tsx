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
  currency?: string;
}

export const RealTimeAlertsBanner: React.FC<RealTimeAlertsBannerProps> = ({
  alerts,
  isOpen,
  onClose,
  onDismissAlert,
  onMarkAllAsRead,
  onNavigateToBudget,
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
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-3">
          <div
            id="real-time-critical-alert-banner"
            className="bg-rose-50/90 backdrop-blur-md border border-rose-200/80 rounded-2xl p-3 sm:px-5 sm:py-3 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs sm:text-sm text-rose-950 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-200 flex items-center justify-center shrink-0">
                <AlertOctagon className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-xs sm:text-sm">
                <span className="font-bold text-rose-900">Budget Warning:</span>{" "}
                <span className="font-medium text-rose-800">
                  {criticalAlerts[0].title} — {formatAlertText(criticalAlerts[0].message)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <button
                onClick={onNavigateToBudget}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                <span>Review Budget</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDismissAlert(criticalAlerts[0].id)}
                className="p-1.5 text-rose-400 hover:text-rose-700 rounded-lg hover:bg-rose-100/50 transition-colors"
                title="Dismiss banner"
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
              <span className="text-slate-500 font-medium">Auto-scanned via Gemini AI Budget Monitor</span>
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
