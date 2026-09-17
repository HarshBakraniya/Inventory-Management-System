import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useInventory } from '../context/InventoryContext';
import { Package, Lock, Mail, User, ArrowRight, AlertCircle, Building, CreditCard, Phone } from 'lucide-react';

export const RegisterPage = ({ onSwitchToLogin, onGoToLanding }) => {
  const { register } = useInventory();
  const [searchParams] = useSearchParams();
  const rawPlanParam = searchParams.get('plan') || '';
  const initialPlanId = (rawPlanParam === 'business' || rawPlanParam === 'plan-business') ? 'plan-business' : 'plan-starter';

  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Operations');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name || !email || !password || !companyName.trim() || !contactNumber.trim()) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (!companyName.trim()) {
      setErrorMessage('Company name is required.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(contactNumber.trim())) {
      setErrorMessage('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    const res = await register(name, email, password, department, initialPlanId, companyName.trim(), contactNumber.trim());
    setIsLoading(false);
    if (res && res.error) {
      setErrorMessage(res.error);
    }
  };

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
          <h1 className="text-xl font-bold text-theme-primary">Create Staff Account</h1>
          <p className="text-xs text-theme-muted">Register your profile to manage multi-warehouse inventory.</p>
        </div>

        {rawPlanParam && (
          <div className="p-3 bg-[#76B900]/10 border border-[#76B900]/30 rounded-xl text-xs text-[#76B900] flex items-center gap-2 font-bold">
            <CreditCard className="w-4 h-4 shrink-0" />
            <span>Selected Plan: {initialPlanId === 'plan-business' ? 'Business Plan (₹999/mo)' : 'Starter Plan (Free Plan)'}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#76B900]" /> Full Name
            </label>
            <input
              type="text"
              placeholder="e.g. Sarah Connor"
              value={name}
              onKeyDown={e => {
                if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
                if (e.ctrlKey || e.metaKey) return;
                if (!/^[A-Za-z ]$/.test(e.key)) e.preventDefault();
              }}
              onChange={e => setName(e.target.value.replace(/[^A-Za-z ]/g, ''))}
              onPaste={e => {
                e.preventDefault();
                setName((e.clipboardData.getData('text') || '').replace(/[^A-Za-z ]/g, ''));
              }}
              className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
              required
            />
          </div>

          <div>
            <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-[#76B900]" /> Company / Business Name
            </label>
            <input
              type="text"
              placeholder="e.g. Apex Retailers Ltd."
              value={companyName}
              onChange={e => setCompanyName(e.target.value)}
              className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
              required
            />
          </div>

          <div>
            <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#76B900]" /> Work Email Address
            </label>
            <input
              type="email"
              placeholder="sarah@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
              required
            />
          </div>

          <div>
            <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#76B900]" /> Contact Phone Number
            </label>
            <input
              type="tel"
              placeholder="e.g. 9876543210 (10-digit mobile)"
              value={contactNumber}
              maxLength={10}
              onKeyDown={e => {
                if (['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'].includes(e.key)) return;
                if (e.ctrlKey || e.metaKey) return;
                if (!/^\d$/.test(e.key)) {
                  e.preventDefault();
                }
              }}
              onChange={e => setContactNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              onPaste={e => {
                e.preventDefault();
                setContactNumber((e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 10));
              }}
              className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900] font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-[#76B900]" /> Department
            </label>
            <select
              value={department}
              onChange={e => setDepartment(e.target.value)}
              className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
            >
              <option value="Operations">Operations & Logistics</option>
              <option value="Warehouse Management">Warehouse Management</option>
              <option value="Procurement">Procurement & Sourcing</option>
              <option value="Sales & Billing">Sales & Billing</option>
              <option value="Finance & Tax">Finance & Tax</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-[#76B900]" /> Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
                required
              />
            </div>

            <div>
              <label className="block text-theme-muted mb-1 font-semibold">Confirm Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full bg-theme-bg border border-theme rounded-xl p-3 text-theme-primary focus:outline-none focus:border-[#76B900]"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#76B900] text-black font-bold text-xs rounded-xl hover:bg-[#8ad100] transition shadow-[0_0_20px_rgba(118,185,0,0.3)] flex items-center justify-center gap-2 cursor-pointer"
          >
            Create Account & Enter Console <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center pt-2 text-xs text-theme-muted">
          Already have an account?{' '}
          <button
            onClick={onSwitchToLogin}
            className="text-[#76B900] font-bold hover:underline cursor-pointer"
          >
            Log In
          </button>
        </div>
      </div>
    </div>
  );
};
