import React from 'react';
import { capitalize, BADGE_COLORS } from '../../utils/helpers';

export function Badge({ status, label, className = '' }) {
  const color = BADGE_COLORS[status] ?? 'bg-gray-100 text-gray-700';
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${color} ${className}`}>
      <span className="opacity-60">●</span>
      {label ?? capitalize(status)}
    </span>
  );
}
