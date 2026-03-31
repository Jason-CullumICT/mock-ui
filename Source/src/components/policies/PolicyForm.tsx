// Verifies: FR-010 -- Policy create/edit modal form with rule builder and door assignment
import { useState } from 'react';
import { X } from 'lucide-react';
import { usePolicies, useDoors } from '../../store/useStore';
import { useToast } from '../layout/Toast';
import type { Policy, Rule } from '../../types';
import RuleBuilder from './RuleBuilder';

interface Props {
  policy: Policy | null;
  onClose: () => void;
}

export default function PolicyForm({ policy, onClose }: Props) {
  const { add, update } = usePolicies();
  const { items: doors } = useDoors();
  const { showToast } = useToast();

  const [name, setName] = useState(policy?.name ?? '');
  const [description, setDescription] = useState(policy?.description ?? '');
  const [operator, setOperator] = useState<'AND' | 'OR'>(policy?.operator ?? 'AND');
  const [rules, setRules] = useState<Rule[]>(policy?.rules ?? []);
  const [doorIds, setDoorIds] = useState<string[]>(policy?.doorIds ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (rules.length === 0) errs.rules = 'At least one rule is required';
    if (doorIds.length === 0) errs.doors = 'Assign to at least one door';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const data = {
      name: name.trim(),
      description: description.trim(),
      operator,
      rules,
      doorIds,
    };

    if (policy) {
      update(policy.id, data);
      showToast('Policy updated successfully', 'success');
    } else {
      add(data);
      showToast('Policy created successfully', 'success');
    }
    onClose();
  };

  const toggleDoor = (doorId: string) => {
    setDoorIds(prev =>
      prev.includes(doorId) ? prev.filter(id => id !== doorId) : [...prev, doorId]
    );
  };

  const inputClass = (hasError: boolean) =>
    `w-full px-3 py-2 bg-slate-700 border rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 ${
      hasError ? 'border-red-500' : 'border-slate-600'
    }`;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-slate-100">{policy ? 'Edit Policy' : 'Create Policy'}</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-200"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Policy name" className={inputClass(!!errors.name)} />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional description" rows={2} className={inputClass(false)} />
          </div>

          {/* Operator toggle */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Logic Operator</label>
            <div className="flex gap-2">
              {(['AND', 'OR'] as const).map(op => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setOperator(op)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    operator === op
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {op} {op === 'AND' ? '(all rules must pass)' : '(any rule must pass)'}
                </button>
              ))}
            </div>
          </div>

          {/* Rule builder */}
          <div>
            <RuleBuilder rules={rules} onChange={setRules} />
            {errors.rules && <p className="mt-1 text-xs text-red-400">{errors.rules}</p>}
          </div>

          {/* Door assignment */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Assign to Doors</label>
            {errors.doors && <p className="mb-2 text-xs text-red-400">{errors.doors}</p>}
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 bg-slate-700/30 rounded-lg border border-slate-700">
              {doors.length === 0 ? (
                <p className="col-span-2 text-sm text-slate-500 text-center py-2">No doors available. Create doors first.</p>
              ) : (
                doors.map(door => (
                  <label key={door.id} className="flex items-center gap-2 p-2 rounded hover:bg-slate-700/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={doorIds.includes(door.id)}
                      onChange={() => toggleDoor(door.id)}
                      className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
                    />
                    <span className="text-sm text-slate-300">{door.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg">{policy ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
