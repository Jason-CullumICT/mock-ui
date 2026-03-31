// Verifies: FR-006 -- Dashboard page with summary widgets and recent test results
import { SummaryWidgets } from '../components/dashboard/SummaryWidgets';
import { RecentTests } from '../components/dashboard/RecentTests';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-100">Dashboard</h1>
      <SummaryWidgets />
      <RecentTests />
    </div>
  );
}
