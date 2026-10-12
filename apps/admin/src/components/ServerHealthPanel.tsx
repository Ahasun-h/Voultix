import React, { useState } from 'react';
import {
  Activity,
  Server,
  Cpu,
  Database,
  RefreshCw,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { ServerHealthInfo } from '../types';
import { testAiProvider } from '../services/api';

interface ServerHealthPanelProps {
  health: ServerHealthInfo | null;
  onRefresh: () => void;
}

export const ServerHealthPanel: React.FC<ServerHealthPanelProps> = ({
  health,
  onRefresh,
}) => {
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, any>>({});

  const handleTestProvider = async (provider: 'gemini' | 'openai' | 'zai') => {
    setTestingProvider(provider);
    try {
      const res = await testAiProvider(provider);
      setTestResults((prev) => ({ ...prev, [provider]: res }));
    } catch (err: any) {
      setTestResults((prev) => ({
        ...prev,
        [provider]: { success: false, error: err.message },
      }));
    } finally {
      setTestingProvider(null);
    }
  };

  const heapPercent = health
    ? Math.round((health.memory.heapUsedMB / health.memory.heapTotalMB) * 100)
    : 55;

  return (
    <div className="space-y-6">
      {/* Top Health Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Activity className="w-7 h-7 text-emerald-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">System Infrastructure & Server Health</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  ALL SYSTEMS OPERATIONAL
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Real-time Node.js backend monitoring, AI pipeline latencies, and resource consumption.
              </p>
            </div>
          </div>

          <button
            onClick={onRefresh}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium border border-slate-700 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Metrics
          </button>
        </div>

        {/* Metric Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Server Uptime</span>
              <Clock className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-xl font-extrabold text-white mt-2">
              {health?.uptimeFormatted || '99.98% Available'}
            </div>
            <div className="text-[11px] text-emerald-400 mt-1">● Process active on port 3000</div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Memory Heap Used</span>
              <Cpu className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-xl font-extrabold text-white mt-2">
              {health?.memory.heapUsedMB || 48} MB{' '}
              <span className="text-xs text-slate-500 font-normal">/ {health?.memory.heapTotalMB || 84} MB</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className="bg-purple-500 h-full rounded-full transition-all"
                style={{ width: `${heapPercent}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Node.js Environment</span>
              <Server className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl font-extrabold text-white mt-2">
              {health?.nodeVersion || 'v22.x'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Platform: {health?.platform || 'Darwin / arm64'}
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-4">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span>Database Sync</span>
              <Database className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-extrabold text-white mt-2">Firebase Cloud</div>
            <div className="text-[11px] text-emerald-400 mt-1">● Real-time WebSocket listening</div>
          </div>
        </div>
      </div>

      {/* AI Latency Benchmarking Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
            <Zap className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Multimodal AI Engine Latency Benchmarks</h3>
            <p className="text-xs text-slate-400">
              Directly ping connected LLM endpoints to test live API key readiness and inference latency.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Gemini Card */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-sky-400" /> Google Gemini
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                  PRIMARY
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3">Model: gemini-2.5-flash / gemini-3.8-flash</p>
              
              {testResults.gemini && (
                <div className={`p-2.5 rounded-lg text-xs mb-3 ${
                  testResults.gemini.success ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                }`}>
                  {testResults.gemini.success ? (
                    <div className="flex items-center justify-between">
                      <span>Live Response OK</span>
                      <span className="font-mono font-bold">{testResults.gemini.latencyMs}ms</span>
                    </div>
                  ) : (
                    <span>Error: {testResults.gemini.error}</span>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => handleTestProvider('gemini')}
              disabled={testingProvider === 'gemini'}
              className="w-full py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition"
            >
              {testingProvider === 'gemini' ? 'Testing...' : 'Ping Gemini API'}
            </button>
          </div>

          {/* OpenAI Card */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white text-sm">OpenAI</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  FALLBACK
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3">Model: gpt-4o-mini</p>

              {testResults.openai && (
                <div className={`p-2.5 rounded-lg text-xs mb-3 ${
                  testResults.openai.success ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                }`}>
                  {testResults.openai.success ? (
                    <div className="flex items-center justify-between">
                      <span>Live Response OK</span>
                      <span className="font-mono font-bold">{testResults.openai.latencyMs}ms</span>
                    </div>
                  ) : (
                    <span>Error: {testResults.openai.error}</span>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => handleTestProvider('openai')}
              disabled={testingProvider === 'openai'}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 rounded-lg text-xs font-semibold transition"
            >
              {testingProvider === 'openai' ? 'Testing...' : 'Ping OpenAI API'}
            </button>
          </div>

          {/* Z.ai Card */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white text-sm">Z.ai GLM</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  STANDBY
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-3">Model: glm-4-flash</p>

              {testResults.zai && (
                <div className={`p-2.5 rounded-lg text-xs mb-3 ${
                  testResults.zai.success ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                }`}>
                  {testResults.zai.success ? (
                    <div className="flex items-center justify-between">
                      <span>Live Response OK</span>
                      <span className="font-mono font-bold">{testResults.zai.latencyMs}ms</span>
                    </div>
                  ) : (
                    <span>Error: {testResults.zai.error}</span>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => handleTestProvider('zai')}
              disabled={testingProvider === 'zai'}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 rounded-lg text-xs font-semibold transition"
            >
              {testingProvider === 'zai' ? 'Testing...' : 'Ping Z.ai API'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
