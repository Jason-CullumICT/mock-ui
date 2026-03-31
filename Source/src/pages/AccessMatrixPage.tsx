// Verifies: FR-012 -- Access Matrix page with virtualised user/door grid
import { AccessMatrix } from '../components/matrix/AccessMatrix';

export default function AccessMatrixPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-100">Access Matrix</h1>
      <p className="text-sm text-slate-400">
        Click any cell to see the detailed policy evaluation breakdown.
      </p>
      <AccessMatrix />
    </div>
  );
}
