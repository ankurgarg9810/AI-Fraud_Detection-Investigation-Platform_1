import React, { useState, useEffect } from 'react';
import { BrainCircuit, CheckCircle2, ShieldCheck, Cpu, Database, BarChart3, Layers, Sliders } from 'lucide-react';
import { api } from '../services/api';

export default function ModelInsights() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const res = await api.getModelMetrics();
      setMetrics(res);
    } catch (err) {
      console.error('Failed to load metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-16 text-center text-xs text-gray-400">Loading AI model telemetry and parameters...</div>;
  }

  if (!metrics) {
    return <div className="p-16 text-center text-xs text-red-400">Failed to load model metadata.</div>;
  }

  const { metrics: m, confusion_matrix: cm, top_features, trained_samples, test_samples, algorithm } = metrics;

  return (
    <div className="space-y-6">
      {/* Hero Overview */}
      <div className="bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-blue-950/20 border border-purple-500/20 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-purple-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <BrainCircuit className="w-4 h-4" />
              Machine Learning Intelligence Engine
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Fraud Detection Classifier Performance
            </h2>
            <p className="text-xs text-gray-400 mt-1 max-w-xl">
              Supervised ensemble trained on financial transaction vectors with class-weighted regularization and stratified holdout cross-validation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs font-mono text-gray-300">
              Samples: {trained_samples + test_samples}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs font-semibold text-emerald-400">
              Online & Optimized
            </span>
          </div>
        </div>
      </div>

      {/* Metric Scorecards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 text-center">
          <span className="text-xs text-gray-400 font-medium">Accuracy</span>
          <div className="text-2xl font-bold text-white font-mono mt-1">
            {(m.accuracy * 100).toFixed(2)}%
          </div>
          <span className="text-[10px] text-emerald-400 font-medium">Overall correctness</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 text-center">
          <span className="text-xs text-gray-400 font-medium">Precision</span>
          <div className="text-2xl font-bold text-white font-mono mt-1">
            {(m.precision * 100).toFixed(2)}%
          </div>
          <span className="text-[10px] text-blue-400 font-medium">Low false positive rate</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 text-center">
          <span className="text-xs text-gray-400 font-medium">Recall</span>
          <div className="text-2xl font-bold text-white font-mono mt-1">
            {(m.recall * 100).toFixed(2)}%
          </div>
          <span className="text-[10px] text-purple-400 font-medium">High fraud catch rate</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 text-center">
          <span className="text-xs text-gray-400 font-medium">F1-Score</span>
          <div className="text-2xl font-bold text-white font-mono mt-1">
            {(m.f1_score * 100).toFixed(2)}%
          </div>
          <span className="text-[10px] text-indigo-400 font-medium">Harmonic mean balance</span>
        </div>

        <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 text-center col-span-2 sm:col-span-1">
          <span className="text-xs text-gray-400 font-medium">ROC-AUC</span>
          <div className="text-2xl font-bold text-white font-mono mt-1">
            {(m.roc_auc * 100).toFixed(2)}%
          </div>
          <span className="text-[10px] text-rose-400 font-medium">Separation capability</span>
        </div>
      </div>

      {/* Main Row: Confusion Matrix & Feature Importance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Confusion Matrix (5 cols) */}
        <div className="lg:col-span-5 bg-gray-950 border border-gray-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2 mb-1">
              <Layers className="w-4 h-4 text-indigo-400" />
              Confusion Matrix Evaluation
            </h3>
            <p className="text-xs text-gray-400 mb-6">Holdout validation on {test_samples} unseen test transactions</p>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30">
                <span className="text-xs text-emerald-400 font-semibold block">True Negatives</span>
                <div className="text-2xl font-bold text-white font-mono mt-1">
                  {cm.true_negatives.toLocaleString()}
                </div>
                <span className="text-[10px] text-gray-400">Normal cleared</span>
              </div>

              <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30">
                <span className="text-xs text-amber-400 font-semibold block">False Positives</span>
                <div className="text-2xl font-bold text-white font-mono mt-1">
                  {cm.false_positives.toLocaleString()}
                </div>
                <span className="text-[10px] text-gray-400">False alarms</span>
              </div>

              <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30">
                <span className="text-xs text-rose-400 font-semibold block">False Negatives</span>
                <div className="text-2xl font-bold text-white font-mono mt-1">
                  {cm.false_negatives.toLocaleString()}
                </div>
                <span className="text-[10px] text-gray-400">Missed fraud</span>
              </div>

              <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-500/30">
                <span className="text-xs text-blue-400 font-semibold block">True Positives</span>
                <div className="text-2xl font-bold text-white font-mono mt-1">
                  {cm.true_positives.toLocaleString()}
                </div>
                <span className="text-[10px] text-gray-400">Fraud intercepted</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3.5 rounded-xl bg-gray-900/60 border border-gray-800 text-xs text-gray-400 space-y-1">
            <div className="flex justify-between">
              <span>Classifier:</span>
              <span className="text-white font-mono">{algorithm}</span>
            </div>
            <div className="flex justify-between">
              <span>Class Weighting:</span>
              <span className="text-emerald-400 font-mono">Balanced</span>
            </div>
          </div>
        </div>

        {/* Feature Importances (7 cols) */}
        <div className="lg:col-span-7 bg-gray-950 border border-gray-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-purple-400" />
            Top Feature Importance Ranking
          </h3>
          <p className="text-xs text-gray-400 mb-5">
            Gini impurity reduction across all decision tree ensemble nodes
          </p>

          <div className="space-y-3">
            {top_features.map((f, idx) => {
              const maxImp = Math.max(...top_features.map(x => x.importance));
              const pct = Math.round((f.importance / maxImp) * 100);

              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-gray-300 truncate max-w-[280px]">
                      {idx + 1}. {f.feature}
                    </span>
                    <span className="font-mono text-white font-bold">
                      {(f.importance * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
