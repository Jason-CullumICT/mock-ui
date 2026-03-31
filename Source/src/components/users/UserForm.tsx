// Verifies: FR-007 -- User create/edit modal form with inline validation
import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { useUsers } from '../../store/useStore';
import { useToast } from '../layout/Toast';
import { DEPARTMENTS } from '../../types';
import type { User, ClearanceLevel } from '../../types';

const CLEARANCE_LEVELS: ClearanceLevel[] = ['Unclassified', 'Confidential', 'Secret', 'TopSecret'];

interface Props {
  user: User | null;
  onClose: () => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  department?: string;
  role?: string;
}

export default function UserForm({ user, onClose }: Props) {
  const { add, update } = useUsers();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [department, setDepartment] = useState(user?.department ?? DEPARTMENTS[0]);
  const [role, setRole] = useState(user?.role ?? '');
  const [clearanceLevel, setClearanceLevel] = useState<ClearanceLevel>(user?.clearanceLevel ?? 'Unclassified');
  const [customAttributes, setCustomAttributes] = useState<[string, string][]>(
    user ? Object.entries(user.customAttributes) : []
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Invalid email format';
    if (!department) errs.department = 'Department is required';
    if (!role.trim()) errs.role = 'Role is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const attrs: Record<string, string> = {};
    for (const [k, v] of customAttributes) {
      if (k.trim()) attrs[k.trim()] = v;
    }

    const data = {
      name: name.trim(),
      email: email.trim(),
      department,
      role: role.trim(),
      clearanceLevel,
      customAttributes: attrs,
    };

    if (user) {
      update(user.id, data);
      showToast('User updated successfully', 'success');
    } else {
      add(data);
      showToast('User created successfully', 'success');
    }
    onClose();
  };

  const addAttribute = () => setCustomAttributes(prev => [...prev, ['', '']]);
  const removeAttribute = (idx: number) => setCustomAttributes(prev => prev.filter((_, i) => i !== idx));
  const updateAttribute = (idx: number, pos: 0 | 1, val: string) => {
    setCustomAttributes(prev => prev.map((pair, i) => {
      if (i !== idx) return pair;
      const copy: [string, string] = [...pair];
      copy[pos] = val;
      return copy;
    }));
  };

  const inputClass = (hasError: boolean) =>
    `w-full px-3 py-2 bg-slate-700 border rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 ${
      hasError ? 'border-red-500' : 'border-slate-600'
    }`;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-slate-100">
            {user ? 'Edit User' : 'Create User'}
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Full name"
              className={inputClass(!!errors.name)}
            />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
            <input
              type="text"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="email@company.com"
              className={inputClass(!!errors.email)}
            />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Department</label>
              <select
                value={department}
                onChange={e => setDepartment(e.target.value)}
                className={inputClass(!!errors.department)}
              >
                {DEPARTMENTS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              {errors.department && <p className="mt-1 text-xs text-red-400">{errors.department}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Clearance Level</label>
              <select
                value={clearanceLevel}
                onChange={e => setClearanceLevel(e.target.value as ClearanceLevel)}
                className={inputClass(false)}
              >
                {CLEARANCE_LEVELS.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Role</label>
            <input
              type="text"
              value={role}
              onChange={e => setRole(e.target.value)}
              placeholder="e.g. Senior Engineer"
              className={inputClass(!!errors.role)}
            />
            {errors.role && <p className="mt-1 text-xs text-red-400">{errors.role}</p>}
          </div>

          {/* Custom Attributes */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-300">Custom Attributes</label>
              <button
                type="button"
                onClick={addAttribute}
                className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            {customAttributes.map(([key, val], idx) => (
              <div key={idx} className="flex items-center gap-2 mb-2">
                <input
                  type="text"
                  value={key}
                  onChange={e => updateAttribute(idx, 0, e.target.value)}
                  placeholder="Key"
                  className="flex-1 px-3 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  value={val}
                  onChange={e => updateAttribute(idx, 1, e.target.value)}
                  placeholder="Value"
                  className="flex-1 px-3 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => removeAttribute(idx)}
                  className="p-1 text-slate-400 hover:text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              {user ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
