import React, { useState } from 'react';
import { today } from '../../utils/helpers';

const PRESETS = [
  { key: '1m',  label: '1M' },
  { key: '3m',  label: '3M' },
  { key: '6m',  label: '6M' },
  { key: '12m', label: '12M' },
  { key: 'ytd', label: 'YTD' },
  { key: 'all', label: 'All' },
];

function presetToRange(key) {
  const todayStr = today();
  const d = new Date(todayStr);

  switch (key) {
    case '1m': {
      const from = new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
      return { from, to: todayStr };
    }
    case '3m': {
      const from = new Date(d.getTime() - 90 * 86400000).toISOString().slice(0, 10);
      return { from, to: todayStr };
    }
    case '6m': {
      const from = new Date(d.getTime() - 180 * 86400000).toISOString().slice(0, 10);
      return { from, to: todayStr };
    }
    case '12m': {
      const from = new Date(d.getTime() - 365 * 86400000).toISOString().slice(0, 10);
      return { from, to: todayStr };
    }
    case 'ytd': {
      const from = `${d.getFullYear()}-01-01`;
      return { from, to: todayStr };
    }
    default: // 'all'
      return { from: '2000-01-01', to: '2099-12-31' };
  }
}

export function DateRangeFilter({ value, onChange, className = '' }) {
  const [preset, setPreset] = useState('all');

  const handlePreset = (key) => {
    setPreset(key);
    onChange(presetToRange(key));
  };

  return (
    <div className={`flex items-center gap-1.5 flex-wrap ${className}`}>
      {PRESETS.map(({ key, label }) => (
        <button
          key={key}
          onClick={() => handlePreset(key)}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
            preset === key
              ? 'bg-teal-600 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:border-teal-400'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
