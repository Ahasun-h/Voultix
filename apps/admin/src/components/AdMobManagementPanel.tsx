import React, { useState } from 'react';
import {
  Tv,
  Save,
  Check,
  TrendingUp,
  MousePointer,
  DollarSign,
  Play,
  Award,
} from 'lucide-react';
import { AdMobConfig, AdMobStats } from '../types';

interface AdMobManagementPanelProps {
  config: AdMobConfig;
  stats: AdMobStats;
  onSaveConfig: (config: Partial<AdMobConfig>) => Promise<void>;
}

export const AdMobManagementPanel: React.FC<AdMobManagementPanelProps> = ({
  config: initialConfig,
  stats,
  onSaveConfig,
}) => {
  const [config, setConfig] = useState<AdMobConfig>(initialConfig);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await onSaveConfig(config);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Tv className="w-5 h-5 text-sky-400" /> Google AdMob Monetization Engine
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage AdMob unit IDs, sample sponsor rotations, test modes, and Free-tier ad delivery.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-sky-600/20 transition"
        >
          {isSaving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save AdMob Settings'}
        </button>
      </div>

      {/* AdMob Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Impressions</span>
            <TrendingUp className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-xl font-bold text-white mt-1">
            {stats.impressions?.toLocaleString() || 0}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Clicks</span>
            <MousePointer className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-white mt-1">
            {stats.clicks?.toLocaleString() || 0}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Estimated Revenue</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400 mt-1 font-mono">
            ${stats.estimatedEarnings?.toFixed(2) || '0.00'}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Fill Rate</span>
            <Check className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-bold text-white mt-1">{stats.fillRate || 98.6}%</div>
        </div>
      </div>

      {/* Configuration Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-xl">
            <div>
              <div className="text-sm font-bold text-white">Enable AdMob Ads</div>
              <div className="text-xs text-slate-400">Display ads to Free-tier mobile users</div>
            </div>
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
              className="w-5 h-5 accent-sky-500 rounded"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-950 border border-slate-800 rounded-xl">
            <div>
              <div className="text-sm font-bold text-white">Test Mode (Sample Units)</div>
              <div className="text-xs text-slate-400">Use official Google sample ad IDs for dev</div>
            </div>
            <input
              type="checkbox"
              checked={config.testMode}
              onChange={(e) => setConfig({ ...config, testMode: e.target.checked })}
              className="w-5 h-5 accent-sky-500 rounded"
            />
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Google AdMob App ID
            </label>
            <input
              type="text"
              value={config.appId}
              onChange={(e) => setConfig({ ...config, appId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Banner Ad Unit ID
            </label>
            <input
              type="text"
              value={config.bannerAdUnitId}
              onChange={(e) => setConfig({ ...config, bannerAdUnitId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Interstitial Ad Unit ID
            </label>
            <input
              type="text"
              value={config.interstitialAdUnitId}
              onChange={(e) => setConfig({ ...config, interstitialAdUnitId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Rewarded Video Ad Unit ID
            </label>
            <input
              type="text"
              value={config.rewardedAdUnitId}
              onChange={(e) => setConfig({ ...config, rewardedAdUnitId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-mono"
            />
          </div>
        </div>
      </div>
    </form>
  );
};
