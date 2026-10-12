import React, { useState } from 'react';
import {
  Sliders,
  Key,
  Sparkles,
  Shield,
  Eye,
  EyeOff,
  Check,
  Save,
  Lock,
} from 'lucide-react';
import { AdminSystemSettings, AiProvider } from '../types';

interface SystemSettingsPanelProps {
  settings: AdminSystemSettings;
  apiKeysStatus?: Record<string, any>;
  onSaveSettings: (
    settings: Partial<AdminSystemSettings>,
    apiKeys?: Record<string, string>
  ) => Promise<void>;
}

export const SystemSettingsPanel: React.FC<SystemSettingsPanelProps> = ({
  settings: initialSettings,
  apiKeysStatus = {},
  onSaveSettings,
}) => {
  const [settings, setSettings] = useState<AdminSystemSettings>(initialSettings);
  const [geminiKey, setGeminiKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [zaiKey, setZaiKey] = useState('');
  const [showKeys, setShowKeys] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const apiKeys = apiKeysStatus || {};

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    const keysToUpdate: Record<string, string> = {};
    if (geminiKey.trim()) keysToUpdate.gemini = geminiKey.trim();
    if (openaiKey.trim()) keysToUpdate.openai = openaiKey.trim();
    if (zaiKey.trim()) keysToUpdate.zai = zaiKey.trim();

    try {
      await onSaveSettings(settings, Object.keys(keysToUpdate).length > 0 ? keysToUpdate : undefined);
      setSaveSuccess(true);
      setGeminiKey('');
      setOpenaiKey('');
      setZaiKey('');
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
            <Sliders className="w-5 h-5 text-sky-400" /> System AI Parameters & Infrastructure
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Global controls for multimodal vision inference, AI fallback routing, and risk tolerance.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-sky-600/20 transition"
        >
          {isSaving ? (
            'Saving Settings...'
          ) : saveSuccess ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" /> Saved Successfully!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> Save System Settings
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Active AI Provider & Models */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-400" /> AI Provider & Multimodal Vision
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">
              Active Primary AI Engine
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['gemini', 'openai', 'zai'] as const).map((prov) => (
                <button
                  type="button"
                  key={prov}
                  onClick={() => setSettings({ ...settings, activeAiProvider: prov })}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                    settings.activeAiProvider === prov
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {prov.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Google Gemini Vision Model
            </label>
            <input
              type="text"
              value={settings.geminiModel}
              onChange={(e) => setSettings({ ...settings, geminiModel: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              OpenAI Fallback Model
            </label>
            <input
              type="text"
              value={settings.openaiModel}
              onChange={(e) => setSettings({ ...settings, openaiModel: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Z.ai GLM Model
            </label>
            <input
              type="text"
              value={settings.zaiModel}
              onChange={(e) => setSettings({ ...settings, zaiModel: e.target.value })}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-mono"
            />
          </div>
        </div>

        {/* Card 2: Masked API Keys */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Key className="w-4 h-4 text-amber-400" /> API Credentials (Encrypted)
            </h3>
            <button
              type="button"
              onClick={() => setShowKeys(!showKeys)}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
            >
              {showKeys ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showKeys ? 'Hide' : 'Reveal'}
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-400">Google Gemini API Key</span>
              <span className="text-[11px] font-mono text-emerald-400">
                {apiKeys?.gemini?.maskedKey || 'AIza••••••••0194'}
              </span>
            </div>
            <input
              type={showKeys ? 'text' : 'password'}
              placeholder="Paste new Gemini key to update..."
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-mono"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-400">OpenAI Secret Key</span>
              <span className="text-[11px] font-mono text-slate-400">
                {apiKeys?.openai?.isConfigured ? 'sk-••••••••' : 'Not configured'}
              </span>
            </div>
            <input
              type={showKeys ? 'text' : 'password'}
              placeholder="Paste new OpenAI key to update..."
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-mono"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-400">Z.ai API Key</span>
              <span className="text-[11px] font-mono text-slate-400">
                {apiKeys?.zai?.isConfigured ? 'zai-••••••••' : 'Not configured'}
              </span>
            </div>
            <input
              type={showKeys ? 'text' : 'password'}
              placeholder="Paste new Z.ai key to update..."
              value={zaiKey}
              onChange={(e) => setZaiKey(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-mono"
            />
          </div>
        </div>

        {/* Card 3: Financial Guardrails & Thresholds */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5 lg:col-span-2">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" /> Guardrails, Risk Governance & System Currency
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Default System Currency
              </label>
              <input
                type="text"
                value={settings.defaultCurrency}
                onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Fiduciary Strictness Level
              </label>
              <select
                value={settings.fiduciaryStrictness}
                onChange={(e) =>
                  setSettings({ ...settings, fiduciaryStrictness: e.target.value as any })
                }
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white"
              >
                <option value="strict">Strict (Zero unnecessary spend)</option>
                <option value="balanced">Balanced (50/30/20 standard)</option>
                <option value="growth">Growth (Aggressive wealth accumulation)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Budget Warning Trigger ({settings.warningThresholdPercent}%)
              </label>
              <input
                type="range"
                min="50"
                max="95"
                value={settings.warningThresholdPercent}
                onChange={(e) =>
                  setSettings({ ...settings, warningThresholdPercent: Number(e.target.value) })
                }
                className="w-full accent-sky-500 mt-2"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
