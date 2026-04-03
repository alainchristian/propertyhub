import React from 'react';

const VARIANTS = {
  primary:   'bg-gradient-to-b from-teal-500 to-teal-600 hover:from-teal-400 hover:to-teal-500 text-white shadow-sm hover:shadow-md focus:ring-teal-500',
  secondary: 'bg-white hover:bg-gray-50 text-slate-700 border border-slate-300 hover:shadow-sm focus:ring-slate-400',
  danger:    'bg-red-600 hover:bg-red-700 text-white shadow-sm focus:ring-red-500',
  ghost:     'text-slate-600 hover:bg-slate-100 focus:ring-slate-400',
  outline:   'border border-teal-600 text-teal-600 hover:bg-teal-50 focus:ring-teal-500',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
};

export function Button({
  children, onClick, variant = 'primary', size = 'md',
  disabled, className = '', type = 'button', icon,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        inline-flex items-center gap-2 font-medium rounded-lg transition-all duration-150
        focus:outline-none focus:ring-2 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        ${VARIANTS[variant]} ${SIZES[size]} ${className}
      `}
    >
      {icon}
      {children}
    </button>
  );
}
