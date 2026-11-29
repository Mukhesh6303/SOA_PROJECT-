import React from 'react';

export const MetricCard = ({ title, value, icon: Icon, change, trend = 'neutral', subtitle, color = 'blue' }) => {
  const colorMap = {
    blue: 'bg-blue-600/10 text-blue-400 border-blue-500/20 group-hover:border-blue-500/40',
    emerald: 'bg-emerald-600/10 text-emerald-400 border-emerald-500/20 group-hover:border-emerald-500/40',
    amber: 'bg-amber-600/10 text-amber-400 border-amber-500/20 group-hover:border-amber-500/40',
    purple: 'bg-purple-600/10 text-purple-400 border-purple-500/20 group-hover:border-purple-500/40',
  };

  const selectedColor = colorMap[color] || colorMap.blue;

  return (
    <div className="group relative bg-slate-900/70 border border-slate-800/80 hover:border-slate-700/90 rounded-xl p-5 shadow-lg backdrop-blur-sm transition-all duration-200">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</span>
        {Icon && (
          <div className={`p-2.5 rounded-lg border ${selectedColor} transition-colors`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
        {change && (
          <span
            className={`text-xs font-semibold ${
              trend === 'up'
                ? 'text-emerald-400'
                : trend === 'down'
                ? 'text-rose-400'
                : 'text-slate-400'
            }`}
          >
            {change}
          </span>
        )}
      </div>

      {subtitle && <p className="mt-1 text-xs text-slate-500 truncate">{subtitle}</p>}
    </div>
  );
};

export default MetricCard;
