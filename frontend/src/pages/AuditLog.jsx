import React, { useState, useEffect } from 'react';
import { ScrollText, RefreshCw, Download, Filter, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState('ALL');

  useEffect(() => {
    loadLogs();
  }, [entityFilter]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const res = await api.getAuditLogs({ entity_type: entityFilter, limit: 120 });
      setLogs(res.data || []);
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fraudshield-audit-logs-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const entityTypes = ['ALL', 'USER', 'TEST_SUITE', 'TRANSACTION', 'INVESTIGATION'];

  return (
    <div className="space-y-6">
      <div className="bg-gray-950 border border-gray-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <ScrollText className="w-4 h-4" />
            Immutable Security &amp; Governance Ledger
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Platform Audit Trail
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Tracks analyst logins, test case suite executions, investigation state changes, and transaction ingestions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJson}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-200 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-blue-400" />
            Export JSON
          </button>
          <button
            onClick={loadLogs}
            className="p-2 rounded-xl bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 cursor-pointer"
            title="Refresh logs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-400 flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5" /> Entity:
        </span>
        {entityTypes.map((type) => (
          <button
            key={type}
            onClick={() => setEntityFilter(type)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              entityFilter === type
                ? 'bg-blue-600 text-white'
                : 'bg-gray-950 border border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-gray-950 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-900/60 text-gray-400">
                <th className="py-3 px-4 font-medium">ID</th>
                <th className="py-3 px-4 font-medium">Action</th>
                <th className="py-3 px-4 font-medium">Entity Type</th>
                <th className="py-3 px-4 font-medium">Entity ID</th>
                <th className="py-3 px-4 font-medium">Details</th>
                <th className="py-3 px-4 font-medium">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    Loading audit events...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    No audit events recorded for this filter yet.
                  </td>
                </tr>
              ) : (
                logs.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-900/40 transition">
                    <td className="py-3 px-4 font-mono text-gray-400">#{row.id}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-mono text-[11px] font-semibold">
                        {row.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-gray-300">{row.entity_type}</td>
                    <td className="py-3 px-4 font-mono text-blue-400">{row.entity_id}</td>
                    <td className="py-3 px-4 text-gray-300 max-w-md">{row.details}</td>
                    <td className="py-3 px-4 font-mono text-gray-400 text-[11px]">{row.created_at}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
