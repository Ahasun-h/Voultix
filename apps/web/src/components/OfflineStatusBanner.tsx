import React from "react";
import { WifiOff, Database, ShieldAlert, ArrowRight, RefreshCw, Info } from "lucide-react";

interface OfflineStatusBannerProps {
  isOnline: boolean;
  isSimulatedOffline: boolean;
  onOpenOfflineModal: () => void;
  cachedItemsCount?: number;
}

export const OfflineStatusBanner: React.FC<OfflineStatusBannerProps> = ({
  isOnline,
  isSimulatedOffline,
  onOpenOfflineModal,
  cachedItemsCount,
}) => {
  const isOffline = !isOnline || isSimulatedOffline;

  if (!isOffline) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-amber-950/90 via-slate-900/95 to-amber-950/90 border-b border-amber-500/40 text-amber-200 px-4 py-2.5 shadow-md relative z-40">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs">
        <div className="flex items-center gap-2.5 text-left">
          <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
            <WifiOff className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <span className="font-semibold text-amber-100 flex items-center gap-1.5">
              <span>Offline Mode Active • Local Storage Active</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono border border-emerald-500/30">
                IndexedDB & Local Storage
              </span>
              {isSimulatedOffline && (
                <span className="text-[10px] bg-slate-800 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/40 font-bold">
                  TEST SIMULATION
                </span>
              )}
            </span>
            <p className="text-[11px] text-amber-200/90 hidden md:block">
              Internet disconnected. You can continue adding, editing, and tracking transactions. All changes are saved to Local Storage and will automatically sync with Firebase when reconnected.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {typeof cachedItemsCount === "number" && cachedItemsCount > 0 && (
            <span className="text-[11px] text-slate-300 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700/60 hidden sm:inline-flex items-center gap-1.5">
              <Database className="w-3 h-3 text-cyan-400" />
              <span>{cachedItemsCount} records available</span>
            </span>
          )}
          <button
            onClick={onOpenOfflineModal}
            className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 rounded-lg font-medium transition-all flex items-center gap-1 hover:text-white"
          >
            <span>Storage & Sync Info</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
