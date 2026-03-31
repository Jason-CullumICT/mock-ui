// Verifies: FR-007 -- Users list with search, sort, pagination, virtualisation
import { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Plus, Trash2, Edit2, Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useUsers } from '../../store/useStore';
import { useToast } from '../layout/Toast';
import type { User } from '../../types';
import UserForm from './UserForm';

type SortKey = 'name' | 'email' | 'department' | 'role' | 'clearanceLevel';
type SortDir = 'asc' | 'desc';

export default function UserList() {
  const { items: users, remove } = useUsers();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const parentRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const PAGE_SIZE = 25;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter(u =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q)
    );
  }, [users, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const aVal = a[sortKey] ?? '';
      const bVal = b[sortKey] ?? '';
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageItems = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const virtualizer = useVirtualizer({
    count: pageItems.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 5,
  });

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return null;
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;
  };

  const handleDelete = (id: string) => {
    remove(id);
    setDeleteConfirm(null);
    showToast('User deleted successfully', 'success');
  };

  const columns: { key: SortKey; label: string; width: string }[] = [
    { key: 'name', label: 'Name', width: 'flex-[2]' },
    { key: 'email', label: 'Email', width: 'flex-[2]' },
    { key: 'department', label: 'Department', width: 'flex-1' },
    { key: 'role', label: 'Role', width: 'flex-1' },
    { key: 'clearanceLevel', label: 'Clearance', width: 'flex-1' },
  ];

  const clearanceBadge = (level: string) => {
    const colors: Record<string, string> = {
      Unclassified: 'bg-slate-600 text-slate-200',
      Confidential: 'bg-yellow-600/30 text-yellow-300',
      Secret: 'bg-orange-600/30 text-orange-300',
      TopSecret: 'bg-red-600/30 text-red-300',
    };
    return (
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${colors[level] || 'bg-slate-600 text-slate-200'}`}>
        {level}
      </span>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-100">Users</h1>
        <button
          onClick={() => { setEditUser(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0); }}
          className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Table header */}
      <div className="bg-slate-800 rounded-t-lg border border-slate-700">
        <div className="flex items-center px-4 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">
          {columns.map(col => (
            <button
              key={col.key}
              onClick={() => toggleSort(col.key)}
              className={`${col.width} flex items-center gap-1 hover:text-slate-200 transition-colors text-left`}
            >
              {col.label}
              <SortIcon col={col.key} />
            </button>
          ))}
          <div className="w-20 text-right">Actions</div>
        </div>
      </div>

      {/* Virtualised rows */}
      <div
        ref={parentRef}
        className="bg-slate-800/50 border-x border-b border-slate-700 rounded-b-lg overflow-auto"
        style={{ maxHeight: '600px' }}
      >
        <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
          {virtualizer.getVirtualItems().map(virtualRow => {
            const user = pageItems[virtualRow.index];
            return (
              <div
                key={user.id}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
                className="flex items-center px-4 border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors"
              >
                <button
                  onClick={() => navigate(`/users/${user.id}`)}
                  className="flex-[2] text-sm text-blue-400 hover:text-blue-300 text-left truncate"
                >
                  {user.name}
                </button>
                <div className="flex-[2] text-sm text-slate-300 truncate">{user.email}</div>
                <div className="flex-1 text-sm text-slate-300">{user.department}</div>
                <div className="flex-1 text-sm text-slate-300 truncate">{user.role}</div>
                <div className="flex-1">{clearanceBadge(user.clearanceLevel)}</div>
                <div className="w-20 flex justify-end gap-1">
                  <button
                    onClick={() => { setEditUser(user); setShowForm(true); }}
                    className="p-1.5 text-slate-400 hover:text-blue-400 transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(user.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        {pageItems.length === 0 && (
          <div className="p-8 text-center text-slate-500 text-sm">No users found</div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4 text-sm text-slate-400">
        <span>{sorted.length} user{sorted.length !== 1 ? 's' : ''} total</span>
        <div className="flex items-center gap-2">
          <button
            disabled={page === 0}
            onClick={() => setPage(p => p - 1)}
            className="p-1.5 rounded hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span>Page {page + 1} of {totalPages}</span>
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage(p => p + 1)}
            className="p-1.5 rounded hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold text-slate-100 mb-2">Delete User</h3>
            <p className="text-sm text-slate-400 mb-6">Are you sure? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <UserForm
          user={editUser}
          onClose={() => { setShowForm(false); setEditUser(null); }}
        />
      )}
    </div>
  );
}
