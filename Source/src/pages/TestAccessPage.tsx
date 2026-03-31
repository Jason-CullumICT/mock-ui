// Verifies: FR-011 -- Test Access page with access test panel
import { AccessTestPanel } from '../components/test/AccessTestPanel';

export default function TestAccessPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-100">Test Access</h1>
      <AccessTestPanel />
    </div>
  );
}
