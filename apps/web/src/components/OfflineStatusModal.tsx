import React, { useState, useEffect } from "react";
import {
  Database,
  Wifi,
  WifiOff,
  RefreshCw,
  HardDrive,
  CheckCircle2,
  AlertTriangle,
  X,
  FileSpreadsheet,
  Layers,
  Lock,
  ExternalLink,
} from "lucide-react";
import { getOfflineCacheStats, OfflineCacheStats, clearOfflineCache } from "../services/offlineStorage";

interface OfflineStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  isOnline: boolean;
  isSimulatedOffline: boolean;
  onToggleSimulateOffline: () => void;
  onForceSyncCache: () => Promise<void>;
  currency: string;
}

export const OfflineStatusModal: React.FC<OfflineStatusModalProps> = ({
  isOpen,
  onClose,
  isOnline,
  isSimulatedOffline,
  onToggleSimulateOffline,
  onForceSyncCache,
  currency,
}) => {
  const [stats, setStats] = useState<OfflineCacheStats | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncSuccess, setSyncSuccess] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"overview" | "details">("overview");

  useEffect(() => {
    if (isOpen) {
      loadStats();
    }
  }, [isOpen, isOnline, isSimulatedOffline]);

  const loadStats = async () => {
    try {
      const data = await getOfflineCacheStats();
      setStats(data);
    } catch (e) {
      console.warn("Could not load offline stats:", e);
    }
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      await onForceSyncCache();
      await loadStats();
      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 3000);
    } catch (e) {
      console.warn("Force sync error:", e);
    } finally {
      setIsSyncing(false);
    }
  };

  if (!isOpen) return null;

  const effectiveOffline = !isOnline || isSimulatedOffline;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative text-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          title="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className={`p-3 rounded-xl ${effectiveOffline ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"}`}>
            {effectiveOffline ? <WifiOff className="w-6 h-6" /> : <Database className="w-6 h-6" />}
          </div>
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              IndexedDB Offline Cache Engine
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                localForage
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              High-performance client-side storage backing Firebase cloud synchronization
            </p>
          </div>
        </div>

        {/* Status Callout Banner */}
        <div className={`p-4 rounded-xl mb-6 border ${effectiveOffline ? "bg-amber-950/40 border-amber-500/30 text-amber-200" : "bg-emerald-950/30 border-emerald-500/30 text-emerald-200"}`}>
          <div className="flex items-start gap-3">
            {effectiveOffline ? (
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <div className="text-sm">
              <div className="font-semibold flex items-center gap-2">
                {effectiveOffline ? "Read-Only Offline Mode Active" : "Online · Cloud & Local Cache Synchronized"}
                {isSimulatedOffline && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-500/30 text-amber-300 border border-amber-500/40">
                    Simulated
                  </span>
                )}
              </div>
              <p className="text-xs mt-1 text-slate-300">
                {effectiveOffline
                  ? "Internet connection is unavailable or offline simulation is enabled. All financial logs, budgets, debts, and accounts are served instantly from IndexedDB in Read-Only mode to protect your ledger."
                  : "Every record modification is mirrored simultaneously to Firebase Cloud Firestore and cached in browser IndexedDB via localForage."}
              </p>
            </div>
          </div>
        </div>

        {/* Storage Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-indigo-400" /> Driver
            </span>
            <div className="text-sm font-semibold text-slate-200 mt-1 truncate" title={stats?.driver || "IndexedDB"}>
              {stats?.driver === "asyncStorage" ? "IndexedDB" : stats?.driver || "IndexedDB"}
            </div>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse"></span> Local Persistent
            </span>
          </div>

          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-cyan-400" /> Database
            </span>
            <div className="text-sm font-semibold text-slate-200 mt-1 truncate">
              VoultixFinanceDB
            </div>
            <span className="text-[10px] text-slate-400 mt-0.5 block truncate">
              financial_records
            </span>
          </div>

          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <FileSpreadsheet className="w-3.5 h-3.5 text-amber-400" /> Total Cached
            </span>
            <div className="text-sm font-semibold text-slate-200 mt-1">
              {stats
                ? stats.counts.expenses +
                  stats.counts.budgetItems +
                  stats.counts.accounts +
                  stats.counts.cards +
                  stats.counts.incomes +
                  stats.counts.bankLoans +
                  stats.counts.moneyLent
                : 0}{" "}
              <span className="text-xs font-normal text-slate-400">items</span>
            </div>
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              7 entity tables
            </span>
          </div>

          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" /> Last Cached
            </span>
            <div className="text-sm font-semibold text-slate-200 mt-1 truncate">
              {stats?.lastSyncTimestamp
                ? new Date(stats.lastSyncTimestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
                : "Active"}
            </div>
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              {stats?.lastSyncTimestamp ? new Date(stats.lastSyncTimestamp).toLocaleDateString() : "Pending"}
            </span>
          </div>
        </div>

        {/* Detailed Entity Breakdown */}
        <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/60 mb-6">
          <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span>IndexedDB Cached Records By Category</span>
            <span className="text-[11px] font-normal text-slate-400">
              Instant offline accessibility
            </span>
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Expenses:</span>
              <span className="font-semibold text-white">{stats?.counts.expenses || 0}</span>
            </div>
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Budgets:</span>
              <span className="font-semibold text-white">{stats?.counts.budgetItems || 0}</span>
            </div>
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Bank Accounts:</span>
              <span className="font-semibold text-white">{stats?.counts.accounts || 0}</span>
            </div>
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Payment Cards:</span>
              <span className="font-semibold text-white">{stats?.counts.cards || 0}</span>
            </div>
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Income Streams:</span>
              <span className="font-semibold text-white">{stats?.counts.incomes || 0}</span>
            </div>
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Bank Loans:</span>
              <span className="font-semibold text-white">{stats?.counts.bankLoans || 0}</span>
            </div>
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Money Lent:</span>
              <span className="font-semibold text-white">{stats?.counts.moneyLent || 0}</span>
            </div>
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">AI Chat Logs:</span>
              <span className="font-semibold text-white">{stats?.counts.chatMessages || 0}</span>
            </div>
          </div>
        </div>

        {/* Read-Only Mode Explanation */}
        <div className="p-3.5 bg-indigo-950/30 border border-indigo-500/20 rounded-xl mb-6 text-xs text-indigo-200">
          <div className="flex items-center gap-2 font-semibold text-indigo-300 mb-1">
            <Lock className="w-4 h-4 text-indigo-400" />
            What is Read-Only Mode in Voultix?
          </div>
          <p className="leading-relaxed text-indigo-200/90">
            When you lose internet connection, Voultix FinVault AI seamlessly switches to Read-Only mode. All your financial calculators, visual analytics charts, bank balances, loan amortizations, and expense histories remain 100% accessible and readable through localForage IndexedDB. Write/edit operations are locked until internet returns to protect against data desynchronization.
          </p>
        </div>

        {/* Interactive Controls & Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <button
            onClick={onToggleSimulateOffline}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
              isSimulatedOffline
                ? "bg-amber-600 hover:bg-amber-500 text-white border-amber-500"
                : "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600"
            }`}
          >
            {isSimulatedOffline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            {isSimulatedOffline ? "Disable Simulated Offline" : "Simulate Offline Mode (Test)"}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleManualSync}
              disabled={isSyncing || effectiveOffline}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border transition-all ${
                effectiveOffline
                  ? "bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-950"
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
              {isSyncing ? "Syncing..." : syncSuccess ? "Synced to IndexedDB!" : "Sync Cache Now"}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
