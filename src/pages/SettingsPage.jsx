import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Forms';

const DATE_FORMATS = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];
const AREA_UNITS   = ['sqm', 'sqft'];
const CURRENCIES   = [
  { code: 'RWF', symbol: 'FRw' },
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'KES', symbol: 'KSh' },
  { code: 'UGX', symbol: 'USh' },
  { code: 'TZS', symbol: 'TSh' },
  { code: 'ZAR', symbol: 'R' },
  { code: 'NGN', symbol: '₦' },
];

export default function SettingsPage() {
  const { state, dispatch, showToast } = useApp();
  const { settings } = state;

  const [form, setForm] = useState({ ...settings });
  const [saved, setSaved] = useState(false);

  const f = k => ({
    value:    form[k],
    onChange: e => setForm(p => ({ ...p, [k]: e.target.value })),
  });

  const handleCurrencyChange = e => {
    const cur = CURRENCIES.find(c => c.code === e.target.value);
    if (cur) setForm(p => ({ ...p, currency: cur.code, currencySymbol: cur.symbol }));
  };

  const handleSave = () => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: form });
    showToast('Settings saved', 'success');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Application configuration" />

      <div className="max-w-2xl space-y-6">
        {/* General */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">General</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="App Name" {...f('appName')} className="sm:col-span-2" />
          </div>
        </div>

        {/* Regional */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-semibold text-slate-800 mb-4">Regional</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
              <select
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={form.currency}
                onChange={handleCurrencyChange}
              >
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code}>{c.code} — {c.symbol}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Currency Symbol</label>
              <Input {...f('currencySymbol')} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date Format</label>
              <select
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={form.dateFormat}
                onChange={e => setForm(p => ({ ...p, dateFormat: e.target.value }))}
              >
                {DATE_FORMATS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Area Unit</label>
              <select
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                value={form.areaUnit}
                onChange={e => setForm(p => ({ ...p, areaUnit: e.target.value }))}
              >
                {AREA_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave}>
            {saved ? 'Saved!' : 'Save Settings'}
          </Button>
        </div>
      </div>
    </div>
  );
}
