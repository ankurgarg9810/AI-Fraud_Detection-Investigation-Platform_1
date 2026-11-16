import React from 'react';
import { 
  ShieldAlert, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  CreditCard, 
  MapPin, 
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';

export default function Dashboard({ data, onSelectTransaction, onOpenCase, onNavigate }) {
  if (!data) return null;

  const { summary, risk_distribution, trends, top_locations, recent_alerts, investigation_status } = data;

  const totalVolFormatted = (Number(summary.total_volume) / 10000000).toFixed(2); // in Crores
  const fraudVolFormatted = (Number(summary.total_fraud_amount) / 100000).toFixed(1); // in Lakhs

  return (
    <div className="space-y-6">
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Transactions"
          value={Number(summary.total_transactions).toLocaleString()}
          subtitle={`₹${totalVolFormatted} Cr total financial flow`}
          icon={CreditCard}
          color="blue"
          trend="+12.4% vs last period"
        />

        <StatCard
          title="Flagged High & Critical"
          value={Number(summary.fraudulent_transactions).toLocaleString()}
          subtitle={`₹${fraudVolFormatted}L high-risk exposure`}
          icon={AlertTriangle}
          color="red"
          badge={`${summary.fraud_detection_rate}% rate`}
        />

        <StatCard
          title="Suspicious Cases In Review"
          value={Number(summary.suspicious_under_review).toLocaleString()}
          subtitle={`${investigation_status.open} open, ${investigation_status.under_review} in triage`}
          icon={ShieldAlert}
          color="amber"
          badge="Live Queue"
        />

        <StatCard
          title="Confirmed Fraud Neutralized"
          value={Number(summary.confirmed_fraud_cases).toLocaleString()}
          subtitle="Accounts restricted / funds frozen"
          icon={ShieldCheck}
          color="emerald"
          badge="100% Protected"
        />
      </div>

      {/* Main Grid: Trends & Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Volume Card */}
        <div className="lg:col-span-2 bg-gray-950 border border-gray-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">14-Day Fraud vs. Volume Trend</h2>
              <p className="text-xs text-gray-400">Daily trajectory of analyzed transactions and triggered fraud signals</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-md bg-gray-900 border border-gray-800 text-gray-300 font-mono">
              Temporal Velocity
            </span>
          </div>

          {/* Simple Visual Trend Bars */}
          <div className="space-y-3 pt-2">
            {(trends || []).slice(-8).map((t, idx) => {
              const maxVol = Math.max(...trends.map(x => x.total));
              const pct = Math.round((t.total / maxVol) * 100);
              const fraudPct = Math.round((t.fraud_count / t.total) * 100);

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-gray-300">{t.date}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400">{t.total} txns</span>
                      <span className="font-semibold text-rose-400">
                        {t.fraud_count} flagged ({fraudPct}%)
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-900 h-2.5 rounded-full overflow-hidden flex">
                    <div 
                      className="bg-blue-600 h-full rounded-l-full" 
                      style={{ width: `${pct - (pct * fraudPct / 100)}%` }} 
                      title="Normal volume"
                    />
                    <div 
                      className="bg-rose-500 h-full rounded-r-full" 
                      style={{ width: `${pct * fraudPct / 100}%` }} 
                      title="Fraud volume"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Risk Level Distribution Card */}
        <div className="bg-gray-950 border border-gray-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white tracking-tight">Risk Distribution</h2>
              <span className="text-xs font-mono text-gray-400">Total: {summary.total_transactions}</span>
            </div>
            <p className="text-xs text-gray-400 mb-6">Categorization based on machine learning scoring matrices</p>

            <div className="space-y-4">
              {risk_distribution.map((item) => {
                const total = summary.total_transactions || 1;
                const percent = ((item.count / total) * 100).toFixed(1);

                return (
                  <div key={item.level} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-gray-300 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        {item.name}
                      </span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-white font-bold">{item.count.toLocaleString()}</span>
                        <span className="text-gray-400 text-[11px]">({percent}%)</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(item.count > 0 ? 2 : 0, percent)}%`,
                          backgroundColor: item.color
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
            <span>Model Sensitivity: Balanced</span>
            <button
              onClick={() => onNavigate('model-insights')}
              className="text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 cursor-pointer"
            >
              Inspect Model &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Top High-Risk Geographies & Recent Alerts Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Geographic Hotspots */}
        <div className="bg-gray-950 border border-gray-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-400" />
              High-Risk Geographies
            </h2>
          </div>
          <p className="text-xs text-gray-400 mb-4">Locations with disproportionately elevated fraud attempts</p>

          <div className="space-y-3">
            {(top_locations || []).map((loc, i) => (
              <div key={i} className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">{loc.location}</div>
                  <div className="text-[11px] text-gray-400">{loc.total_count} total activities</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-rose-400">{loc.fraud_count} flagged</div>
                  <div className="text-[10px] text-gray-400 font-mono">Avg Score: {loc.avg_risk_score}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Critical Alerts Table */}
        <div className="lg:col-span-2 bg-gray-950 border border-gray-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
                Recent Critical Fraud Alerts
              </h2>
              <p className="text-xs text-gray-400">Real-time alerts requiring investigator review</p>
            </div>
            <button
              onClick={() => onNavigate('transactions')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
            >
              View all &rarr;
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400">
                  <th className="pb-3 font-medium">Txn ID</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Device & Origin</th>
                  <th className="pb-3 font-medium">Risk Score</th>
                  <th className="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {(recent_alerts || []).map((a) => (
                  <tr key={a.id} className="hover:bg-gray-900/50 transition">
                    <td className="py-3 font-mono font-medium text-white">{a.id}</td>
                    <td className="py-3 font-mono text-gray-300">{a.customer_id}</td>
                    <td className="py-3 font-bold text-white">₹{Number(a.amount).toLocaleString('en-IN')}</td>
                    <td className="py-3 text-gray-300">
                      <div className="truncate max-w-[140px]">{a.device_type}</div>
                      <div className="text-[10px] text-gray-400">{a.location}</div>
                    </td>
                    <td className="py-3">
                      <RiskBadge level={a.risk_level} score={a.risk_score} />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => onSelectTransaction(a)}
                        className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-gray-900 hover:bg-gray-800 border border-gray-700 text-blue-400 hover:text-blue-300 transition cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
