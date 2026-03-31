// Verifies: FR-008 -- Doors list with search, sort, pagination
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Edit2, Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDoors, useControllers } from '../../store/useStore';
import { useToast } from '../layout/Toast';
import type { Door } from '../../types';
import DoorForm from './DoorForm';

type SortKey = 'name' | 'location' | 'controllerId' | 'description';
type SortDir = 'asc' | 'desc';

export default function DoorList() {
  const { items: doors, remove } = useDoors();
  const { getById: getController } = useControllers();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editDoor, setEditDoor] = useState<Door | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const PAGE_SIZE = 25;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return doors.filter(d =>
      d.name.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q)
    );
  }, [doors, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let aVal: string, bVal: string;
      if (sortKey === 'controllerId') {
        aVal = getController(a.controllerId)?.name ?? '';
        bVal = getController(b.controllerId)?.name ?? '';
      } else {
        aVal = a[sortKey] ?? '';
        bVal = b[sortKey] ?? '';
      }
      const cmp = aVal.localeCompare(bVal);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir, getController]);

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

  const handleDelete = (id: string) => {
    remove(id);
    setDeleteConfirm(null);
    showToast('Door deleted successfully', 'success');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-100">Doors</h1>
        <button
          onClick={() => { setEditDoor(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Door
        </button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search doors..."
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
          <button onClick={() => toggleSort('location')} className="flex-[2] flex items-center gap-1 hover:text-slate-200 text-left">
            Location <SortIcon col="location" />
          </button>
          <button onClick={() => toggleSort('controllerId')} className="flex-1 flex items-center gap-1 hover:text-slate-200 text-left">
            Controller <SortIcon col="controllerId" />
          </button>
          <div className="w-20 text-right">Actions</div>
        </div>
        {pageItems.map(door => (
          <div key={door.id} className="flex items-center px-4 py-3 border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
            <button
              onClick={() => navigate(`/doors/${door.id}`)}
              className="flex-[2] text-sm text-blue-400 hover:text-blue-300 text-left truncate"
            >
              {door.name}
            </button>
            <div className="flex-[2] text-sm text-slate-300 truncate">{door.location}</div>
            <div className="flex-1 text-sm text-slate-300 truncate">
              {getController(door.controllerId)?.name ?? 'N/A'}
            </div>
            <div className="w-20 flex justify-end gap-1">
              <button onClick={() => { setEditDoor(door); setShowForm(true); }} className="p-1.5 text-slate-400 hover:text-blue-400" title="Edit">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setDeleteConfirm(door.id)} className="p-1.5 text-slate-400 hover:text-red-400" title="Delete">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        {pageItems.length === 0 && (
          <div className="p-8 text-center text-slate-500 text-sm">No doors found</div>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 text-sm text-slate-400">
        <span>{sorted.length} door{sorted.length !== 1 ? 's' : ''} total</span>
        <div className="flex items-center gap-2">
          <button disabled={page === 0} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span>Page {page + 1} of {totalPages}</span>
          <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold text-slate-100 mb-2">Delete Door</h3>
            <p className="text-sm text-slate-400 mb-6">Are you sure? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 rounded-lg">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg">Delete</button>
            </div>
          </div>
        </div>
      )}

      {showForm && <DoorForm door={editDoor} onClose={() => { setShowForm(false); setEditDoor(null); }} />}
    </div>
  );
}
