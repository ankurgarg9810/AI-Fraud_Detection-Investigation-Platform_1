import React, { useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  CreditCard,
  MapPin,
  ShieldCheck,
  FlaskConical,
  Network,
  Smartphone,
  Layers,
  ArrowRight
} from 'lucide-react';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';

export default function Dashboard({ data, onSelectTransaction, onOpenCase, onNavigate }) {
  const [hoveredDay, setHoveredDay] = useState(null);

  if (!data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 rounded-2xl glass-card" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl glass-card" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 rounded-2xl glass-card" />
          <div className="h-80 rounded-2xl glass-card" />
        </div>
      </div>
    );
  }

  const {
    summary,
    risk_distribution,
    trends,
    top_locations,
    recent_alerts,
    investigation_status,
    channel_breakdown,
    device_breakdown
  } = data;

  const totalVolFormatted = (Number(summary.total_volume) / 10000000).toFixed(2);
  const fraudVolFormatted = (Number(summary.total_fraud_amount) / 100000).toFixed(1);

  const chartTrends = (trends || []).slice(-12);
  const maxTrendTotal = Math.max(1, ...chartTrends.map((x) => x.total));

  return (
    <div className="space-y-6">
      {/* Quick Action Showcase Banner */}
      <div className="bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-emerald-950/25 border border-indigo-500/25 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Interactive Forensics &amp; Test Case Showcase Ready</h2>
            <p className="text-xs text-gray-400">
              Validate live ML scoring across 6 attack/benign test cases or explore linked fraud syndicates.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => onNavigate('network')}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-gray-900 hover:bg-gray-800 border border-gray-700 text-indigo-300 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Network className="w-3.5 h-3.5" />
            <span>Entity Link Graph</span>
          </button>
          <button
            onClick={() => onNavigate('test-cases')}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>Open Test Case Lab</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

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

      {/* Main Grid: Interactive Trend Chart & Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive SVG Volume & Fraud Chart */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">14-Day Fraud vs. Volume Trajectory</h2>
              <p className="text-xs text-slate-400">Hover any day column to inspect transaction volume and flagged fraud ratio</p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-blue-600 to-cyan-400" /> Clean
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-rose-600 to-orange-400" /> Flagged
              </span>
            </div>
          </div>

          {/* Interactive Tooltip Readout */}
          <div className="h-8 mb-2 flex items-center justify-between px-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80 text-[11px]">
            {hoveredDay ? (
              <>
                <span className="font-mono text-white font-semibold">{hoveredDay.date}</span>
                <span className="text-slate-300 tabular-nums">
                  Total: <strong className="text-white">{hoveredDay.total}</strong> txns &bull; Flagged:{' '}
                  <strong className="text-rose-400">{hoveredDay.fraud_count}</strong> (
                  {((hoveredDay.fraud_count / Math.max(1, hoveredDay.total)) * 100).toFixed(1)}%)
                </span>
              </>
            ) : (
              <span className="text-slate-400">Hover over bars below for daily telemetry breakdown</span>
            )}
          </div>

          <div className="relative flex items-end gap-2 h-48 pt-4 px-1">
            {/* Subtle horizontal reference gridlines */}
            <div className="pointer-events-none absolute inset-x-1 top-4 bottom-6 flex flex-col justify-between">
              <div className="border-t border-dashed border-slate-800/70" />
              <div className="border-t border-dashed border-slate-800/70" />
              <div className="border-t border-dashed border-slate-800/70" />
            </div>
            {chartTrends.map((t, idx) => {
              const totalH = Math.max(12, Math.round((t.total / maxTrendTotal) * 100));
              const fraudRatio = t.total > 0 ? t.fraud_count / t.total : 0;
              const fraudH = Math.max(4, Math.round(totalH * fraudRatio));
              const cleanH = Math.max(4, totalH - fraudH);
              const isHovered = hoveredDay?.date === t.date;

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredDay(t)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="relative z-10 flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                >
                  <div
                    className={`w-full max-w-[34px] flex flex-col justify-end rounded-t-lg overflow-hidden transition-all duration-150 ${
                      isHovered ? 'scale-105 ring-1 ring-cyan-400/70 shadow-[0_0_16px_-4px_rgba(34,211,238,0.5)]' : ''
                    }`}
                    style={{ height: `${totalH}%` }}
                  >
                    <div
                      className="w-full bg-gradient-to-t from-rose-600 to-orange-400 group-hover:brightness-110 transition-all"
                      style={{ height: `${Math.round((fraudH / totalH) * 100)}%` }}
                    />
                    <div
                      className="w-full bg-gradient-to-t from-blue-600 to-cyan-400 group-hover:brightness-110 transition-all"
                      style={{ height: `${Math.round((cleanH / totalH) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 mt-2 truncate w-full text-center tabular-nums">
                    {t.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Risk Level Distribution Card with Radial SVG Ring */}
        <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-bold text-white tracking-tight">Risk Distribution</h2>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {Number(summary.total_transactions).toLocaleString()} txns
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">ML risk tier breakdown across live ledger</p>

            {/* Compact Radial Donut Ring */}
            {(() => {
              const total = Math.max(1, summary.total_transactions || 1);
              const radius = 34;
              const circumference = 2 * Math.PI * radius;
              const segments = risk_distribution.reduce((acc, item) => {
                const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0;
                const segLen = (item.count / total) * circumference;
                acc.push({
                  ...item,
                  segLen,
                  dashArray: `${segLen} ${circumference - segLen}`,
                  dashOffset: -prevOffset,
                  nextOffset: prevOffset + segLen
                });
                return acc;
              }, []);

              return (
                <div className="flex items-center gap-4 mb-5 p-3 rounded-xl bg-slate-900/60 border border-slate-800/70">
                  <div className="relative w-20 h-20 shrink-0">
                    <svg viewBox="0 0 88 88" className="w-20 h-20 -rotate-90">
                      <circle cx="44" cy="44" r={radius} fill="none" stroke="rgba(30,41,59,0.8)" strokeWidth="9" />
                      {segments.map((seg) => (
                        <circle
                          key={seg.level}
                          cx="44"
                          cy="44"
                          r={radius}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth="9"
                          strokeDasharray={seg.dashArray}
                          strokeDashoffset={seg.dashOffset}
                          strokeLinecap="butt"
                        />
                      ))}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xs font-bold text-white tabular-nums">{summary.fraud_detection_rate}%</span>
                      <span className="text-[9px] text-slate-400 uppercase">Flagged</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 flex-1 text-[11px]">
                    {risk_distribution.map((item) => (
                      <div key={item.level} className="flex items-center gap-1.5 truncate">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="text-slate-300 truncate">{item.level}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="space-y-3">
              {risk_distribution.map((item) => {
                const total = summary.total_transactions || 1;
                const percent = ((item.count / total) * 100).toFixed(1);

                return (
                  <div key={item.level} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-300 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        {item.name}
                      </span>
                      <div className="flex items-center gap-2 font-mono tabular-nums">
                        <span className="text-white font-bold">{item.count.toLocaleString()}</span>
                        <span className="text-slate-400 text-[11px]">({percent}%)</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-900/90 h-1.5 rounded-full overflow-hidden">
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

          <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Sensitivity: Balanced</span>
            <button
              onClick={() => onNavigate('model-insights')}
              className="text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1 cursor-pointer"
            >
              Inspect Model &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Payment Channel & Device Threat Breakdown */}
      {(channel_breakdown || device_breakdown) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2 mb-1">
              <Layers className="w-4 h-4 text-blue-400" />
              Payment Channel Risk Matrix
            </h2>
            <p className="text-xs text-slate-400 mb-4">Fraud rate and average ML risk score across payment rails</p>
            <div className="space-y-3">
              {(channel_breakdown || []).map((ch, idx) => {
                const rate = ch.total_count > 0 ? ((ch.fraud_count / ch.total_count) * 100).toFixed(1) : '0.0';
                return (
                  <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">{ch.payment_method}</span>
                      <div className="flex items-center gap-3 font-mono tabular-nums">
                        <span className="text-slate-400">{ch.total_count} txns</span>
                        <span className="text-rose-400 font-bold">{ch.fraud_count} flagged ({rate}%)</span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-rose-500 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(4, Number(ch.avg_risk_score)))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2 mb-1">
              <Smartphone className="w-4 h-4 text-amber-400" />
              Device Fingerprint Threat Index
            </h2>
            <p className="text-xs text-slate-400 mb-4">Top device classes ranked by average ML risk score</p>
            <div className="space-y-3">
              {(device_breakdown || []).map((dev, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="truncate pr-3">
                    <div className="font-semibold text-white truncate">{dev.device_type}</div>
                    <div className="text-[11px] text-slate-400 tabular-nums">{dev.total_count} total events</div>
                  </div>
                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <div className="text-amber-400 font-bold">Avg Score: {dev.avg_risk_score}</div>
                    <div className="text-[10px] text-rose-400">{dev.fraud_count} flagged</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Row 3: Top High-Risk Geographies & Recent Alerts Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Geographic Hotspots */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-400" />
              High-Risk Geographies
            </h2>
          </div>
          <p className="text-xs text-slate-400 mb-4">Locations with disproportionately elevated fraud attempts</p>

          <div className="space-y-3">
            {(top_locations || []).map((loc, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">{loc.location}</div>
                  <div className="text-[11px] text-slate-400 tabular-nums">{loc.total_count} total activities</div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-xs font-bold text-rose-400">{loc.fraud_count} flagged</div>
                  <div className="text-[10px] text-slate-400 font-mono">Avg Score: {loc.avg_risk_score}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Critical Alerts Table */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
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
                  <th className="pb-3 font-medium">Device &amp; Origin</th>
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
