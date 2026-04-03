import React from 'react';

const ICON_COLORS = {
  blue:    'bg-gradient-to-br from-blue-50 to-blue-100/60 text-blue-600',
  green:   'bg-gradient-to-br from-green-50 to-green-100/60 text-green-600',
  emerald: 'bg-gradient-to-br from-emerald-50 to-emerald-100/60 text-emerald-600',
  amber:   'bg-gradient-to-br from-amber-50 to-amber-100/60 text-amber-600',
  red:     'bg-gradient-to-br from-red-50 to-red-100/60 text-red-600',
  indigo:  'bg-gradient-to-br from-indigo-50 to-indigo-100/60 text-indigo-600',
  teal:    'bg-gradient-to-br from-teal-50 to-teal-100/60 text-teal-600',
};

const TOP_BORDERS = {
  blue:    'border-t-blue-500',
  green:   'border-t-green-500',
  emerald: 'border-t-emerald-500',
  amber:   'border-t-amber-500',
  red:     'border-t-red-500',
  indigo:  'border-t-indigo-500',
  teal:    'border-t-teal-500',
};

export function KpiCard({ icon: Icon, label, value, sub, color = 'blue', onClick, trend }) {
  const topBorder = TOP_BORDERS[color] ?? TOP_BORDERS.blue;
  const iconColor = ICON_COLORS[color] ?? ICON_COLORS.blue;

  return (
    <div
      onClick={onClick}
      className={`
        bg-gradient-to-br from-white to-slate-50 rounded-xl border border-slate-200
        border-t-4 ${topBorder} p-5 shadow-sm
        transition-all duration-200
        ${onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-px' : ''}
      `}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${iconColor}`}>
          {Icon && <Icon size={22} />}
        </div>
        {trend && trend.pct !== 0 && (
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            trend.pct > 0
              ? 'text-emerald-600 bg-emerald-50'
              : 'text-red-600 bg-red-50'
          }`}>
            {trend.pct > 0 ? `↑ +${trend.pct}%` : `↓ ${trend.pct}%`}
          </span>
        )}
      </div>
      <div className="text-3xl font-bold text-slate-900 mb-0.5">{value}</div>
      <div className="text-xs uppercase tracking-wide text-slate-400 font-medium">{label}</div>
      {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
    </div>
  );
}
