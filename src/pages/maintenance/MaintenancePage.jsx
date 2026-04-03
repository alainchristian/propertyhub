import React, { useState, useMemo } from 'react';
import { Plus, Wrench, LayoutGrid, List } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { fmtDate, capitalize } from '../../utils/helpers';
import { PageHeader } from '../../components/ui/PageHeader';
import { SearchInput } from '../../components/ui/SearchInput';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select } from '../../components/ui/Forms';
import { DateRangeFilter } from '../../components/ui/DateRangeFilter';
import { MAINT_STATUSES, MAINT_PRIORITIES, MAINT_CATEGORIES } from '../../constants';

const KANBAN_COLS = [
  { key: 'open',        label: 'Open' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'completed',   label: 'Completed' },
  { key: 'cancelled',   label: 'Cancelled' },
];

const ALL_RANGE = { from: '2000-01-01', to: '2099-12-31' };

export default function MaintenancePage() {
  const { state, openModal, dispatch, showToast } = useApp();
  const { maintenance, units, properties } = state;
  const [search, setSearch]       = useState('');
  const [priority, setPriority]   = useState('');
  const [category, setCategory]   = useState('');
  const [view, setView]           = useState('list'); // 'list' | 'kanban'
  const [dateRange, setDateRange] = useState(ALL_RANGE);

  const enriched = useMemo(() => maintenance.map(m => {
    const unit = units.find(u => u.id === m.unitId);
    const prop = unit ? properties.find(p => p.id === unit.propertyId) : null;
    return { ...m, unit, prop };
  }), [maintenance, units, properties]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const { from, to } = dateRange;
    return enriched
      .filter(m => !priority || m.priority === priority)
      .filter(m => !category || m.category === category)
      .filter(m => {
        if (!m.reportedDate) return true;
        return m.reportedDate >= from && m.reportedDate <= to;
      })
      .filter(m => !q
        || m.title.toLowerCase().includes(q)
        || (m.prop?.name ?? '').toLowerCase().includes(q)
        || (m.unit?.unitNumber ?? '').toLowerCase().includes(q)
      )
      .sort((a, b) => b.reportedDate.localeCompare(a.reportedDate));
  }, [enriched, search, priority, category, dateRange]);

  const handleStatusChange = (m, newStatus) => {
    dispatch({ type: 'UPDATE_MAINTENANCE', payload: { ...m, status: newStatus } });
    showToast('Status updated', 'success');
  };

  return (
    <div>
      <PageHeader
        title="Maintenance"
        subtitle={`${maintenance.length} requests`}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-lg ${view === 'list' ? 'bg-teal-100 text-teal-700' : 'text-slate-400 hover:text-slate-600'}`}
            ><List size={16} /></button>
            <button
              onClick={() => setView('kanban')}
              className={`p-2 rounded-lg ${view === 'kanban' ? 'bg-teal-100 text-teal-700' : 'text-slate-400 hover:text-slate-600'}`}
            ><LayoutGrid size={16} /></button>
            <Button icon={<Plus size={16} />} onClick={() => openModal('maintenance')}>New Request</Button>
          </div>
        }
      />

      {/* Date range filter */}
      <div className="mb-4">
        <DateRangeFilter value={dateRange} onChange={setDateRange} />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder="Search requests…" />
        </div>
        <Select value={priority} onChange={e => setPriority(e.target.value)} className="sm:w-36">
          <option value="">All Priorities</option>
          {MAINT_PRIORITIES.map(p => <option key={p} value={p}>{capitalize(p)}</option>)}
        </Select>
        <Select value={category} onChange={e => setCategory(e.target.value)} className="sm:w-36">
          <option value="">All Categories</option>
          {MAINT_CATEGORIES.map(c => <option key={c} value={c}>{capitalize(c)}</option>)}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Wrench} title="No Maintenance Requests" subtitle="Log issues to track repairs and upkeep"
          action="New Request" onAction={() => openModal('maintenance')} />
      ) : view === 'kanban' ? (
        <KanbanView items={filtered} onStatusChange={handleStatusChange} onEdit={m => openModal('maintenance', m)} />
      ) : (
        <ListView items={filtered} onEdit={m => openModal('maintenance', m)} onStatusChange={handleStatusChange} />
      )}
    </div>
  );
}

function ListView({ items, onEdit, onStatusChange }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>{['Title', 'Property / Unit', 'Category', 'Reported', 'Priority', 'Status', ''].map(h => (
            <th key={h} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wide">{h}</th>
          ))}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map(m => (
            <tr key={m.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-medium text-slate-900">{m.title}</td>
              <td className="px-4 py-3 text-slate-600">
                <div>{m.prop?.name ?? '—'}</div>
                <div className="text-xs text-slate-400">Unit {m.unit?.unitNumber ?? '—'}</div>
              </td>
              <td className="px-4 py-3 text-slate-500">{capitalize(m.category)}</td>
              <td className="px-4 py-3 text-slate-500">{fmtDate(m.reportedDate)}</td>
              <td className="px-4 py-3"><Badge status={m.priority} /></td>
              <td className="px-4 py-3"><Badge status={m.status} /></td>
              <td className="px-4 py-3">
                <button onClick={() => onEdit(m)} className="text-teal-600 hover:underline text-xs">Edit</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function KanbanView({ items, onStatusChange, onEdit }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {KANBAN_COLS.map(col => {
        const colItems = items.filter(m => m.status === col.key);
        return (
          <div key={col.key} className="bg-slate-50 rounded-xl p-3">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-slate-700 text-sm">{col.label}</span>
              <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">{colItems.length}</span>
            </div>
            <div className="space-y-2">
              {colItems.map(m => (
                <div key={m.id} className="bg-white rounded-lg border border-slate-200 p-3 shadow-sm">
                  <div className="font-medium text-slate-900 text-sm mb-1">{m.title}</div>
                  <div className="text-xs text-slate-500 mb-2">{m.prop?.name} · Unit {m.unit?.unitNumber}</div>
                  <div className="flex items-center justify-between">
                    <Badge status={m.priority} />
                    <button onClick={() => onEdit(m)} className="text-xs text-teal-600 hover:underline">Edit</button>
                  </div>
                  {col.key !== 'completed' && col.key !== 'cancelled' && (
                    <div className="mt-2 flex gap-1">
                      {col.key === 'open' && (
                        <button onClick={() => onStatusChange(m, 'in-progress')}
                          className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded hover:bg-blue-100">→ In Progress</button>
                      )}
                      {col.key === 'in-progress' && (
                        <button onClick={() => onStatusChange(m, 'completed')}
                          className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded hover:bg-green-100">→ Complete</button>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {colItems.length === 0 && (
                <div className="text-xs text-slate-400 text-center py-4 italic">None</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
