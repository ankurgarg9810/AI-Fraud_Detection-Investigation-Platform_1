import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  Play,
  CheckCircle2,
  XCircle,
  Zap,
  Clock,
  RefreshCw,
  ArrowUpRight,
  Database,
  ChevronDown,
  ChevronUp,
  Code2,
  Sparkles
} from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import { api } from '../services/api';

export default function TestCaseLab({ onOpenInSimulator, onTransactionCreated }) {
  const [testCases, setTestCases] = useState([]);
  const [resultsMap, setResultsMap] = useState({});
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [runningAll, setRunningAll] = useState(false);
  const [runningId, setRunningId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [ingestedIds, setIngestedIds] = useState({});
  const [showCustomRunner, setShowCustomRunner] = useState(false);
  const [customJson, setCustomJson] = useState(
    JSON.stringify(
      {
        customer_id: 'CUST_CUSTOM_01',
        amount: 64000,
        currency: 'INR',
        transaction_type: 'TRANSFER',
        payment_method: 'Net Banking',
        location: 'Unknown / Proxy',
        country: 'XX',
        device_type: 'Emulator / Virtual Machine',
        hour_of_day: 3,
        distance_from_home_km: 3800,
        prev_24h_txn_count: 10,
        avg_amount_ratio: 6.4,
        failed_attempts_last_hour: 2,
        login_delay_sec: 3.1,
        is_foreign_transaction: 1
      },
      null,
      2
    )
  );
  const [customResult, setCustomResult] = useState(null);
  const [customError, setCustomError] = useState('');

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      setLoading(true);
      const res = await api.getTestCases();
      setTestCases(res.test_cases || []);
    } catch (err) {
      console.error('Failed to load test cases:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunAll = async () => {
    try {
      setRunningAll(true);
      const res = await api.runTestCases({});
      const map = {};
      for (const item of res.results || []) {
        map[item.test_case.id] = item;
      }
      setResultsMap(map);
      setSummary(res.summary);
      if (res.results?.[0]) {
        setExpandedId(res.results[0].test_case.id);
      }
    } catch (err) {
      alert('Failed to execute test suite: ' + err.message);
    } finally {
      setRunningAll(false);
    }
  };

  const handleRunSingle = async (tc) => {
    try {
      setRunningId(tc.id);
      const res = await api.runTestCases({ ids: [tc.id] });
      const item = res.results?.[0];
      if (item) {
        setResultsMap((prev) => ({ ...prev, [tc.id]: item }));
        setExpandedId(tc.id);
      }
    } catch (err) {
      alert(`Failed to run ${tc.id}: ` + err.message);
    } finally {
      setRunningId(null);
    }
  };

  const handleIngest = async (tc) => {
    try {
      const res = await api.createTransaction(tc.payload);
      setIngestedIds((prev) => ({ ...prev, [tc.id]: res.transaction_id }));
      if (onTransactionCreated) onTransactionCreated();
    } catch (err) {
      alert('Failed to ingest test case transaction: ' + err.message);
    }
  };

  const handleRunCustom = async () => {
    setCustomError('');
    try {
      const parsed = JSON.parse(customJson);
      const res = await api.runTestCases({
        customTest: {
          id: 'TC-CUSTOM',
          name: 'Custom JSON Test',
          payload: parsed,
          expected_levels: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
        }
      });
      setCustomResult(res.results?.[0] || null);
    } catch (err) {
      setCustomError(err.message || 'Invalid JSON payload');
    }
  };

  if (loading) {
    return (
      <div className="p-16 text-center text-xs text-gray-400">
        Loading fraud detection test suite...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-950/40 via-blue-950/30 to-indigo-950/30 border border-emerald-500/25 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <FlaskConical className="w-4 h-4" />
              Automated Verification &amp; Test Case Showcase
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              FraudShield AI Test Case Lab
            </h2>
            <p className="text-xs text-gray-400 mt-1 max-w-2xl">
              Execute end-to-end validation scenarios against the live Random Forest classifier &amp; XAI engine. Verify expected risk tiers, inspect feature attribution weights, or ingest test cases directly into the live registry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setShowCustomRunner((v) => !v)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-200 transition flex items-center gap-2 cursor-pointer"
            >
              <Code2 className="w-4 h-4 text-blue-400" />
              <span>Custom JSON Test</span>
            </button>
            <button
              onClick={handleRunAll}
              disabled={runningAll}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-600/20 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {runningAll ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              <span>{runningAll ? 'Running Suite...' : `Run All ${testCases.length} Test Cases`}</span>
            </button>
          </div>
        </div>

        {/* Suite Metrics Strip */}
        {summary && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-gray-800/80 text-xs">
            <div className="p-3 rounded-xl bg-gray-950/70 border border-gray-800">
              <span className="text-gray-400">Executed Cases</span>
              <div className="text-lg font-bold text-white font-mono mt-0.5">{summary.total}</div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
              <span className="text-emerald-400">Assertions Passed</span>
              <div className="text-lg font-bold text-emerald-300 font-mono mt-0.5">{summary.passed}</div>
            </div>
            <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-500/30">
              <span className="text-rose-400">Assertions Failed</span>
              <div className="text-lg font-bold text-rose-300 font-mono mt-0.5">{summary.failed}</div>
            </div>
            <div className="p-3 rounded-xl bg-gray-950/70 border border-gray-800">
              <span className="text-gray-400">Avg Inference Latency</span>
              <div className="text-lg font-bold text-blue-300 font-mono mt-0.5">{summary.avg_latency_ms} ms</div>
            </div>
          </div>
        )}
      </div>

      {/* Optional Custom JSON Test Runner */}
      {showCustomRunner && (
        <div className="bg-gray-950 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-blue-400" />
              Custom Telemetry JSON Test Runner
            </h3>
            <button
              onClick={handleRunCustom}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              Execute Custom Payload
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <textarea
                rows={11}
                value={customJson}
                onChange={(e) => setCustomJson(e.target.value)}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl p-3.5 text-xs font-mono text-gray-200 focus:outline-none focus:border-blue-500"
              />
              {customError && <p className="text-xs text-red-400 mt-1.5">{customError}</p>}
            </div>
            <div className="p-4 rounded-xl bg-gray-900/60 border border-gray-800 flex flex-col justify-center">
              {!customResult ? (
                <div className="text-center text-xs text-gray-400">
                  Edit the telemetry JSON on the left and click <strong>Execute Custom Payload</strong> to inspect live ML scoring.
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-gray-400">Predicted Output</span>
                    <RiskBadge level={customResult.prediction.risk_level} score={customResult.prediction.risk_score} />
                  </div>
                  <div className="text-gray-300 bg-gray-950 p-3 rounded-lg border border-gray-800">
                    {customResult.prediction.recommendation}
                  </div>
                  <div className="space-y-1">
                    {(customResult.prediction.risk_factors || []).map((f, i) => (
                      <div key={i} className="text-[11px] text-gray-300 flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Test Case Cards List */}
      <div className="space-y-4">
        {testCases.map((tc) => {
          const res = resultsMap[tc.id];
          const isExpanded = expandedId === tc.id;
          const isRunning = runningId === tc.id;
          const ingestedTxnId = ingestedIds[tc.id];

          return (
            <div
              key={tc.id}
              className={`bg-gray-950 border rounded-2xl p-5 transition ${
                res
                  ? res.passed
                    ? 'border-emerald-500/35'
                    : 'border-rose-500/40'
                  : 'border-gray-800 hover:border-gray-700'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-blue-500/15 border border-blue-500/30 text-blue-300 font-mono font-bold text-xs">
                      {tc.id}
                    </span>
                    <h3 className="text-sm font-bold text-white">{tc.name}</h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-gray-900 border border-gray-800 text-gray-300">
                      {tc.category}
                    </span>
                    {res && (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${
                          res.passed
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                        }`}
                      >
                        {res.passed ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {res.passed ? 'ASSERTION PASSED' : 'ASSERTION FAILED'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">{tc.description}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-400 pt-1">
                    <span>Amount: <strong className="text-white font-mono">₹{Number(tc.payload.amount).toLocaleString('en-IN')}</strong></span>
                    <span>Device: <strong className="text-gray-200">{tc.payload.device_type}</strong></span>
                    <span>Origin: <strong className="text-gray-200">{tc.payload.location}</strong></span>
                    <span>Expected: <strong className="text-indigo-300 font-mono">{tc.expected_label}</strong></span>
                  </div>
                </div>

                {/* Right Controls */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {res && (
                    <div className="flex items-center gap-2 mr-2">
                      <RiskBadge level={res.prediction.risk_level} score={res.prediction.risk_score} />
                      <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {res.latency_ms}ms
                      </span>
                    </div>
                  )}

                  <button
                    onClick={() => handleRunSingle(tc)}
                    disabled={isRunning || runningAll}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isRunning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{res ? 'Re-Run' : 'Run Test'}</span>
                  </button>

                  {onOpenInSimulator && (
                    <button
                      onClick={() => onOpenInSimulator(tc.payload)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 hover:text-white transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>Simulator</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    onClick={() => setExpandedId(isExpanded ? null : tc.id)}
                    className="p-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-400 hover:text-white cursor-pointer"
                    title="Toggle forensic breakdown"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Expanded Forensic Details */}
              {isExpanded && (
                <div className="mt-5 pt-5 border-t border-gray-800 grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
                  {/* Telemetry JSON */}
                  <div className="lg:col-span-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-400 uppercase tracking-wider text-[11px]">
                        Input Telemetry Vector
                      </span>
                      {ingestedTxnId ? (
                        <span className="text-emerald-400 font-mono text-[11px]">
                          Saved: {ingestedTxnId}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleIngest(tc)}
                          className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                        >
                          <Database className="w-3 h-3" />
                          Ingest to Live DB
                        </button>
                      )}
                    </div>
                    <pre className="p-3 rounded-xl bg-gray-900/90 border border-gray-800 font-mono text-[11px] text-gray-300 overflow-x-auto max-h-56">
                      {JSON.stringify(tc.payload, null, 2)}
                    </pre>
                  </div>

                  {/* XAI Attribution & Factors */}
                  <div className="lg:col-span-7 space-y-3">
                    {!res ? (
                      <div className="h-full flex items-center justify-center p-6 rounded-xl bg-gray-900/40 border border-gray-800 text-gray-400">
                        Click <strong className="mx-1 text-white">Run Test</strong> to inspect live ML predictions and feature attributions.
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-gray-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            XAI Feature Risk Attribution
                          </span>
                          <span className="text-[11px] font-mono text-gray-400">
                            Engine: <strong className="text-gray-200">{res.prediction.inference_engine}</strong>
                          </span>
                        </div>

                        <div className="space-y-2">
                          {(res.prediction.feature_contributions || []).slice(0, 5).map((c, idx) => (
                            <div key={idx} className="space-y-1">
                              <div className="flex justify-between text-[11px]">
                                <span className="text-gray-300">
                                  {c.feature} <span className="text-gray-500 font-mono">({c.value})</span>
                                </span>
                                <span className={`font-mono font-bold ${c.impact >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                                  {c.impact >= 0 ? `+${c.impact}` : c.impact} risk pts
                                </span>
                              </div>
                              <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${c.impact >= 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                                  style={{ width: `${Math.min(100, Math.abs(c.impact) * 3)}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 space-y-1.5">
                          <span className="font-semibold text-gray-400 uppercase tracking-wider text-[11px] block">
                            Triggered Forensic Explanations
                          </span>
                          {(res.prediction.risk_factors || []).map((f, i) => (
                            <div key={i} className="p-2 rounded-lg bg-gray-900/70 border border-gray-800 text-[11px] text-gray-300 flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                              <span>{f}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
