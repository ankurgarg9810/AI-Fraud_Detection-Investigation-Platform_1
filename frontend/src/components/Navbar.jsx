import React, { useState, useRef, useEffect } from 'react';
import {
  RefreshCw,
  FlaskConical,
  LogOut,
  ChevronDown,
  Radio,
  Users,
  Menu
} from 'lucide-react';

export default function Navbar({
  activeTab,
  onRefresh,
  isRefreshing,
  user,
  demoAccounts = [],
  onSwitchAccount,
  onLogout,
  onNavigate,
  liveMode,
  onToggleLiveMode,
  onOpenMobileMenu
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const titles = {
    dashboard: 'Fraud Intelligence Dashboard',
    transactions: 'Transaction Risk Explorer',
    simulator: 'Real-Time AI Fraud Simulator',
    investigations: 'Case Management & Investigation Hub',
    'model-insights': 'Machine Learning Model Performance & Telemetry',
    'test-cases': 'Automated Test Case Lab & QA Showcase',
    network: 'Entity Link Graph & Fraud Syndicate Forensics',
    audit: 'Immutable Security & Forensics Audit Trail'
  };

  return (
    <header className="h-16 border-b border-slate-800/80 bg-[#070b14]/80 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Open navigation"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-semibold text-white tracking-tight truncate">
            {titles[activeTab] || 'Platform'}
          </h1>
          <p className="text-[11px] sm:text-xs text-slate-400 truncate hidden sm:block">
            Autonomous anomaly detection, transaction risk classification &amp; forensics
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Quick Jump to Test Case Lab */}
        {onNavigate && activeTab !== 'test-cases' && (
          <button
            onClick={() => onNavigate('test-cases')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
            title="Open Test Case Showcase"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Test Cases</span>
          </button>
        )}

        {/* Live Telemetry Polling Toggle */}
        {onToggleLiveMode && (
          <button
            onClick={onToggleLiveMode}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              liveMode
                ? 'bg-blue-500/15 border-blue-500/40 text-blue-300'
                : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-white'
            }`}
            title="Auto-sync dashboard every 10 seconds"
          >
            <Radio className={`w-3.5 h-3.5 ${liveMode ? 'text-blue-400 animate-pulse' : ''}`} />
            <span>{liveMode ? 'Live Sync ON' : 'Live Sync'}</span>
          </button>
        )}

        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-900 border border-gray-800 text-gray-300 hover:text-white hover:border-gray-700 transition cursor-pointer disabled:opacity-50"
            title="Refresh statistics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
            <span className="hidden sm:inline">Sync</span>
          </button>
        )}

        <div className="h-5 w-px bg-gray-800" />

        {/* Logged-in Identity Dropdown + Switch Account / Logout */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-gray-900/80 hover:bg-gray-900 border border-gray-800 hover:border-gray-700 text-xs transition cursor-pointer"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-[10px]">
              {user?.avatar_initials || 'MC'}
            </div>
            <div className="text-left">
              <div className="text-gray-200 font-medium leading-none">{user?.name || 'Marcus Chen'}</div>
              <div className="text-[10px] text-gray-400 leading-none mt-1">{user?.title || 'Lead Investigator'}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 ml-1" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-gray-950 border border-gray-800 rounded-2xl shadow-2xl p-2 z-50">
              <div className="px-3 py-2 border-b border-gray-800/80">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <Users className="w-3 h-3" />
                  Switch Role / Test Case Persona
                </div>
              </div>

              <div className="py-1.5 space-y-1">
                {demoAccounts.map((acc) => {
                  const isCurrent = acc.id === user?.id;
                  return (
                    <button
                      key={acc.id}
                      onClick={() => {
                        setMenuOpen(false);
                        if (!isCurrent && onSwitchAccount) onSwitchAccount(acc);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition cursor-pointer ${
                        isCurrent
                          ? 'bg-blue-600/15 text-blue-300 border border-blue-500/30'
                          : 'hover:bg-gray-900 text-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-gray-800 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                          {acc.avatar_initials}
                        </span>
                        <div className="truncate">
                          <div className="font-semibold truncate">{acc.name}</div>
                          <div className="text-[10px] text-gray-400 truncate">{acc.title}</div>
                        </div>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-gray-400 shrink-0 ml-2">
                        {isCurrent ? 'Active' : acc.test_case_badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-1.5 border-t border-gray-800/80">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    if (onLogout) onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out to Login Screen</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
