import React from 'react';
import { ArrowLeft } from 'lucide-react';

export function PageHeader({ title, subtitle, actions, onBack }) {
  return (
    <div className="flex items-start justify-between pb-5 mb-6 border-b border-slate-100">
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 border border-slate-200 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
        )}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          {subtitle && (
            <p className="text-xs uppercase tracking-wide text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
