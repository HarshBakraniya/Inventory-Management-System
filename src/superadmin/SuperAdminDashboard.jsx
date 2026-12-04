import React, { useState, useEffect, useCallback } from 'react';
import { useSuperAdmin } from './SuperAdminContext';
import {
  Building2,
  Users,
  CreditCard,
  AlertTriangle,
  Activity,
  ArrowUpRight,
  RefreshCw,
  Calendar,
  LogIn,
  LogOut,
  Sliders,
} from 'lucide-react';

export const SuperAdminDashboard = ({ onNavigate }) => {
  const { apiFetch } = useSuperAdmin();
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [plans, setPlans] = useState([]);
  const [dailyFeed, setDailyFeed] = useState([]);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [compRes, planRes, feedRes] = await Promise.all([
        apiFetch('/api/admin/companies'),
        apiFetch('/api/admin/plans'),
        apiFetch(`/api/admin/activity-feed?date=${selectedDate}`),
      ]);

      if (compRes.ok) setCompanies(await compRes.json());
      if (planRes.ok) setPlans(await planRes.json());
      if (feedRes.ok) {
        const feedData = await feedRes.json();
        setDailyFeed(feedData.activities || []);
      }
    } catch (err) {
      console.error('Failed to load super admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, [apiFetch, selectedDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Aggregate stats
  const totalCompanies = companies.length;
  const activeCompanies = companies.filter(c => c.status === 'active').length;
  const suspendedCompanies = companies.filter(c => c.status === 'suspended').length;
  const totalUsers = companies.reduce((acc, c) => acc + (c.stats?.users || 0), 0);

  // MRR estimation based on company plans
  const totalMrr = companies.reduce((acc, c) => {
    if (c.status === 'suspended') return acc;
    return acc + (c.planPrice || 0);
  }, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">Platform Operations Dashboard</h1>
          <p className="text-xs text-slate-400">
            Real-time multi-tenant monitoring, organization health, and cross-company audit activity.
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#131B2E] border border-slate-700/80 text-xs font-semibold text-slate-300 hover:text-white hover:border-purple-500/50 transition cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-400' : ''}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-[#131B2E] border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Companies</span>
            <Building2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white">{totalCompanies}</div>
          <div className="text-[10px] text-slate-400">Registered organizations</div>
        </div>

        <div className="bg-[#131B2E] border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Tenants</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="text-2xl font-black text-emerald-400">{activeCompanies}</div>
          <div className="text-[10px] text-slate-400">Unrestricted operational access</div>
        </div>

        <div className="bg-[#131B2E] border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Suspended</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400">{suspendedCompanies}</div>
          <div className="text-[10px] text-slate-400">Locked out at middleware</div>
        </div>

        <div className="bg-[#131B2E] border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Staff Users</span>
            <Users className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-white">{totalUsers}</div>
          <div className="text-[10px] text-slate-400">Active accounts across tenants</div>
        </div>

        <div className="bg-[#131B2E] border border-slate-800 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Monthly MRR</span>
            <CreditCard className="w-4 h-4 text-[#76B900]" />
          </div>
          <div className="text-2xl font-black text-[#76B900]">₹{totalMrr.toLocaleString('en-IN')}</div>
          <div className="text-[10px] text-slate-400">From active recurring subscriptions</div>
        </div>
      </div>

      {/* Main Grid: Daily Activity Feed & Plan Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Activity Feed (2 Cols) */}
        <div className="lg:col-span-2 bg-[#131B2E] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Daily Activity Feed ({dailyFeed.length})
              </h2>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1.5 bg-[#0B0F19] border border-slate-700/80 rounded-xl px-2.5 py-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent text-slate-200 text-xs focus:outline-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-800/80 max-h-96 overflow-y-auto pr-1">
            {dailyFeed.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 space-y-1">
                <Activity className="w-6 h-6 mx-auto text-slate-600 mb-2" />
                <div>No activity recorded on {selectedDate}.</div>
                <div className="text-[11px] text-slate-400">Events appear here as staff login, logout, and alter stock.</div>
              </div>
            ) : (
              dailyFeed.map(item => (
                <div key={item.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-slate-800/80 mt-0.5 shrink-0">
                      {item.type === 'LOGIN' ? (
                        <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                      ) : item.type === 'LOGOUT' ? (
                        <LogOut className="w-3.5 h-3.5 text-amber-400" />
                      ) : (
                        <Sliders className="w-3.5 h-3.5 text-purple-400" />
                      )}
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-100">{item.action}</span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-purple-500/15 text-purple-300 border border-purple-500/30">
                          {item.companyName}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        By <span className="text-slate-300 font-medium">{item.userName}</span>
                        {item.details ? ` — ${item.details}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono shrink-0 whitespace-nowrap mt-1">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Plans Distribution & Quick Actions (1 Col) */}
        <div className="space-y-6">
          {/* Plan Breakdown Card */}
          <div className="bg-[#131B2E] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-purple-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">Plan Distribution</h2>
              </div>
              <button
                onClick={() => onNavigate('plans')}
                className="text-[11px] text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>Manage</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {plans.map(plan => {
                const count = companies.filter(c => c.planId === plan.id).length;
                const pct = totalCompanies > 0 ? Math.round((count / totalCompanies) * 100) : 0;
                return (
                  <div key={plan.id} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200">{plan.name} (₹{plan.price})</span>
                      <span className="text-slate-400 font-mono">{count} tenants ({pct}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#0B0F19] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Management Navigation Card */}
          <div className="bg-[#131B2E] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Quick Administrative Operations</h3>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => onNavigate('companies')}
                className="w-full text-left p-3 rounded-xl bg-[#0B0F19] border border-slate-800 hover:border-purple-500/60 transition cursor-pointer flex items-center justify-between text-xs group"
              >
                <div>
                  <div className="font-bold text-white group-hover:text-purple-300 transition">View All Companies</div>
                  <div className="text-[11px] text-slate-400">Suspend/reactivate tenants, drill into data</div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition" />
              </button>

              <button
                onClick={() => onNavigate('plans')}
                className="w-full text-left p-3 rounded-xl bg-[#0B0F19] border border-slate-800 hover:border-purple-500/60 transition cursor-pointer flex items-center justify-between text-xs group"
              >
                <div>
                  <div className="font-bold text-white group-hover:text-purple-300 transition">Subscription & Price Rules</div>
                  <div className="text-[11px] text-slate-400">Adjust monthly INR rates, plan quotas</div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition" />
              </button>

              <button
                onClick={() => onNavigate('support')}
                className="w-full text-left p-3 rounded-xl bg-[#0B0F19] border border-slate-800 hover:border-purple-500/60 transition cursor-pointer flex items-center justify-between text-xs group"
              >
                <div>
                  <div className="font-bold text-white group-hover:text-purple-300 transition">Help & Support</div>
                  <div className="text-[11px] text-slate-400">Review tickets, respond to user inquiries & messages</div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
