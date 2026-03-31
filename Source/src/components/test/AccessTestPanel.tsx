// Verifies: FR-011
import { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { useUsers, useDoors, usePolicies, useTestResults } from '../../store/useStore';
import { evaluateAccess } from '../../engine/evaluateAccess';
import { PolicyBreakdown } from './PolicyBreakdown';
import type { AccessResult } from '../../types';

export function AccessTestPanel() {
  const { items: users } = useUsers();
  const { items: doors } = useDoors();
  const { items: policies } = usePolicies();
  const { addResult } = useTestResults();

  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedDoorId, setSelectedDoorId] = useState('');
  const [result, setResult] = useState<AccessResult | null>(null);

  const selectedUser = users.find((u) => u.id === selectedUserId);
  const selectedDoor = doors.find((d) => d.id === selectedDoorId);

  const handleTest = () => {
    if (!selectedUser || !selectedDoor) return;
    const accessResult = evaluateAccess(selectedUser, selectedDoor, policies);
    setResult(accessResult);
    addResult(accessResult);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-blue-400" />
          Test Access
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              User
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => {
                setSelectedUserId(e.target.value);
                setResult(null);
              }}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a user...</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.department} — {u.clearanceLevel})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Door
            </label>
            <select
              value={selectedDoorId}
              onChange={(e) => {
                setSelectedDoorId(e.target.value);
                setResult(null);
              }}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a door...</option>
              {doors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.location})
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleTest}
          disabled={!selectedUserId || !selectedDoorId}
          className="w-full md:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-lg transition-colors"
        >
          Test Access
        </button>
      </div>

      {result && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <PolicyBreakdown
            result={result}
            userName={selectedUser?.name}
            doorName={selectedDoor?.name}
          />
        </div>
      )}
    </div>
  );
}
