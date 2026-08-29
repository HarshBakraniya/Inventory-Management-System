import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { User, Mail, Shield, Building, CheckCircle, Key, Lock } from 'lucide-react';

export const ProfilePage = () => {
  const { currentUser, updateProfile, addToast } = useInventory();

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
    if (newPassword !== confirmPassword) {
      addToast('New passwords do not match', 'error');
      return;
    }
    if (newPassword.length < 6) {
      addToast('Password must be at least 6 characters long', 'error');
      return;
    }
    addToast('Password updated successfully', 'success');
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
        <p className="text-xs text-theme-muted">Manage your personal account credentials, assigned role, and security settings.</p>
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
            <span className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#76B900]/20 text-[#76B900] border border-[#76B900]/40">
              <Shield className="w-3 h-3" /> {currentUser.role}
            </span>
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
                onChange={e => setName(e.target.value)}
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

          <div className="grid grid-cols-2 gap-4">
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

            <div>
              <label className="block text-theme-muted mb-1 font-semibold flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#76B900]" /> Assigned Role
              </label>
              <input
                type="text"
                value={currentUser.role}
                disabled
                className="w-full bg-theme-bg/60 border border-theme text-theme-muted rounded-xl p-2.5 cursor-not-allowed"
              />
            </div>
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
    </div>
  );
};
