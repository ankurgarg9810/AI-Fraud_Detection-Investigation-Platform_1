import React, { useState, useEffect } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, ArrowUpDown, Eye, CreditCard, Download } from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import { api } from '../services/api';

export default function Transactions({ onSelectTransaction }) {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('timestamp');
  const [sortDir, setSortDir] = useState('DESC');

  useEffect(() => {
    fetchData(1);
  }, [riskFilter, typeFilter, sortBy, sortDir]);

  const fetchData = async (targetPage = 1) => {
    try {
      setLoading(true);
      const params = {
        page: targetPage,
        limit: 20,
        risk_level: riskFilter,
        transaction_type: typeFilter,
        search: search.trim(),
        sort_by: sortBy,
        sort_dir: sortDir
      };
      const res = await api.getTransactions(params);
      setTransactions(res.data);
      setPagination(res.pagination);
    } catch (err) {
      console.error('Failed to load transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData(1);
  };

  const handleExportCsv = () => {
    if (!transactions.length) return;
    const headers = ['id', 'customer_id', 'amount', 'currency', 'transaction_type', 'payment_method', 'location', 'device_type', 'ip_address', 'risk_score', 'risk_level', 'status', 'timestamp'];
    const rows = transactions.map((t) =>
      headers.map((h) => `"${String(t[h] ?? '').replaceAll('"', '""')}"`).join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fraudshield-transactions-page-${pagination.page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const riskFilters = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
  const typeFilters = ['ALL', 'TRANSFER', 'PAYMENT', 'CASH_OUT', 'DEBIT', 'CASH_IN'];

  return (
    <div className="space-y-6">
      {/* Top Filter & Search Bar */}
      <div className="bg-gray-950 border border-gray-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Risk Level Pills */}
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {riskFilters.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setRiskFilter(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  riskFilter === lvl
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                    : 'bg-gray-900 text-gray-400 hover:text-white hover:bg-gray-850 border border-gray-800'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full sm:w-72">
            <div className="relative grow">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Txn, Cust, City, IP..."
                className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-white transition cursor-pointer"
            >
              Filter
            </button>
          </form>
        </div>

        {/* Secondary filters row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-800/80 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-gray-400">Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-gray-900 border border-gray-800 text-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none"
            >
              {typeFilters.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-gray-400">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-gray-900 border border-gray-800 text-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none"
              >
                <option value="timestamp">Timestamp</option>
                <option value="risk_score">Risk Score</option>
                <option value="amount">Amount</option>
              </select>
              <button
                onClick={() => setSortDir(d => d === 'ASC' ? 'DESC' : 'ASC')}
                className="px-2 py-1 rounded bg-gray-900 border border-gray-800 text-gray-300 hover:text-white cursor-pointer font-mono"
              >
                {sortDir}
              </button>
            </div>
            <span className="text-gray-400 font-mono">
              Showing {transactions.length} of {pagination.total.toLocaleString()}
            </span>
            <button
              onClick={handleExportCsv}
              disabled={transactions.length === 0}
              className="px-2.5 py-1 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 hover:text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              title="Export current view as CSV"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-gray-950 border border-gray-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-900/60 text-gray-400">
                <th className="py-3 px-4 font-medium">Txn ID</th>
                <th className="py-3 px-4 font-medium">Customer</th>
                <th className="py-3 px-4 font-medium">Amount</th>
                <th className="py-3 px-4 font-medium">Type & Channel</th>
                <th className="py-3 px-4 font-medium">Location</th>
                <th className="py-3 px-4 font-medium">Device Fingerprint</th>
                <th className="py-3 px-4 font-medium">Timestamp</th>
                <th className="py-3 px-4 font-medium">Risk Score</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400">
                    Loading transactions registry...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400">
                    No transactions match the selected filters.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => onSelectTransaction(t)}
                    className="hover:bg-gray-900/50 transition cursor-pointer group"
                  >
                    <td className="py-3.5 px-4 font-mono font-medium text-blue-400 group-hover:underline">
                      {t.id}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-gray-300">
                      {t.customer_id}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white">
                      ₹{Number(t.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-gray-300">
                      <div className="font-medium text-gray-200">{t.transaction_type}</div>
                      <div className="text-[10px] text-gray-400">{t.payment_method}</div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-300">
                      <div>{t.location}</div>
                      <div className="text-[10px] text-gray-400">{t.country}</div>
                    </td>
                    <td className="py-3.5 px-4 text-gray-300 max-w-[140px] truncate">
                      {t.device_type}
                    </td>
                    <td className="py-3.5 px-4 text-gray-400 font-mono text-[11px]">
                      {t.timestamp}
                    </td>
                    <td className="py-3.5 px-4">
                      <RiskBadge level={t.risk_level} score={t.risk_score} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectTransaction(t);
                        }}
                        className="p-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-400 hover:text-white transition cursor-pointer"
                        title="View Full Forensics"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="p-4 border-t border-gray-800 flex items-center justify-between text-xs text-gray-400">
          <div>
            Page <span className="text-white font-bold">{pagination.page}</span> of {pagination.total_pages}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchData(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
              className="p-2 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 disabled:opacity-30 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchData(pagination.page + 1)}
              disabled={pagination.page >= pagination.total_pages || loading}
              className="p-2 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 disabled:opacity-30 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
