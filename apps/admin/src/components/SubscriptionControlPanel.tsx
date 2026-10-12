import React, { useState } from 'react';
import {
  Crown,
  DollarSign,
  TrendingUp,
  Ban,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  ShieldAlert,
  Search,
} from 'lucide-react';
import { ManagedUser } from '../types';

interface SubscriptionControlPanelProps {
  users: ManagedUser[];
  onUpdateUserSubscription: (
    userId: string,
    tier: 'free' | 'pro',
    cycle?: 'monthly' | 'annual'
  ) => Promise<void>;
}

export const SubscriptionControlPanel: React.FC<SubscriptionControlPanelProps> = ({
  users,
  onUpdateUserSubscription,
}) => {
  const [search, setSearch] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const proUsers = users.filter((u) => u.subscriptionTier === 'pro');
  const freeUsers = users.filter((u) => u.subscriptionTier !== 'pro');

  const mrr = proUsers.reduce((acc, u) => {
    return acc + (u.billingCycle === 'annual' ? 79.99 / 12 : 9.99);
  }, 0);

  const arr = mrr * 12;

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggleTier = async (user: ManagedUser) => {
    setUpdatingUserId(user.id);
    try {
      const nextTier = user.subscriptionTier === 'pro' ? 'free' : 'pro';
      await onUpdateUserSubscription(user.id, nextTier, user.billingCycle || 'annual');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleCycleChange = async (user: ManagedUser, cycle: 'monthly' | 'annual') => {
    setUpdatingUserId(user.id);
    try {
      await onUpdateUserSubscription(user.id, user.subscriptionTier || 'pro', cycle);
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Subscription Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pro VIP Members</span>
            <Crown className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">{proUsers.length} Users</div>
          <div className="text-xs text-amber-400 font-semibold mt-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Zero Ads & Uncapped Gemini AI
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Free Starter Members</span>
            <span className="text-slate-400">AdMob</span>
          </div>
          <div className="text-2xl font-black text-white mt-2">{freeUsers.length} Users</div>
          <div className="text-xs text-slate-400 mt-1">Monetized via Google AdMob</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Estimated MRR</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2 font-mono">
            ${mrr.toFixed(2)}
          </div>
          <div className="text-xs text-slate-400 mt-1">Normalized Monthly Revenue</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Annual Run-Rate (ARR)</span>
            <TrendingUp className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-sky-400 mt-2 font-mono">
            ${arr.toFixed(2)}
          </div>
          <div className="text-xs text-slate-400 mt-1">Projected Annual Velocity</div>
        </div>
      </div>

      {/* Subscription User Override Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" /> User Subscription Overrides & VIP Access
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Manually grant or revoke Pro VIP tier, manage billing cycles, and verify AdMob ad suppression.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search user..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-6 font-semibold">User</th>
                <th className="py-3.5 px-4 font-semibold">Current Tier</th>
                <th className="py-3.5 px-4 font-semibold">Billing Cycle</th>
                <th className="py-3.5 px-4 font-semibold">AdMob Experience</th>
                <th className="py-3.5 px-4 font-semibold">Features Unlocked</th>
                <th className="py-3.5 px-6 font-semibold text-right">Admin Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredUsers.map((user) => {
                const isPro = user.subscriptionTier === 'pro';
                const isUpdating = updatingUserId === user.id;

                return (
                  <tr key={user.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-white">{user.name}</div>
                      <div className="text-xs text-slate-400 font-mono">{user.email}</div>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                          isPro
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                        }`}
                      >
                        {isPro && <Crown className="w-3 h-3 text-amber-400" />}
                        {isPro ? 'PRO VIP' : 'FREE STARTER'}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      {isPro ? (
                        <select
                          disabled={isUpdating}
                          value={user.billingCycle || 'annual'}
                          onChange={(e) => handleCycleChange(user, e.target.value as any)}
                          className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white font-medium focus:outline-none focus:border-sky-500"
                        >
                          <option value="monthly">Monthly ($9.99/mo)</option>
                          <option value="annual">Annual ($79.99/yr -33%)</option>
                        </select>
                      ) : (
                        <span className="text-xs text-slate-500">N/A ($0/forever)</span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      {isPro ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          <Ban className="w-3 h-3" /> Ads 100% Disabled
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">
                          AdMob Active (Sponsored)
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-300">
                      {isPro ? (
                        <span className="text-amber-300 font-medium">
                          Gemini 2.5 OCR + Cloud Sync + Guardrails
                        </span>
                      ) : (
                        <span className="text-slate-500">Standard Ledger Only</span>
                      )}
                    </td>

                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleToggleTier(user)}
                        disabled={isUpdating}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition disabled:opacity-50 ${
                          isPro
                            ? 'bg-slate-800 hover:bg-slate-700 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                        }`}
                      >
                        {isUpdating
                          ? 'Updating...'
                          : isPro
                          ? 'Demote to Free'
                          : 'Upgrade to Pro VIP'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
