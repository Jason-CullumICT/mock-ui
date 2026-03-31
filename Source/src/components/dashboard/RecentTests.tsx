// Verifies: FR-006
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { useTestResults, useUsers, useDoors } from '../../store/useStore';

export function RecentTests() {
  const { results } = useTestResults();
  const { getById: getUserById } = useUsers();
  const { getById: getDoorById } = useDoors();

  // results are stored newest-first (prepended in store)
  const recent = results.slice(0, 5);

  if (recent.length === 0) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-slate-100 mb-4">Recent Access Tests</h3>
        <div className="flex flex-col items-center justify-center py-8 text-slate-500">
          <Clock className="h-8 w-8 mb-2" />
          <p className="text-sm">No access tests yet</p>
          <p className="text-xs text-slate-600">Run a test from the Test Access page</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-slate-100 mb-4">Recent Access Tests</h3>
      <div className="space-y-3">
        {recent.map((result) => {
          const user = getUserById(result.userId);
          const door = getDoorById(result.doorId);
          return (
            <div
              key={result.id}
              className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-700/50"
            >
              <div className="flex items-center gap-3">
                {result.granted ? (
                  <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
                )}
                <div>
                  <p className="text-sm text-slate-200">
                    <span className="font-medium">{user?.name ?? 'Unknown User'}</span>
                    {' → '}
                    <span className="font-medium">{door?.name ?? 'Unknown Door'}</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(result.testedAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded ${
                  result.granted
                    ? 'bg-green-900/40 text-green-400'
                    : 'bg-red-900/40 text-red-400'
                }`}
              >
                {result.granted ? 'GRANTED' : 'DENIED'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
