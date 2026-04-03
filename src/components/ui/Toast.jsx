import React from 'react';
import { useApp } from '../../store/AppContext';

const COLORS = {
  success: 'bg-green-600',
  error:   'bg-red-600',
  info:    'bg-slate-800',
  warning: 'bg-amber-500',
};

export function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  return (
    <div className={`fixed bottom-6 right-6 z-[100] px-5 py-3 rounded-xl text-white text-sm font-medium shadow-lg ${COLORS[toast.type] ?? COLORS.info}`}>
      {toast.message}
    </div>
  );
}
