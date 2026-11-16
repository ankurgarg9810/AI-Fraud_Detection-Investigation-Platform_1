import React, { useState, useEffect } from 'react';
import { ShieldAlert, Search, Filter, Tag, Clock, User, ArrowUpRight, CheckCircle2, AlertOctagon } from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import { api } from '../services/api';

export default function Investigations({ onSelectCase }) {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCases();
  }, [statusFilter, priorityFilter]);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const res = await api.getInvestigations({
        status: statusFilter,
        priority: priorityFilter,
        search: search.trim()
      });
      setCases(res.data);
    } catch (err) {
      console.error('Failed to load investigation cases:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCases();
  };

  const statuses = ['ALL', 'OPEN', 'UNDER_REVIEW', 'CONFIRMED_FRAUD', 'FALSE_POSITIVE', 'RESOLVED'];

  const getStatusBadge = (st) => {
    switch (st) {
      case 'OPEN':
        return <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">OPEN</span>;
      case 'UNDER_REVIEW':
        return <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">UNDER REVIEW</span>;
      case 'CONFIRMED_FRAUD':
        return <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red-500/15 text-red-400 border border-red-500/30">CONFIRMED FRAUD</span>;
      case 'FALSE_POSITIVE':
        return <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">FALSE POSITIVE</span>;
      case 'RESOLVED':
        return <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-gray-500/15 text-gray-400 border border-gray-500/30">RESOLVED</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-gray-800 text-gray-300">{st}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Filter and Search Bar */}
      <div className="bg-gray-950 border border-gray-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {statuses.map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                    : 'bg-gray-900 text-gray-400 hover:text-white hover:bg-gray-850 border border-gray-800'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-72">
            <div className="relative grow">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search case, customer, txn..."
                className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-white transition cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Cases List */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-16 text-center text-xs text-gray-400 bg-gray-950 border border-gray-800 rounded-2xl">
            Loading investigation cases dossier...
          </div>
        ) : cases.length === 0 ? (
          <div className="p-16 text-center text-xs text-gray-400 bg-gray-950 border border-gray-800 rounded-2xl">
            No investigation cases match the selected filter criteria.
          </div>
        ) : (
          cases.map((c) => (
            <div
              key={c.id}
              onClick={() => onSelectCase(c.id)}
              className="p-5 rounded-2xl bg-gray-950 border border-gray-800 hover:border-gray-700 transition cursor-pointer shadow-sm group space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-sm text-blue-400 group-hover:underline">{c.id}</span>
                  {getStatusBadge(c.status)}
                  <RiskBadge level={c.priority} />
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3" />
                    {c.created_at}
                  </span>
                  <span className="flex items-center gap-1 font-medium text-gray-300">
                    <User className="w-3 h-3 text-blue-400" />
                    {c.assigned_to}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-white tracking-tight">{c.title}</h4>
                {c.resolution_summary && (
                  <p className="text-xs text-emerald-400 mt-1 bg-emerald-950/20 p-2 rounded-lg border border-emerald-500/20">
                    <strong>Resolution:</strong> {c.resolution_summary}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-800/60 text-xs">
                <div className="flex items-center gap-4 text-gray-400">
                  <span>Txn: <strong className="text-white font-mono">{c.transaction_id}</strong></span>
                  <span>Amount: <strong className="text-white">₹{Number(c.amount).toLocaleString('en-IN')}</strong></span>
                  <span>Origin: <strong className="text-gray-300">{c.location}</strong></span>
                </div>

                <div className="flex items-center gap-1.5">
                  {(c.evidence_tags || []).slice(0, 3).map((tag, i) => (
                    <span key={i} className="px-2 py-0.5 rounded text-[10px] font-mono bg-gray-900 border border-gray-800 text-indigo-400">
                      {tag}
                    </span>
                  ))}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCase(c.id);
                    }}
                    className="ml-2 px-3 py-1 rounded-lg text-xs font-semibold bg-gray-900 hover:bg-gray-850 border border-gray-700 text-blue-400 hover:text-blue-300 transition"
                  >
                    Manage &rarr;
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
