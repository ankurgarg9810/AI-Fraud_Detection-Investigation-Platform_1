import React, { memo } from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Zap,
  ShieldAlert,
  BrainCircuit,
  ShieldCheck,
  Activity,
  FlaskConical,
  Network,
  ScrollText,
  X
} from 'lucide-react';

const OPERATIONS_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'simulator', label: 'AI Risk Simulator', icon: Zap },
  { id: 'investigations', label: 'Investigation Cases', icon: ShieldAlert }
];

const FORENSICS_ITEMS = [
  { id: 'test-cases', label: 'Test Case Lab', icon: FlaskConical, badge: 'QA' },
  { id: 'network', label: 'Entity Link Graph', icon: Network },
  { id: 'model-insights', label: 'AI Model Insights', icon: BrainCircuit },
  { id: 'audit', label: 'Audit Trail', icon: ScrollText }
];

const Sidebar = memo(function Sidebar({ activeTab, setActiveTab, user, mobileOpen = false, onCloseMobile }) {
  const renderItem = (item) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        onClick={() => {
          setActiveTab(item.id);
          if (onCloseMobile) onCloseMobile();
        }}
        className={`relative w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 text-left cursor-pointer group ${
          isActive
            ? 'bg-gradient-to-r from-blue-600/20 via-indigo-600/10 to-transparent text-blue-300 border border-blue-500/30 shadow-[0_0_20px_-6px_rgba(59,130,246,0.45)]'
            : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70 border border-transparent'
        }`}
      >
        {isActive && (
          <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
        )}
        <span className="flex items-center gap-3">
          <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
          <span>{item.label}</span>
        </span>
        {item.badge && (
          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono">
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#070b14]/95 backdrop-blur-xl border-r border-slate-800/80 flex flex-col justify-between shrink-0 min-h-screen transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-slate-800/70 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 ring-1 ring-white/15">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
                  FraudShield
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
                    AI
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">Forensics &amp; Detection</p>
              </div>
            </div>
            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="p-3.5 space-y-5">
            <div className="space-y-1">
              <div className="px-3 pb-1 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                Operations
              </div>
              {OPERATIONS_ITEMS.map(renderItem)}
            </div>

            <div className="space-y-1">
              <div className="px-3 pb-1 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                Forensics &amp; QA
              </div>
              {FORENSICS_ITEMS.map(renderItem)}
            </div>
          </nav>
        </div>

        {/* System Status Footprint */}
        <div className="p-4 m-3 glass-card rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              AI Guard Engine
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              Warm
            </span>
          </div>
          <div className="text-[11px] text-slate-400 space-y-1">
            <div className="flex items-center justify-between">
              <span>Model</span>
              <span className="text-slate-200 font-mono">RF_v1 + XAI</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Clearance</span>
              <span className="text-indigo-300 font-mono">{user?.role || 'ANALYST'}</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
});

export default Sidebar;
