import React from 'react';

export default function RiskBadge({ level, score }) {
  const normLevel = (level || 'LOW').toUpperCase();

  const configs = {
    CRITICAL: {
      bg: 'bg-red-500/15 border-red-500/30 text-red-400',
      dot: 'bg-red-500 animate-pulse',
      label: 'CRITICAL'
    },
    HIGH: {
      bg: 'bg-orange-500/15 border-orange-500/30 text-orange-400',
      dot: 'bg-orange-500',
      label: 'HIGH'
    },
    MEDIUM: {
      bg: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
      dot: 'bg-amber-500',
      label: 'MEDIUM'
    },
    LOW: {
      bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
      dot: 'bg-emerald-500',
      label: 'LOW'
    }
  };

  const conf = configs[normLevel] || configs.LOW;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${conf.bg}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
      {conf.label}
      {score !== undefined && score !== null && (
        <span className="opacity-80 font-mono text-[11px]">({score})</span>
      )}
    </span>
  );
}
