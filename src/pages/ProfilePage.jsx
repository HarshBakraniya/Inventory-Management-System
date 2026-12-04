import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInventory } from '../context/InventoryContext';
import {
  User,
  Mail,
  Building,
  CheckCircle,
  Key,
  Lock,
  CreditCard,
  Check,
  ArrowRight,
  Shield,
  LifeBuoy,
} from 'lucide-react';

export const ProfilePage = ({ onNavigateToSettings, onNavigateToSupport }) => {
  const { currentUser, updateProfile, addToast, companyProfile } = useInventory();
  const navigate = useNavigate();

  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [successMessage, setSuccessMessage] = useState('');

  // Password Simulation state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    updateProfile({ name, email });
    setSuccessMessage('Profile details updated successfully!');
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      addToast('Please fill all password fields.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('New password and confirmation do not match.', 'error');
      return;
    }
    if (newPassword.length < 6) {
      addToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword === currentPassword) {
      addToast('New password must be different from your current password.', 'error');
      return;
    }

    addToast('Security credentials updated successfully', 'success');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSuccessMessage('Password changed successfully!');
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 bg-theme-bg min-h-[calc(100vh-57px)] text-theme-primary transition-colors">
      <div>
        <h1 className="text-2xl font-bold text-theme-primary">My User Profile</h1>
        <p className="text-xs text-theme-muted">Manage your personal account credentials and security settings.</p>
      </div>

      {successMessage && (
        <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-300 p-4 rounded-2xl flex items-center gap-2 text-xs font-bold">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          {successMessage}
        </div>
      )}

      {/* User Profile Card */}
      <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex items-center gap-4 border-b border-theme pb-6">
          <div className="w-16 h-16 rounded-2xl bg-[#76B900] text-black font-extrabold text-2xl flex items-center justify-center shadow-[0_0_20px_rgba(118,185,0,0.4)]">
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-theme-primary">{currentUser.name}</h2>
            <p className="text-xs text-theme-muted">{currentUser.email}</p>
            {currentUser.department && (
              <span className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900]/20 text-[#76B900] border border-[#76B900]/40">
                <Building className="w-3 h-3" /> {currentUser.department}
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#76B900]" /> Full Name
              </label>
              <input
                id="input-profile-name"
                type="text"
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
                className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                required
              />
            </div>

            <div>
              <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#76B900]" /> Email Address
              </label>
              <input
                id="input-profile-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-[#76B900]" /> Department
            </label>
            <input
              type="text"
              value={currentUser.department || 'Operations'}
              disabled
              className="w-full bg-theme-bg/60 border border-theme text-theme-muted rounded-xl p-2.5 cursor-not-allowed"
            />
          </div>

          <div className="pt-2">
            <button
              id="btn-save-profile"
              type="submit"
              className="px-6 py-2.5 bg-[#76B900] text-black rounded-xl text-xs font-bold hover:bg-[#8ad100] transition shadow-[0_0_15px_rgba(118,185,0,0.3)] cursor-pointer"
            >
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>

      {/* Current Subscription & Plan Features Card */}
      <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-theme pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#76B900]/10 text-[#76B900]">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-theme-primary">Current Subscription & Plan Features</h2>
              <p className="text-xs text-theme-muted">
                Your organization's active tier entitlements and service limits.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider border ${
              companyProfile?.subscriptionStatus === 'pending_custom_quote'
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : 'bg-[#76B900]/15 text-[#76B900] border-[#76B900]/30'
            }`}>
              {companyProfile?.subscriptionStatus === 'pending_custom_quote'
                ? 'Pending Custom Quote'
                : (companyProfile?.subscriptionStatus || 'Active')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-theme bg-theme-bg space-y-1">
            <div className="text-xs text-theme-muted font-medium">Assigned Tier</div>
            <div className="text-2xl font-black text-[#76B900] flex items-center gap-2">
              <span>{companyProfile?.plan?.name || 'Business'} Plan</span>
            </div>
            <div className="text-[11px] text-theme-muted">
              {companyProfile?.plan?.tagline || 'Multi-location operations & growing businesses'}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-theme bg-theme-bg space-y-1">
            <div className="text-xs text-theme-muted font-medium">Billing Rate</div>
            <div className="text-2xl font-black text-theme-primary">
              ₹{Number(
                companyProfile?.billingCycle === 'yearly'
                  ? companyProfile.plan.priceYearly
                  : companyProfile?.plan?.priceMonthly ?? companyProfile?.plan?.price ?? 999
              ).toLocaleString('en-IN')}

              <span className="text-xs font-normal text-theme-muted">
                {companyProfile?.billingCycle === 'yearly' ? ' / year' : ' / month'}
              </span>
              <div className="text-[11px] text-emerald-400 font-medium">
                {companyProfile?.billingCycle === 'yearly'
                  ? 'Billed annually'
                  : 'Billed monthly'}
              </div>
            </div>
          </div>
        </div>

        {/* Live Feature List */}
        <div className="border border-theme rounded-xl p-4 bg-theme-bg/60 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-theme-primary">
              Included Plan Capabilities
            </h3>
            <span className="text-[10px] text-theme-muted font-mono">
              Live Entitlements
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {(companyProfile?.plan?.features || [
              'Up to 15 User Accounts',
              'Multi-Warehouse Hubs (Up to 5)',
              'Up to 10,000 Catalog SKUs',
              'Automated Purchase Orders & Stock Alerts',
              'Full GST Tax Engine (CGST, SGST, IGST)',
              'Standard Data Export (CSV & PDF Invoices)',
            ]).map((feat, idx) => (
              <div key={idx} className="flex items-center gap-2 text-theme-primary">
                <Check className="w-4 h-4 text-[#76B900] shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <p className="text-[11px] text-theme-muted">
            Need to change tier or request enterprise terms?
          </p>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {onNavigateToSettings && (
              <button
                type="button"
                onClick={onNavigateToSettings}
                className="flex-1 sm:flex-initial px-3.5 py-2 border border-theme bg-theme-bg hover:bg-theme-surface-hover text-theme-primary rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Billing Settings
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                navigate('/');
                setTimeout(() => {
                  document.getElementById('pricing')?.scrollIntoView({
                    behavior: 'smooth',
                  });
                }, 100);
              }}
              className="flex-1 sm:flex-initial px-4 py-2 bg-[#76B900] text-black rounded-xl text-xs font-bold hover:bg-[#8ad100] transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
            >
              <span>Change Plan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Password & Security Card */}
      <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex items-center gap-3 border-b border-theme pb-4">
          <div className="p-2.5 rounded-xl bg-[#76B900]/10 text-[#76B900]">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-theme-primary">Security & Password</h2>
            <p className="text-xs text-theme-muted">Update your account password to maintain security.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4 text-xs">
          <div>
            <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#76B900]" /> Current Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-theme-muted mb-1 font-semibold">New Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                required
              />
            </div>

            <div>
              <label className="block text-theme-muted mb-1 font-semibold">Confirm New Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full bg-theme-bg border border-theme rounded-xl p-2.5 text-theme-primary focus:outline-none focus:border-[#76B900]"
                required
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 border border-theme bg-theme-bg hover:bg-theme-surface-hover text-theme-primary rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>

      {/* Help & Support Card */}
      <div className="bg-theme-surface border border-theme rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#76B900]/10 text-[#76B900] border border-[#76B900]/30">
            <LifeBuoy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-theme-primary">Need Help or Support?</h2>
            <p className="text-xs text-theme-muted">
              Have a question about your account, features, or billing? Chat directly with our support team.
            </p>
          </div>
        </div>
        {onNavigateToSupport && (
          <button
            onClick={onNavigateToSupport}
            className="px-5 py-2.5 bg-[#76B900] text-black font-bold text-xs rounded-xl hover:bg-[#8ad100] transition cursor-pointer shadow-md flex items-center gap-1.5 shrink-0"
          >
            Open Help & Support <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
