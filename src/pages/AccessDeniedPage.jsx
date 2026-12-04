import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';

export const AccessDeniedPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex items-center justify-center p-4 selection:bg-purple-500 selection:text-white relative overflow-hidden">
      {/* Glow Backdrop */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-rose-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="bg-[#0E1424] border border-slate-800 rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6 relative z-10 text-center">
        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 mx-auto flex items-center justify-center shadow-[0_0_20px_rgba(244,63,94,0.15)]">
          <ShieldAlert className="w-8 h-8" />
        </div>

        {/* Content */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-bold uppercase tracking-wider">
            <Lock className="w-3 h-3" /> 403 Forbidden
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Access Denied
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            You do not have administrative privileges to access this area. Please authenticate with an authorized system administrator account.
          </p>
        </div>

        {/* Actions */}
        <div className="pt-2 space-y-3">
          <Link
            to="/login"
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition shadow-lg shadow-purple-900/30 flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sign In
          </Link>
          <button
            onClick={() => navigate('/')}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs font-semibold rounded-xl border border-slate-800 transition cursor-pointer"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccessDeniedPage;
