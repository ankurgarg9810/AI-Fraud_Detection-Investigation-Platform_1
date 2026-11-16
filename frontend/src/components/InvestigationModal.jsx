import React, { useState, useEffect } from 'react';
import { X, ShieldAlert, Send, Clock, User, CheckCircle2, AlertOctagon, Tag } from 'lucide-react';
import RiskBadge from './RiskBadge';
import { api } from '../services/api';

export default function InvestigationModal({ caseId, onClose, onUpdated }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newNote, setNewNote] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (caseId) {
      loadCase();
    }
  }, [caseId]);

  const loadCase = async () => {
    try {
      setLoading(true);
      const res = await api.getInvestigationById(caseId);
      setData(res);
      setStatus(res.status);
      setPriority(res.priority);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      setSubmittingNote(true);
      await api.addInvestigationNote(caseId, {
        author: data?.assigned_to || 'Marcus Chen (Lead Investigator)',
        note: newNote.trim(),
        action_type: 'COMMENT'
      });
      setNewNote('');
      await loadCase();
      if (onUpdated) onUpdated();
    } catch (err) {
      alert('Failed to add note: ' + err.message);
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleUpdateCase = async (overrideStatus = null) => {
    try {
      setUpdatingStatus(true);
      const targetStatus = overrideStatus || status;
      await api.updateInvestigation(caseId, {
        status: targetStatus,
        priority: priority,
        assigned_to: data?.assigned_to
      });
      setStatus(targetStatus);
      await loadCase();
      if (onUpdated) onUpdated();
    } catch (err) {
      alert('Failed to update case: ' + err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (!caseId) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-gray-950 border border-gray-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-800 flex items-center justify-between bg-gray-950/90 backdrop-blur shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-mono">{caseId}</h3>
                {data && <RiskBadge level={data.risk_level} score={data.risk_score} />}
              </div>
              <p className="text-xs text-gray-400">{data?.title || 'Loading case...'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-900 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {loading ? (
          <div className="p-12 text-center text-sm text-gray-400">Loading case forensics...</div>
        ) : !data ? (
          <div className="p-12 text-center text-sm text-red-400">Case not found.</div>
        ) : (
          <div className="p-6 overflow-y-auto space-y-6 grow">
            {/* Controls Bar */}
            <div className="p-4 rounded-xl bg-gray-900/60 border border-gray-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-gray-400 mb-1 font-medium">Investigation Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                  <option value="CONFIRMED_FRAUD">CONFIRMED_FRAUD</option>
                  <option value="FALSE_POSITIVE">FALSE_POSITIVE</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-400 mb-1 font-medium">Priority Level</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="CRITICAL">CRITICAL</option>
                  <option value="HIGH">HIGH</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LOW">LOW</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => handleUpdateCase()}
                  disabled={updatingStatus}
                  className="w-full py-1.5 px-3 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer disabled:opacity-50"
                >
                  {updatingStatus ? 'Saving...' : 'Apply Status Change'}
                </button>
              </div>
            </div>

            {/* Quick Resolution Action Shortcuts */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleUpdateCase('CONFIRMED_FRAUD')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 transition cursor-pointer"
              >
                <AlertOctagon className="w-3.5 h-3.5" />
                Confirm Fraud & Block Entity
              </button>
              <button
                onClick={() => handleUpdateCase('FALSE_POSITIVE')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 transition cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mark Verified / False Positive
              </button>
            </div>

            {/* Linked Transaction Highlights */}
            <div className="p-4 rounded-xl bg-gray-900/40 border border-gray-800 space-y-2">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Transaction Profile Under Scrutiny
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                <div>
                  <span className="text-gray-400">Transaction ID</span>
                  <div className="font-mono text-white font-medium">{data.transaction_id}</div>
                </div>
                <div>
                  <span className="text-gray-400">Customer ID</span>
                  <div className="font-mono text-white font-medium">{data.customer_id}</div>
                </div>
                <div>
                  <span className="text-gray-400">Amount</span>
                  <div className="text-white font-bold">₹{Number(data.amount).toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <span className="text-gray-400">Origin Location</span>
                  <div className="text-white font-medium">{data.location}</div>
                </div>
              </div>
            </div>

            {/* Evidence Tags */}
            {data.evidence_tags && data.evidence_tags.length > 0 && (
              <div>
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">
                  Evidence Indicators
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {data.evidence_tags.map((tag, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-gray-900 border border-gray-800 text-indigo-400 font-mono">
                      <Tag className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Investigation Notes & Timeline */}
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-3">
                Investigation Audit Trail & Notes ({data.notes?.length || 0})
              </span>
              <div className="space-y-3">
                {(data.notes || []).map((n) => (
                  <div key={n.id} className="p-3.5 rounded-xl bg-gray-900/70 border border-gray-800/80 text-xs">
                    <div className="flex items-center justify-between text-gray-400 mb-1.5">
                      <div className="flex items-center gap-1.5 font-medium text-gray-200">
                        <User className="w-3.5 h-3.5 text-blue-400" />
                        <span>{n.author}</span>
                        {n.action_type && n.action_type !== 'COMMENT' && (
                          <span className="px-1.5 py-0.2 rounded bg-gray-800 text-[10px] text-gray-400 border border-gray-700">
                            {n.action_type}
                          </span>
                        )}
                      </div>
                      <span className="flex items-center gap-1 text-gray-400 text-[11px]">
                        <Clock className="w-3 h-3" />
                        {n.created_at}
                      </span>
                    </div>
                    <p className="text-gray-300 leading-relaxed">{n.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer Note Input */}
        <form onSubmit={handleAddNote} className="p-4 border-t border-gray-800 bg-gray-950 flex items-center gap-3 shrink-0">
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Add analyst note, forensics evidence, or resolution update..."
            className="grow bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 placeholder-gray-400"
          />
          <button
            type="submit"
            disabled={submittingNote || !newNote.trim()}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer disabled:opacity-40"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Post</span>
          </button>
        </form>
      </div>
    </div>
  );
}
