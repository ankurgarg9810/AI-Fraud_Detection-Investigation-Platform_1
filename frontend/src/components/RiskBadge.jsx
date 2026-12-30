import React, { memo } from 'react';

const CONFIGS = {
  CRITICAL: {
    bg: 'bg-red-500/12 border-red-500/35 text-red-300 ring-1 ring-red-500/15',
    dot: 'bg-red-400 animate-pulse shadow-[0_0_6px_rgba(248,113,113,0.9)]',
    label: 'CRITICAL'
  },
  HIGH: {
    bg: 'bg-orange-500/12 border-orange-500/35 text-orange-300 ring-1 ring-orange-500/15',
    dot: 'bg-orange-400',
    label: 'HIGH'
  },
  MEDIUM: {
    bg: 'bg-amber-500/12 border-amber-500/35 text-amber-300 ring-1 ring-amber-500/15',
    dot: 'bg-amber-400',
    label: 'MEDIUM'
  },
  LOW: {
    bg: 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300 ring-1 ring-emerald-500/15',
    dot: 'bg-emerald-400',
    label: 'LOW'
  }
};

const RiskBadge = memo(function RiskBadge({ level, score }) {
  const normLevel = (level || 'LOW').toUpperCase();
  const conf = CONFIGS[normLevel] || CONFIGS.LOW;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${conf.bg}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
      <span>{conf.label}</span>
      {score !== undefined && score !== null && (
        <span className="opacity-85 font-mono text-[10px] tabular-nums">({score})</span>
      )}
    </span>
  );
});

export default RiskBadge;
