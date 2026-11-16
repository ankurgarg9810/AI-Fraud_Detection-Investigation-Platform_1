import React, { useState } from 'react';
import { X, ShieldAlert, AlertTriangle, CheckCircle2, Smartphone, Globe, CreditCard, Clock, User, ArrowUpRight } from 'lucide-react';
import RiskBadge from './RiskBadge';
import { api } from '../services/api';

export default function TransactionModal({ transaction, onClose, onOpenInvestigation, onRefresh }) {
  const [isCreatingCase, setIsCreatingCase] = useState(false);
  const [createdCaseId, setCreatedCaseId] = useState(null);

  if (!transaction) return null;

  const handleCreateCase = async () => {
    try {
      setIsCreatingCase(true);
      const res = await api.createInvestigation({
        transaction_id: transaction.id,
        title: `Manual Investigation: ${transaction.id} (${transaction.risk_level} Risk)`,
        priority: transaction.risk_level === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
        notes: `Analyst opened case for review. Trigger score: ${transaction.risk_score}/100.`
      });
      setCreatedCaseId(res.id);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Failed to create investigation case: ' + err.message);
    } finally {
      setIsCreatingCase(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-gray-950 border border-gray-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-800 flex items-center justify-between sticky top-0 bg-gray-950/90 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gray-900 border border-gray-800 text-blue-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-mono">{transaction.id}</h3>
                <RiskBadge level={transaction.risk_level} score={transaction.risk_score} />
              </div>
              <p className="text-xs text-gray-400">Recorded: {transaction.timestamp}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-900 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Key Amount & Risk Score Hero */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800">
              <span className="text-xs text-gray-400 uppercase font-medium">Transaction Amount</span>
              <div className="text-2xl font-bold text-white mt-1">
                ₹{Number(transaction.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5" />
                {transaction.payment_method} &bull; {transaction.transaction_type}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400 uppercase font-medium">AI Fraud Probability</span>
                <span className="text-xs font-mono font-bold text-white">
                  {(Number(transaction.fraud_probability) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-800 h-2.5 rounded-full overflow-hidden mt-2.5">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${
                    transaction.risk_score >= 85 ? 'bg-red-500' :
                    transaction.risk_score >= 65 ? 'bg-orange-500' :
                    transaction.risk_score >= 35 ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(5, transaction.risk_score))}%` }}
                />
              </div>
              <div className="text-[11px] text-gray-400 mt-2 truncate">
                {transaction.recommendation || 'Standard Clearance'}
              </div>
            </div>
          </div>

          {/* Explainable AI Risk Factors */}
          <div className="p-4 rounded-xl bg-gray-900/60 border border-gray-800">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-300 uppercase tracking-wider mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Machine Learning Forensic Triggers
            </div>
            <ul className="space-y-2">
              {(transaction.risk_factors || []).map((factor, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-gray-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Detailed Attributes Grid */}
          <div>
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Telemetry & Behavioral Profile
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-gray-900/40 border border-gray-800/80">
                <span className="text-gray-400">Customer ID</span>
                <div className="font-medium text-white font-mono mt-0.5">{transaction.customer_id}</div>
              </div>
              <div className="p-3 rounded-lg bg-gray-900/40 border border-gray-800/80">
                <span className="text-gray-400">Location</span>
                <div className="font-medium text-white mt-0.5">{transaction.location} ({transaction.country})</div>
              </div>
              <div className="p-3 rounded-lg bg-gray-900/40 border border-gray-800/80">
                <span className="text-gray-400">Device Fingerprint</span>
                <div className="font-medium text-white mt-0.5 truncate">{transaction.device_type}</div>
              </div>
              <div className="p-3 rounded-lg bg-gray-900/40 border border-gray-800/80">
                <span className="text-gray-400">IP Address</span>
                <div className="font-medium text-white font-mono mt-0.5">{transaction.ip_address}</div>
              </div>
              <div className="p-3 rounded-lg bg-gray-900/40 border border-gray-800/80">
                <span className="text-gray-400">Spend Ratio</span>
                <div className="font-medium text-white mt-0.5">{transaction.avg_amount_ratio}x avg</div>
              </div>
              <div className="p-3 rounded-lg bg-gray-900/40 border border-gray-800/80">
                <span className="text-gray-400">24h Txn Count</span>
                <div className="font-medium text-white mt-0.5">{transaction.prev_24h_txn_count} txns</div>
              </div>
            </div>
          </div>

          {/* Investigation Case Status */}
          {transaction.investigation ? (
            <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-500/30 flex items-center justify-between">
              <div>
                <span className="text-xs text-blue-400 font-semibold">Active Investigation Linked</span>
                <div className="text-sm font-medium text-white font-mono mt-0.5">
                  {transaction.investigation.id} &bull; Status: {transaction.investigation.status}
                </div>
              </div>
              <button
                onClick={() => onOpenInvestigation && onOpenInvestigation(transaction.investigation.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer"
              >
                Open Case
              </button>
            </div>
          ) : createdCaseId ? (
            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Investigation case <strong>{createdCaseId}</strong> created successfully!</span>
            </div>
          ) : (
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-xs font-medium text-gray-300 hover:text-white bg-gray-900 hover:bg-gray-800 border border-gray-800 transition cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={handleCreateCase}
                disabled={isCreatingCase}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition shadow-lg shadow-indigo-600/20 cursor-pointer disabled:opacity-50"
              >
                {isCreatingCase ? 'Creating Case...' : 'Open Investigation Case'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
