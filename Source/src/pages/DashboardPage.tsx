// Verifies: FR-006 -- Dashboard page (placeholder for frontend-coder-3)
import { useUsers, useDoors, useControllers, usePolicies } from '../store/useStore';

export default function DashboardPage() {
  const { items: users } = useUsers();
  const { items: doors } = useDoors();
  const { items: controllers } = useControllers();
  const { items: policies } = usePolicies();

  const stats = [
    { label: 'Users', count: users.length, color: 'text-blue-400' },
    { label: 'Doors', count: doors.length, color: 'text-green-400' },
    { label: 'Controllers', count: controllers.length, color: 'text-purple-400' },
    { label: 'Policies', count: policies.length, color: 'text-orange-400' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-100 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <p className="text-sm text-slate-400">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.count}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-slate-500 mt-8">Full dashboard with recent tests will be added by frontend-coder-3.</p>
    </div>
  );
}
