import React, { memo } from 'react';

const COLOR_MAP = {
  blue: {
    icon: 'text-blue-400 bg-blue-500/10 border-blue-500/25',
    glow: 'from-blue-500/15 via-transparent to-transparent',
    bar: 'bg-blue-500/60'
  },
  red: {
    icon: 'text-rose-400 bg-rose-500/10 border-rose-500/25',
    glow: 'from-rose-500/15 via-transparent to-transparent',
    bar: 'bg-rose-500/60'
  },
  amber: {
    icon: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
    glow: 'from-amber-500/15 via-transparent to-transparent',
    bar: 'bg-amber-500/60'
  },
  emerald: {
    icon: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    glow: 'from-emerald-500/15 via-transparent to-transparent',
    bar: 'bg-emerald-500/60'
  },
  purple: {
    icon: 'text-purple-400 bg-purple-500/10 border-purple-500/25',
    glow: 'from-purple-500/15 via-transparent to-transparent',
    bar: 'bg-purple-500/60'
  }
};

const StatCard = memo(function StatCard({ title, value, subtitle, icon: Icon, color = 'blue', trend, badge }) {
  const palette = COLOR_MAP[color] || COLOR_MAP.blue;

  return (
    <div className="relative overflow-hidden glass-card rounded-2xl p-5 hover:border-slate-600/60 hover:-translate-y-0.5 transition-all duration-200 group">
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${palette.glow} opacity-70 group-hover:opacity-100 transition-opacity`} />
      <div className={`absolute top-0 left-6 right-6 h-px ${palette.bar} opacity-50`} />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</span>
          {Icon && (
            <div className={`p-2 rounded-xl border ${palette.icon} transition-transform duration-200 group-hover:scale-105`}>
              <Icon className="w-4 h-4" />
            </div>
          )}
        </div>

        <div className="flex items-baseline gap-2.5 flex-wrap">
          <span className="text-2xl sm:text-[26px] font-bold tracking-tight text-white tabular-nums">{value}</span>
          {badge && (
            <span className="text-[11px] px-2 py-0.5 rounded-full font-medium bg-slate-800/90 text-slate-200 border border-slate-700/80">
              {badge}
            </span>
          )}
        </div>

        {(subtitle || trend) && (
          <div className="flex items-center gap-1.5 mt-2.5 text-xs text-slate-400">
            {trend && (
              <span className={`font-semibold tabular-nums ${trend.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
                {trend}
              </span>
            )}
            <span className="truncate">{subtitle}</span>
          </div>
        )}
      </div>
    </div>
  );
});

export default StatCard;
