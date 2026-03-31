// Verifies: FR-005 -- Sidebar navigation with 7 nav items
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  DoorOpen,
  Cpu,
  ShieldCheck,
  FlaskConical,
  Grid3X3,
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/doors', label: 'Doors', icon: DoorOpen },
  { to: '/controllers', label: 'Controllers', icon: Cpu },
  { to: '/policies', label: 'Policies', icon: ShieldCheck },
  { to: '/test-access', label: 'Test Access', icon: FlaskConical },
  { to: '/access-matrix', label: 'Access Matrix', icon: Grid3X3 },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col min-h-screen">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-blue-400" />
          ABAC Control
        </h1>
        <p className="text-xs text-slate-500 mt-1">Access Control System</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
