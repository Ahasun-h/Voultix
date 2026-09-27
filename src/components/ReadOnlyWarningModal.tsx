import React from "react";
import { Lock, WifiOff, AlertTriangle, X, Database, CheckCircle2 } from "lucide-react";

interface ReadOnlyWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionName?: string;
  onOpenOfflineInfo?: () => void;
}

export const ReadOnlyWarningModal: React.FC<ReadOnlyWarningModalProps> = ({
  isOpen,
  onClose,
  actionName = "This financial modification",
  onOpenOfflineInfo,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100">Action Restricted</h3>
            <p className="text-xs text-amber-400 font-medium flex items-center gap-1.5 mt-0.5">
              <WifiOff className="w-3.5 h-3.5" /> Read-Only Offline Mode
            </p>
          </div>
        </div>

        <div className="p-3.5 bg-slate-800/80 border border-slate-700/80 rounded-xl mb-4 text-xs text-slate-300 space-y-2">
          <p>
            <strong className="text-white">{actionName}</strong> is disabled because you are currently offline.
          </p>
          <p className="text-slate-400">
            All your financial records, accounts, and insights are safely preserved and fully readable through <strong className="text-cyan-400 font-mono">localForage IndexedDB</strong>. Creating or modifying records is paused until internet connectivity is restored to keep your cloud ledger in perfect sync.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          {onOpenOfflineInfo ? (
            <button
              onClick={() => {
                onClose();
                onOpenOfflineInfo();
              }}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1.5 transition-colors"
            >
              <Database className="w-3.5 h-3.5" />
              View IndexedDB Cache Details
            </button>
          ) : <div />}

          <button
            onClick={onClose}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};
