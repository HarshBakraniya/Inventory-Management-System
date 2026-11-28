import React from 'react';
import { useInventory } from '../context/InventoryContext';
import { useTheme } from '../context/ThemeContext';
import { Package, Globe, Sun, Moon, LogOut } from 'lucide-react';

export const Navbar = ({ activeTab, setActiveTab, onGoHome }) => {
  const { currentUser, logout } = useInventory();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="bg-theme-surface border-b border-theme px-6 py-3 flex items-center justify-between sticky top-0 z-30 transition-colors">
      <div className="flex items-center gap-4">
        <div
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-[#76B900] text-black flex items-center justify-center font-bold shadow-[0_0_12px_rgba(118,185,0,0.3)]">
            <Package className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-theme-primary text-lg tracking-tight">
            In<span className="text-[#76B900]">flix</span>
          </span>
        </div>

        {onGoHome && (
          <button
            onClick={onGoHome}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-theme-muted hover:text-theme-primary transition rounded-md bg-theme-surface-hover border border-theme"
          >
            <Globe className="w-3.5 h-3.5 text-[#76B900]" /> Home
          </button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Light/Dark Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          className="p-2 rounded-lg border border-theme bg-theme-surface hover:bg-theme-surface-hover text-theme-muted hover:text-theme-primary transition flex items-center justify-center"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-700" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
            activeTab === 'profile'
              ? 'border-[#76B900] bg-theme-surface-hover text-theme-primary'
              : 'border-theme text-theme-muted hover:bg-theme-surface-hover hover:text-theme-primary'
          }`}
        >
          <div className="w-6 h-6 rounded-full bg-[#76B900] text-black flex items-center justify-center text-[11px] font-extrabold">
            {currentUser?.name?.charAt(0) || 'U'}
          </div>
          <span className="font-semibold text-theme-primary">{currentUser?.name || 'User'}</span>
          {currentUser?.department && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-black/10 dark:bg-black/40 text-[#76B900] border border-[#76B900]/30 font-bold">
              {currentUser.department}
            </span>
          )}
        </button>

        <button
          onClick={() => logout()}
          title="Sign Out"
          className="p-2 rounded-lg border border-theme bg-theme-surface hover:bg-red-500/10 text-theme-muted hover:text-red-400 transition flex items-center justify-center"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
