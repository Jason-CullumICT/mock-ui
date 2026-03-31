// Verifies: FR-006
import type { ReactNode } from 'react';
import { Users, DoorOpen, Cpu, ShieldCheck } from 'lucide-react';
import { useUsers, useDoors, useControllers, usePolicies } from '../../store/useStore';

interface WidgetProps {
  label: string;
  count: number;
  icon: ReactNode;
  color: string;
}

function Widget({ label, count, icon, color }: WidgetProps) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 flex items-center gap-4">
      <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-slate-100">{count}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export function SummaryWidgets() {
  const { items: users } = useUsers();
  const { items: doors } = useDoors();
  const { items: controllers } = useControllers();
  const { items: policies } = usePolicies();

  const widgets: WidgetProps[] = [
    {
      label: 'Users',
      count: users.length,
      icon: <Users className="h-6 w-6 text-blue-400" />,
      color: 'bg-blue-900/40',
    },
    {
      label: 'Doors',
      count: doors.length,
      icon: <DoorOpen className="h-6 w-6 text-green-400" />,
      color: 'bg-green-900/40',
    },
    {
      label: 'Controllers',
      count: controllers.length,
      icon: <Cpu className="h-6 w-6 text-yellow-400" />,
      color: 'bg-yellow-900/40',
    },
    {
      label: 'Policies',
      count: policies.length,
      icon: <ShieldCheck className="h-6 w-6 text-purple-400" />,
      color: 'bg-purple-900/40',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {widgets.map((w) => (
        <Widget key={w.label} {...w} />
      ))}
    </div>
  );
}
