// Verifies: FR-008 -- Door create/edit modal form
import { useState } from 'react';
import { X } from 'lucide-react';
import { useDoors, useControllers } from '../../store/useStore';
import { useToast } from '../layout/Toast';
import type { Door } from '../../types';

interface Props {
  door: Door | null;
  onClose: () => void;
}

export default function DoorForm({ door, onClose }: Props) {
  const { add, update } = useDoors();
  const { items: controllers } = useControllers();
  const { showToast } = useToast();

  const [name, setName] = useState(door?.name ?? '');
  const [location, setLocation] = useState(door?.location ?? '');
  const [controllerId, setControllerId] = useState(door?.controllerId ?? (controllers[0]?.id ?? ''));
  const [description, setDescription] = useState(door?.description ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (!location.trim()) errs.location = 'Location is required';
    if (!controllerId) errs.controllerId = 'Controller is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const data = {
      name: name.trim(),
      location: location.trim(),
      controllerId,
      description: description.trim(),
    };

    if (door) {
      update(door.id, data);
      showToast('Door updated successfully', 'success');
    } else {
      add(data);
      showToast('Door created successfully', 'success');
    }
    onClose();
  };

  const inputClass = (hasError: boolean) =>
    `w-full px-3 py-2 bg-slate-700 border rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 ${
      hasError ? 'border-red-500' : 'border-slate-600'
    }`;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-xl w-full max-w-lg mx-4">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-slate-100">{door ? 'Edit Door' : 'Create Door'}</h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-200"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Server Room A" className={inputClass(!!errors.name)} />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Location</label>
            <input type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Building 1, Floor 2" className={inputClass(!!errors.location)} />
            {errors.location && <p className="mt-1 text-xs text-red-400">{errors.location}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Controller</label>
            <select value={controllerId} onChange={e => setControllerId(e.target.value)} className={inputClass(!!errors.controllerId)}>
              <option value="">Select controller...</option>
              {controllers.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.controllerId && <p className="mt-1 text-xs text-red-400">{errors.controllerId}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional description" rows={3} className={inputClass(false)} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg">{door ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
