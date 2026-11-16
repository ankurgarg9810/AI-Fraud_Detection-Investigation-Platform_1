import React from 'react';
import { ShieldCheck, UserCheck, Bell, RefreshCw } from 'lucide-react';

export default function Navbar({ activeTab, onRefresh, isRefreshing }) {
  const titles = {
    dashboard: 'Fraud Intelligence Dashboard',
    transactions: 'Transaction Risk Explorer',
    simulator: 'Real-Time AI Fraud Simulator',
    investigations: 'Case Management & Investigation Hub',
    'model-insights': 'Machine Learning Model Performance & Telemetry'
  };

  return (
    <header className="h-16 border-b border-gray-800 bg-gray-950/70 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h1 className="text-lg font-semibold text-white tracking-tight">
          {titles[activeTab] || 'Platform'}
        </h1>
        <p className="text-xs text-gray-400">
          Autonomous anomaly detection, transaction risk classification & forensics
        </p>
      </div>

      <div className="flex items-center gap-3">
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-900 border border-gray-800 text-gray-300 hover:text-white hover:border-gray-700 transition cursor-pointer disabled:opacity-50"
            title="Refresh statistics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-400' : ''}`} />
            <span>Sync</span>
          </button>
        )}

        <div className="h-5 w-px bg-gray-800" />

        {/* Analyst Identity Pill */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-gray-900/80 border border-gray-800 text-xs">
          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-[10px]">
            MC
          </div>
          <div>
            <div className="text-gray-200 font-medium leading-none">Marcus Chen</div>
            <div className="text-[10px] text-gray-400 leading-none mt-1">Lead Investigator</div>
          </div>
        </div>
      </div>
    </header>
  );
}
