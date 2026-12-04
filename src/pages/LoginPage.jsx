import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInventory } from '../context/InventoryContext';
import { Package, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

export const LoginPage = ({ onSwitchToRegister, onGoToLanding }) => {
  const { login } = useInventory();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [forgotMessage, setForgotMessage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    const res = await login(email, password);
    setIsLoading(false);
    if (!res || !res.success) {
      setErrorMessage(res?.error || 'Invalid email or password. Please try again.');
    } else {
      if (res.isSuperAdmin) {
        navigate('/admin');
      } else {
        navigate('/app');
      }
    }
  };

  function handleAutoFill() {
    setEmail('alex.morgan@company.com');
    setPassword('Password@123');
  }

  return (
    <div className="min-h-screen bg-theme-bg text-theme-primary flex items-center justify-center p-4 selection:bg-[#76B900] selection:text-black transition-colors relative">
      {/* Glow Backdrop */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#76B900]/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="bg-theme-surface border border-theme rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6 relative z-10">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div
            onClick={onGoToLanding}
            className="inline-flex items-center justify-center gap-2.5 cursor-pointer mb-2"
          >
            <div className="w-10 h-10 rounded-xl bg-[#76B900] text-black flex items-center justify-center font-bold shadow-[0_0_15px_rgba(118,185,0,0.4)]">
              <Package className="w-6 h-6" />
            </div>
            <span className="font-extrabold text-theme-primary text-xl tracking-tight">
              In<span className="text-[#76B900]">flix</span>
            </span>
          </div>
          <h1 className="text-xl font-bold text-theme-primary">System Authentication</h1>
          <p className="text-xs text-theme-muted">Enter your credentials to access the management console.</p>
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {forgotMessage && (
          <div className="p-3 bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-xl text-xs">
            Password reset instructions: Please contact your system administrator or sign in using your existing verified password.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#76B900]" /> Work Email Address
            </label>
            <input
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-theme-muted font-semibold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#76B900]" /> Account Password
              </label>
              <button
                type="button"
                onClick={() => setForgotMessage(true)}
                className="text-[11px] text-[#76B900] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-[#76B900] text-black font-bold text-xs rounded-xl hover:bg-[#8ad100] transition shadow-[0_0_20px_rgba(118,185,0,0.3)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? 'Authenticating...' : 'Authenticate & Access'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Preset Hints */}
        <div className="p-3 bg-theme-bg border border-theme rounded-xl text-[11px] text-theme-muted space-y-1">
          <div className="font-bold text-theme-primary flex items-center gap-1 justify-between">
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#76B900]" /> Demo Credentials:
            </div>
            <button id="fill-demo-btn" onClick={() => handleAutoFill()} type="button" class="text-[11px] font-bold text-[var(--primary-text)] hover:underline">
              Auto-fill Credentials
            </button>
          </div>
          <div className="font-mono">Email: alex.morgan@company.com</div>
          <div className="font-mono">Password: Password@123</div>
        </div>

        {/* Footer Link */}
        <div className="text-center pt-2 text-xs text-theme-muted">
          Don't have an account?{' '}
          <button
            onClick={onSwitchToRegister}
            className="text-[#76B900] font-bold hover:underline cursor-pointer"
          >
            Register New Account
          </button>
        </div>
      </div>
    </div>
  );
};
