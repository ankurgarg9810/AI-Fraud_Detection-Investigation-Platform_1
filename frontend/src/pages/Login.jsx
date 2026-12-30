import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  FlaskConical,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  KeyRound,
  AlertCircle,
  Play,
  Copy,
  Check,
  Cpu
} from 'lucide-react';
import { api } from '../services/api';

export default function Login({ onAuthenticated }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoadingId, setDemoLoadingId] = useState(null);
  const [error, setError] = useState('');
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    api.getDemoAccounts()
      .then((res) => setDemoAccounts(res.accounts || []))
      .catch(() => {});
  }, []);

  const handleManualLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSubmitting(true);
      const res = await api.login(identifier, password);
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInstantDemoLogin = async (account) => {
    setError('');
    try {
      setDemoLoadingId(account.id);
      const res = await api.demoLogin(account.id);
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err.message || 'Failed to sign in with test account');
    } finally {
      setDemoLoadingId(null);
    }
  };

  const handleFillCredentials = (account) => {
    setIdentifier(account.email);
    setPassword(account.demo_password || '');
    setError('');
  };

  const handleCopyCreds = (account) => {
    const text = `Email: ${account.email} | Password: ${account.demo_password}`;
    navigator.clipboard?.writeText(text);
    setCopiedId(account.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const previewCases = [
    { id: 'TC-01', label: 'Midnight Crypto Drain', tier: 'CRITICAL', color: 'text-red-400 bg-red-500/10 border-red-500/30' },
    { id: 'TC-02', label: 'Botnet Credential Stuffing', tier: 'HIGH', color: 'text-orange-400 bg-orange-500/10 border-orange-500/30' },
    { id: 'TC-03', label: 'Impossible Travel Hijack', tier: 'CRITICAL', color: 'text-red-400 bg-red-500/10 border-red-500/30' },
    { id: 'TC-04', label: 'Legitimate Coffee UPI', tier: 'LOW', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' }
  ];

  return (
    <div className="min-h-screen bg-[#050811] bg-cyber-grid text-slate-100 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      {/* Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-[30rem] h-[30rem] bg-indigo-600/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-fade-up">
        {/* Left: Brand & Standard Sign-In Form */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-7 sm:p-8 flex flex-col justify-between">
          <div>
            {/* Brand */}
            <div className="flex items-center gap-3 mb-7">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="font-bold text-lg tracking-tight text-white flex items-center gap-2">
                  FraudShield
                  <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono">
                    AI v2.0
                  </span>
                </div>
                <p className="text-xs text-gray-400">Enterprise Fraud Forensics &amp; XAI</p>
              </div>
            </div>

            <h1 className="text-2xl font-bold text-white tracking-tight">
              Analyst &amp; Test Case Portal
            </h1>
            <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
              Sign in with your investigator credentials, or pick a Test Case / Demo persona on the right to showcase live ML scenarios immediately.
            </p>

            {/* Form */}
            <form onSubmit={handleManualLogin} className="mt-6 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Email or Username
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. testcase@fraudshield.ai or marcus"
                    required
                    className="w-full bg-gray-950/80 border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full bg-gray-950/80 border border-gray-800 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-200 cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-indigo-600/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{submitting ? 'Authenticating...' : 'Sign In to Platform'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* System Telemetry Footer */}
          <div className="mt-8 pt-5 border-t border-gray-800/80 flex items-center justify-between text-[11px] text-gray-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              ML Engine &amp; SQLite Online
            </span>
            <span className="font-mono text-gray-300 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-indigo-400" />
              RandomForest_v1
            </span>
          </div>
        </div>

        {/* Right: Show Test Cases & Demo Account Switcher */}
        <div className="lg:col-span-7 bg-gray-900/40 backdrop-blur-xl border border-gray-800 rounded-3xl p-7 sm:p-8 flex flex-col justify-between shadow-2xl space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  <FlaskConical className="w-4 h-4" />
                  Test Case Showcase &amp; Demo Accounts
                </div>
                <h2 className="text-lg font-bold text-white mt-0.5">
                  One-Click Role &amp; Test Case Login
                </h2>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 font-medium">
                {demoAccounts.length || 4} Ready Accounts
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {demoAccounts.map((acc) => {
                const isTestRunner = acc.role === 'TEST_CASE_RUNNER';
                const isBusy = demoLoadingId === acc.id;

                return (
                  <div
                    key={acc.id}
                    className={`p-4 rounded-2xl border transition flex flex-col justify-between ${
                      isTestRunner
                        ? 'bg-gradient-to-br from-emerald-950/40 via-gray-900/90 to-blue-950/30 border-emerald-500/40 shadow-lg shadow-emerald-950/30'
                        : 'bg-gray-950/70 border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs text-white ${
                              isTestRunner
                                ? 'bg-gradient-to-tr from-emerald-500 to-teal-600'
                                : 'bg-gradient-to-tr from-blue-600 to-indigo-600'
                            }`}
                          >
                            {acc.avatar_initials}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white flex items-center gap-1.5">
                              {acc.name}
                            </div>
                            <div className="text-[11px] text-gray-400">{acc.title}</div>
                          </div>
                        </div>

                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-md font-semibold border ${
                            isTestRunner
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : 'bg-gray-800 text-gray-300 border-gray-700'
                          }`}
                        >
                          {acc.test_case_badge}
                        </span>
                      </div>

                      <p className="text-[11px] text-gray-400 mt-2.5 leading-relaxed">
                        {acc.description}
                      </p>

                      {/* Visible Credentials Box */}
                      <div className="mt-3 p-2.5 rounded-xl bg-gray-900/90 border border-gray-800 text-[11px] font-mono space-y-1">
                        <div className="flex items-center justify-between text-gray-300">
                          <span className="truncate">{acc.email}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyCreds(acc)}
                            className="text-gray-400 hover:text-white ml-2 cursor-pointer"
                            title="Copy credentials"
                          >
                            {copiedId === acc.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        <div className="text-gray-400 flex items-center gap-1">
                          <KeyRound className="w-3 h-3 text-gray-500" />
                          <span>Pass: <strong className="text-gray-200">{acc.demo_password}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleFillCredentials(acc)}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 hover:text-white transition cursor-pointer"
                      >
                        Fill Form
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleInstantDemoLogin(acc)}
                        className={`flex-1 py-1.5 px-3 rounded-lg text-[11px] font-semibold text-white transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                          isTestRunner
                            ? 'bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/25'
                            : 'bg-blue-600 hover:bg-blue-500'
                        }`}
                      >
                        <Play className="w-3 h-3" />
                        <span>
                          {isBusy
                            ? 'Launching...'
                            : isTestRunner
                              ? 'Show Test Cases'
                              : 'Instant Login'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Test Case Preview Strip */}
          <div className="p-4 rounded-2xl bg-gray-950/70 border border-gray-800/90 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Included Automated Fraud Test Cases (Live ML Validation)
              </span>
              <span className="text-[11px] text-gray-400">6 scenarios ready</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {previewCases.map((tc) => (
                <div
                  key={tc.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-gray-900/70 border border-gray-800 text-[11px]"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-mono font-bold text-blue-400">{tc.id}</span>
                    <span className="text-gray-300 truncate">{tc.label}</span>
                  </div>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${tc.color}`}>
                    {tc.tier}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
