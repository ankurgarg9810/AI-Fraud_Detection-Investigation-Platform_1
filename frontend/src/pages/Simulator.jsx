import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Save, 
  Sparkles, 
  ArrowRight,
  RefreshCw,
  Terminal,
  Clock
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import { api } from '../services/api';

export default function Simulator({ onTransactionCreated, initialPayload }) {
  const [formData, setFormData] = useState({
    amount: 85000,
    currency: 'INR',
    transaction_type: 'TRANSFER',
    payment_method: 'Net Banking',
    location: 'Unknown / Proxy',
    country: 'XX',
    device_type: 'Emulator / Virtual Machine',
    hour_of_day: 2,
    distance_from_home_km: 4500,
    prev_24h_txn_count: 14,
    avg_amount_ratio: 9.5,
    failed_attempts_last_hour: 3,
    login_delay_sec: 3.5,
    is_foreign_transaction: 1
  });

  const [scoring, setScoring] = useState(false);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(null);

  useEffect(() => {
    if (initialPayload) {
      setFormData((prev) => ({ ...prev, ...initialPayload }));
      setResult(null);
      setSaveSuccess(null);
    }
  }, [initialPayload]);

  const presets = [
    {
      name: 'Midnight Crypto Drain',
      desc: 'High value at 2 AM from emulator via unknown proxy',
      badge: 'Critical Outlier',
      data: {
        amount: 98000,
        currency: 'INR',
        transaction_type: 'TRANSFER',
        payment_method: 'Crypto Wallet',
        location: 'Unknown / Proxy',
        country: 'XX',
        device_type: 'Emulator / Virtual Machine',
        hour_of_day: 2,
        distance_from_home_km: 5200,
        prev_24h_txn_count: 16,
        avg_amount_ratio: 12.0,
        failed_attempts_last_hour: 3,
        login_delay_sec: 2.8,
        is_foreign_transaction: 1
      }
    },
    {
      name: 'Legitimate Coffee Shop',
      desc: 'Routine daytime UPI payment on customer iPhone',
      badge: 'Normal Behavior',
      data: {
        amount: 280,
        currency: 'INR',
        transaction_type: 'PAYMENT',
        payment_method: 'UPI',
        location: 'Delhi',
        country: 'IN',
        device_type: 'Mobile App (iOS)',
        hour_of_day: 15,
        distance_from_home_km: 3.5,
        prev_24h_txn_count: 2,
        avg_amount_ratio: 0.9,
        failed_attempts_last_hour: 0,
        login_delay_sec: 42,
        is_foreign_transaction: 0
      }
    },
    {
      name: 'Botnet Credential Stuffing',
      desc: 'Rapid micro-probing with multiple failed attempts',
      badge: 'Automated Bot',
      data: {
        amount: 5.0,
        currency: 'INR',
        transaction_type: 'PAYMENT',
        payment_method: 'Credit Card',
        location: 'London',
        country: 'UK',
        device_type: 'Headless Browser / Bot',
        hour_of_day: 4,
        distance_from_home_km: 6800,
        prev_24h_txn_count: 28,
        avg_amount_ratio: 0.05,
        failed_attempts_last_hour: 4,
        login_delay_sec: 1.2,
        is_foreign_transaction: 1
      }
    },
    {
      name: 'Foreign Vacation Booking',
      desc: 'Moderate spend overseas during daylight hours',
      badge: 'Medium Review',
      data: {
        amount: 14500,
        currency: 'INR',
        transaction_type: 'PAYMENT',
        payment_method: 'Credit Card',
        location: 'Dubai',
        country: 'AE',
        device_type: 'Mobile App (Android)',
        hour_of_day: 13,
        distance_from_home_km: 2100,
        prev_24h_txn_count: 4,
        avg_amount_ratio: 2.4,
        failed_attempts_last_hour: 0,
        login_delay_sec: 38,
        is_foreign_transaction: 1
      }
    }
  ];

  const handleScore = async () => {
    try {
      setScoring(true);
      setSaveSuccess(null);
      const res = await api.predictFraud(formData);
      setResult(res);
    } catch (err) {
      alert('Prediction failed: ' + err.message);
    } finally {
      setScoring(false);
    }
  };

  const handleSaveTransaction = async () => {
    try {
      setSaving(true);
      const res = await api.createTransaction(formData);
      setSaveSuccess(res);
      if (onTransactionCreated) onTransactionCreated();
    } catch (err) {
      alert('Failed to save transaction: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const applyPreset = (presetData) => {
    setFormData(presetData);
    setResult(null);
    setSaveSuccess(null);
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-purple-950/20 border border-blue-500/20 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              Machine Learning Inference Sandbox
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Real-Time AI Fraud Risk Simulator
            </h2>
            <p className="text-xs text-gray-400 mt-1 max-w-xl">
              Simulate arbitrary transactions through the trained Random Forest classifier. Inspect real-time risk scores, calibrated fraud probabilities, and explainable forensic anomaly triggers.
            </p>
          </div>

          <button
            onClick={handleScore}
            disabled={scoring}
            className="px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 transition shadow-lg shadow-indigo-500/25 flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {scoring ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            <span>Evaluate AI Risk Score</span>
          </button>
        </div>

        {/* Preset Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-gray-800/80">
          {presets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => applyPreset(p.data)}
              className="p-3.5 rounded-xl bg-gray-900/60 hover:bg-gray-850 border border-gray-800 text-left transition cursor-pointer hover:border-gray-700 group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-white group-hover:text-blue-400 transition">{p.name}</span>
              </div>
              <p className="text-[11px] text-gray-400 line-clamp-1">{p.desc}</p>
              <div className="mt-2 text-[10px] text-blue-400 font-medium">Load scenario &rarr;</div>
            </button>
          ))}
        </div>
      </div>

      {/* Grid: Form & Result Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Parameters Form (7 cols) */}
        <div className="lg:col-span-7 bg-gray-950 border border-gray-800 rounded-2xl p-6 shadow-sm space-y-5">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Terminal className="w-4 h-4 text-blue-400" />
            Transaction Telemetry Input
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Amount */}
            <div>
              <label className="block text-gray-400 mb-1 font-medium">Transaction Amount (₹)</label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Spend Ratio */}
            <div>
              <label className="block text-gray-400 mb-1 font-medium">Spend vs. Customer Average Ratio</label>
              <input
                type="number"
                step="0.1"
                value={formData.avg_amount_ratio}
                onChange={(e) => setFormData({ ...formData, avg_amount_ratio: parseFloat(e.target.value) || 1.0 })}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Type */}
            <div>
              <label className="block text-gray-400 mb-1 font-medium">Transaction Type</label>
              <select
                value={formData.transaction_type}
                onChange={(e) => setFormData({ ...formData, transaction_type: e.target.value })}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="TRANSFER">TRANSFER</option>
                <option value="PAYMENT">PAYMENT</option>
                <option value="CASH_OUT">CASH_OUT</option>
                <option value="DEBIT">DEBIT</option>
                <option value="CASH_IN">CASH_IN</option>
              </select>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-gray-400 mb-1 font-medium">Payment Method / Channel</label>
              <select
                value={formData.payment_method}
                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="UPI">UPI</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Net Banking">Net Banking</option>
                <option value="Crypto Wallet">Crypto Wallet</option>
              </select>
            </div>

            {/* Device Fingerprint */}
            <div>
              <label className="block text-gray-400 mb-1 font-medium">Device Fingerprint</label>
              <select
                value={formData.device_type}
                onChange={(e) => setFormData({ ...formData, device_type: e.target.value })}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Mobile App (iOS)">Mobile App (iOS)</option>
                <option value="Mobile App (Android)">Mobile App (Android)</option>
                <option value="Desktop Web (Chrome)">Desktop Web (Chrome)</option>
                <option value="Desktop Web (Firefox)">Desktop Web (Firefox)</option>
                <option value="Headless Browser / Bot">Headless Browser / Bot</option>
                <option value="Rooted / Jailbroken Device">Rooted / Jailbroken Device</option>
                <option value="Emulator / Virtual Machine">Emulator / Virtual Machine</option>
                <option value="Unknown Device Fingerprint">Unknown Device Fingerprint</option>
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-gray-400 mb-1 font-medium">Origin Location</label>
              <select
                value={formData.location}
                onChange={(e) => {
                  const loc = e.target.value;
                  const isForeign = ['New York', 'London', 'Dubai', 'Singapore', 'Unknown / Proxy'].includes(loc) ? 1 : 0;
                  setFormData({ ...formData, location: loc, is_foreign_transaction: isForeign });
                }}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Delhi">Delhi (Domestic)</option>
                <option value="Mumbai">Mumbai (Domestic)</option>
                <option value="Bangalore">Bangalore (Domestic)</option>
                <option value="New York">New York (Overseas)</option>
                <option value="London">London (Overseas)</option>
                <option value="Dubai">Dubai (Overseas)</option>
                <option value="Singapore">Singapore (Overseas)</option>
                <option value="Unknown / Proxy">Unknown / TOR Proxy / VPN</option>
              </select>
            </div>

            {/* Hour of Day */}
            <div>
              <label className="block text-gray-400 mb-1 font-medium">
                Hour of Day ({String(formData.hour_of_day).padStart(2, '0')}:00 {formData.hour_of_day >= 1 && formData.hour_of_day <= 5 ? '(Vulnerable Night)' : ''})
              </label>
              <input
                type="range"
                min="0"
                max="23"
                value={formData.hour_of_day}
                onChange={(e) => setFormData({ ...formData, hour_of_day: parseInt(e.target.value) })}
                className="w-full accent-blue-500"
              />
            </div>

            {/* Distance from Home */}
            <div>
              <label className="block text-gray-400 mb-1 font-medium">Distance from Home: {formData.distance_from_home_km} km</label>
              <input
                type="range"
                min="1"
                max="9000"
                step="50"
                value={formData.distance_from_home_km}
                onChange={(e) => setFormData({ ...formData, distance_from_home_km: parseFloat(e.target.value) })}
                className="w-full accent-blue-500"
              />
            </div>

            {/* 24h Txn Count */}
            <div>
              <label className="block text-gray-400 mb-1 font-medium">Transactions in Past 24h</label>
              <input
                type="number"
                min="0"
                value={formData.prev_24h_txn_count}
                onChange={(e) => setFormData({ ...formData, prev_24h_txn_count: parseInt(e.target.value) || 0 })}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Failed Attempts */}
            <div>
              <label className="block text-gray-400 mb-1 font-medium">Failed PIN/OTP Attempts in Last Hour</label>
              <input
                type="number"
                min="0"
                max="10"
                value={formData.failed_attempts_last_hour}
                onChange={(e) => setFormData({ ...formData, failed_attempts_last_hour: parseInt(e.target.value) || 0 })}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleScore}
              disabled={scoring}
              className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              <span>Run AI Evaluation</span>
            </button>
          </div>
        </div>

        {/* Prediction Results Display (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-gray-950 border border-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white tracking-tight">AI Risk Scorecard</h3>
              {result && <RiskBadge level={result.risk_level} />}
            </div>

            {scoring ? (
              <div className="py-16 text-center space-y-3">
                <RefreshCw className="w-8 h-8 text-blue-400 animate-spin mx-auto" />
                <p className="text-xs text-gray-400">Computing Random Forest decision trees...</p>
              </div>
            ) : !result ? (
              <div className="py-16 text-center text-xs text-gray-400 space-y-2">
                <Zap className="w-8 h-8 text-gray-600 mx-auto" />
                <p>Click <strong>"Evaluate AI Risk Score"</strong> or select a preset to analyze fraud risk.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Score Hero Meter */}
                <div className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800 text-center">
                  <div className="text-4xl font-extrabold tracking-tight font-mono text-white">
                    {result.risk_score}
                    <span className="text-base text-gray-400 font-normal"> / 100</span>
                  </div>
                  <div className="text-xs font-medium text-gray-300 mt-1">
                    Fraud Likelihood: {(result.fraud_probability * 100).toFixed(1)}%
                  </div>

                  <div className="w-full bg-gray-800 h-3 rounded-full overflow-hidden mt-3.5">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        result.risk_score >= 85 ? 'bg-red-500 shadow-lg shadow-red-500/50' :
                        result.risk_score >= 65 ? 'bg-orange-500' :
                        result.risk_score >= 35 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(5, result.risk_score))}%` }}
                    />
                  </div>

                  <div className="text-[11px] text-gray-300 mt-3 bg-gray-950/70 p-2.5 rounded-xl border border-gray-800/80">
                    {result.recommendation}
                  </div>
                  {result.inference_engine && (
                    <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-gray-400">
                      <span>{result.inference_engine}</span>
                      {result.latency_ms !== undefined && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {result.latency_ms}ms
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Feature Contributions Waterfall */}
                {result.feature_contributions && result.feature_contributions.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">
                      XAI Feature Attribution Weights
                    </span>
                    <div className="space-y-2 p-3 rounded-xl bg-gray-900/50 border border-gray-800">
                      {result.feature_contributions.slice(0, 5).map((c, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-gray-300 truncate pr-2">
                              {c.feature} <span className="text-gray-500 font-mono">({c.value})</span>
                            </span>
                            <span className={`font-mono font-bold shrink-0 ${c.impact >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                              {c.impact >= 0 ? `+${c.impact}` : c.impact}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-950 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${c.impact >= 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                              style={{ width: `${Math.min(100, Math.abs(c.impact) * 3)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* XAI Factors */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">
                    Forensic Factors Triggered
                  </span>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {result.risk_factors.map((f, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-gray-900/60 border border-gray-800/70 text-xs text-gray-300 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Save to DB Button */}
                {saveSuccess ? (
                  <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Transaction <strong>{saveSuccess.transaction_id}</strong> recorded to database!</span>
                  </div>
                ) : (
                  <button
                    onClick={handleSaveTransaction}
                    disabled={saving}
                    className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-gray-800 hover:bg-gray-700 border border-gray-700 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5 text-blue-400" />
                    <span>{saving ? 'Recording to Database...' : 'Commit & Ingest into Registry'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
