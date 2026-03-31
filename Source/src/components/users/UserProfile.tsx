// Verifies: FR-007 -- User profile: attributes, accessible doors with granting policy
import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Shield, DoorOpen } from 'lucide-react';
import { useUsers, useDoors, usePolicies } from '../../store/useStore';
import { evaluateAccess } from '../../engine/evaluateAccess';

export default function UserProfile() {
  const { id } = useParams<{ id: string }>();
  const { getById } = useUsers();
  const { items: doors } = useDoors();
  const { items: policies } = usePolicies();

  const user = id ? getById(id) : undefined;

  const accessibleDoors = useMemo(() => {
    if (!user) return [];
    return doors.map(door => {
      const result = evaluateAccess(user, door, policies);
      const matchedPolicyName = result.matchedPolicy
        ? policies.find(p => p.id === result.matchedPolicy)?.name ?? 'Unknown'
        : null;
      return { door, granted: result.granted, matchedPolicyName };
    }).filter(d => d.granted);
  }, [user, doors, policies]);

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">User not found</p>
        <Link to="/users" className="text-blue-400 hover:text-blue-300 text-sm mt-2 inline-block">
          Back to Users
        </Link>
      </div>
    );
  }

  const clearanceColors: Record<string, string> = {
    Unclassified: 'bg-slate-600 text-slate-200',
    Confidential: 'bg-yellow-600/30 text-yellow-300',
    Secret: 'bg-orange-600/30 text-orange-300',
    TopSecret: 'bg-red-600/30 text-red-300',
  };

  return (
    <div>
      <Link to="/users" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Users
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User details */}
        <div className="lg:col-span-1 bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-bold text-slate-100 mb-4">{user.name}</h2>
          <div className="space-y-3">
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Email</span>
              <p className="text-sm text-slate-300">{user.email}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Department</span>
              <p className="text-sm text-slate-300">{user.department}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Role</span>
              <p className="text-sm text-slate-300">{user.role}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Clearance Level</span>
              <p className="mt-1">
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${clearanceColors[user.clearanceLevel] ?? ''}`}>
                  {user.clearanceLevel}
                </span>
              </p>
            </div>
            {Object.keys(user.customAttributes).length > 0 && (
              <div>
                <span className="text-xs text-slate-500 uppercase tracking-wider">Custom Attributes</span>
                <div className="mt-1 space-y-1">
                  {Object.entries(user.customAttributes).map(([k, v]) => (
                    <div key={k} className="flex items-center gap-2 text-sm">
                      <span className="text-slate-400">{k}:</span>
                      <span className="text-slate-300">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Created</span>
              <p className="text-sm text-slate-300">{new Date(user.createdAt).toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Accessible doors */}
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <DoorOpen className="w-5 h-5 text-green-400" />
            Accessible Doors ({accessibleDoors.length})
          </h3>
          {accessibleDoors.length === 0 ? (
            <p className="text-sm text-slate-500">This user has no door access</p>
          ) : (
            <div className="space-y-2">
              {accessibleDoors.map(({ door, matchedPolicyName }) => (
                <div key={door.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                  <div>
                    <Link to={`/doors/${door.id}`} className="text-sm font-medium text-blue-400 hover:text-blue-300">
                      {door.name}
                    </Link>
                    <p className="text-xs text-slate-500">{door.location}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-green-400">
                    <Shield className="w-3.5 h-3.5" />
                    {matchedPolicyName}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
