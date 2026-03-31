// Verifies: FR-010 -- Policies list with search, sort, pagination
import { useState, useMemo } from 'react';
import { Plus, Trash2, Edit2, Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePolicies, useDoors } from '../../store/useStore';
import { useToast } from '../layout/Toast';
import type { Policy } from '../../types';
import PolicyForm from './PolicyForm';

type SortKey = 'name' | 'operator';
type SortDir = 'asc' | 'desc';

export default function PolicyList() {
  const { items: policies, remove } = usePolicies();
  const { items: doors } = useDoors();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editPolicy, setEditPolicy] = useState<Policy | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const PAGE_SIZE = 25;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return policies.filter(p =>
      p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }, [policies, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey]);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageItems = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return null;
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;
  };

  const getDoorNames = (doorIds: string[]) => {
    return doorIds.map(id => doors.find(d => d.id === id)?.name ?? 'Unknown').join(', ');
  };

  const handleDelete = (id: string) => {
    remove(id);
    setDeleteConfirm(null);
    showToast('Policy deleted successfully', 'success');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-100">Policies</h1>
        <button
          onClick={() => { setEditPolicy(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Policy
        </button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search policies..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0); }}
          className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
        <div className="flex items-center px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider border-b border-slate-700">
          <button onClick={() => toggleSort('name')} className="flex-[2] flex items-center gap-1 hover:text-slate-200 text-left">
            Name <SortIcon col="name" />
          </button>
          <button onClick={() => toggleSort('operator')} className="flex-1 flex items-center gap-1 hover:text-slate-200 text-left">
            Operator <SortIcon col="operator" />
          </button>
          <div className="flex-1 text-left">Rules</div>
          <div className="flex-[2] text-left">Doors</div>
          <div className="w-20 text-right">Actions</div>
        </div>
        {pageItems.map(policy => (
          <div key={policy.id} className="flex items-center px-4 py-3 border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
            <div className="flex-[2]">
              <div className="text-sm text-slate-200">{policy.name}</div>
              <div className="text-xs text-slate-500 truncate">{policy.description}</div>
            </div>
            <div className="flex-1">
              <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                policy.operator === 'AND' ? 'bg-purple-600/30 text-purple-300' : 'bg-cyan-600/30 text-cyan-300'
              }`}>
                {policy.operator}
              </span>
            </div>
            <div className="flex-1 text-sm text-slate-400">{policy.rules.length} rule{policy.rules.length !== 1 ? 's' : ''}</div>
            <div className="flex-[2] text-sm text-slate-400 truncate">{getDoorNames(policy.doorIds)}</div>
            <div className="w-20 flex justify-end gap-1">
              <button onClick={() => { setEditPolicy(policy); setShowForm(true); }} className="p-1.5 text-slate-400 hover:text-blue-400" title="Edit">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setDeleteConfirm(policy.id)} className="p-1.5 text-slate-400 hover:text-red-400" title="Delete">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        {pageItems.length === 0 && (
          <div className="p-8 text-center text-slate-500 text-sm">No policies found</div>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 text-sm text-slate-400">
        <span>{sorted.length} polic{sorted.length !== 1 ? 'ies' : 'y'} total</span>
        <div className="flex items-center gap-2">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"><ChevronLeft className="w-4 h-4" /></button>
          <span>Page {page + 1} of {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold text-slate-100 mb-2">Delete Policy</h3>
            <p className="text-sm text-slate-400 mb-6">Are you sure? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 rounded-lg">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg">Delete</button>
            </div>
          </div>
        </div>
      )}

      {showForm && <PolicyForm policy={editPolicy} onClose={() => { setShowForm(false); setEditPolicy(null); }} />}
    </div>
  );
}
