import React from 'react';
import { useSuperAdmin } from './SuperAdminContext';
import {
  ShieldCheck,
  LayoutDashboard,
  Building2,
  CreditCard,
  LogOut,
  X,
  Server,
  Radio,
  MessageSquareQuote,
} from 'lucide-react';

export const SuperAdminLayout = ({ activeTab, onSelectTab, children }) => {
  const { admin, logout, toasts, removeToast } = useSuperAdmin();

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'companies', label: 'Companies', icon: Building2 },
    { id: 'plans', label: 'Plans & Pricing', icon: CreditCard },
    { id: 'support', label: 'Help & Support', icon: MessageSquareQuote },
  ];

  return (
    <div className="h-screen bg-[#0B0F19] text-slate-100 flex flex-col font-sans selection:bg-purple-500 selection:text-white overflow-hidden">
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`flex items-center justify-between gap-3 p-3.5 rounded-xl shadow-2xl text-xs font-semibold border ${
              t.type === 'error'
                ? 'bg-rose-950/90 text-rose-200 border-rose-800'
                : t.type === 'success'
                ? 'bg-emerald-950/90 text-emerald-200 border-emerald-800'
                : 'bg-slate-900/90 text-slate-200 border-slate-700'
            }`}
          >
            <span>{t.message}</span>
            <button
              onClick={() => removeToast(t.id)}
              className="text-slate-400 hover:text-white p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Topbar */}
      <header className="h-14 border-b border-slate-800 bg-[#0E1424] px-5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-900/40">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-black text-sm tracking-tight text-white">INFLIX</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-400 border border-purple-500/30 uppercase tracking-wider">
              Super Admin Portal
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-lg">
            <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
            <span className="font-medium text-slate-300">Multi-Tenant Engine Online</span>
          </div>

          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-white">{admin?.name || 'Super Admin'}</div>
              <div className="text-[10px] font-mono text-purple-400">{admin?.username || 'superadmin'}</div>
            </div>
            <button
              onClick={logout}
              title="Sign out of Super Admin"
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700/60 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-60 border-r border-slate-800 bg-[#0E1424] flex flex-col justify-between shrink-0 p-3 space-y-4">
          <div className="space-y-1">
            <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Administration
            </div>
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id || (item.id === 'support' && activeTab === 'inquiries');
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/30'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* System info widget */}
          <div className="p-3 rounded-xl bg-[#0B0F19] border border-slate-800 text-[11px] space-y-1 text-slate-400">
            <div className="flex items-center gap-1.5 text-slate-300 font-bold">
              <Server className="w-3.5 h-3.5 text-purple-400" /> System Control
            </div>
            <div>Partitioning: <span className="text-white font-mono">companyId</span></div>
            <div>Protocol: <span className="text-emerald-400 font-mono">JWT Bearer</span></div>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto bg-[#0B0F19] p-6">
          {children}
        </main>
      </div>
    </div>
  );
};
