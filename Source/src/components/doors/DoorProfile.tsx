// Verifies: FR-008 -- Door profile: assigned policies, list of users with access
import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Users } from 'lucide-react';
import { useUsers, useDoors, usePolicies } from '../../store/useStore';
import { evaluateAccess } from '../../engine/evaluateAccess';

export default function DoorProfile() {
  const { id } = useParams<{ id: string }>();
  const { getById: getDoor } = useDoors();
  const { items: users } = useUsers();
  const { items: policies } = usePolicies();

  const door = id ? getDoor(id) : undefined;

  const assignedPolicies = useMemo(() => {
    if (!door) return [];
    return policies.filter(p => p.doorIds.includes(door.id));
  }, [door, policies]);

  const usersWithAccess = useMemo(() => {
    if (!door) return [];
    return users.filter(user => {
      const result = evaluateAccess(user, door, policies);
      return result.granted;
    }).map(user => {
      const result = evaluateAccess(user, door, policies);
      const matchedPolicyName = result.matchedPolicy
        ? policies.find(p => p.id === result.matchedPolicy)?.name ?? 'Unknown'
        : null;
      return { user, matchedPolicyName };
    });
  }, [door, users, policies]);

  if (!door) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-400">Door not found</p>
        <Link to="/doors" className="text-blue-400 hover:text-blue-300 text-sm mt-2 inline-block">Back to Doors</Link>
      </div>
    );
  }

  return (
    <div>
      <Link to="/doors" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-200 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Doors
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Door details */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-bold text-slate-100 mb-4">{door.name}</h2>
          <div className="space-y-3">
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Location</span>
              <p className="text-sm text-slate-300">{door.location}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Description</span>
              <p className="text-sm text-slate-300">{door.description || 'No description'}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Created</span>
              <p className="text-sm text-slate-300">{new Date(door.createdAt).toLocaleString()}</p>
            </div>
          </div>

          {/* Assigned policies */}
          <h3 className="text-sm font-semibold text-slate-100 mt-6 mb-3 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-400" /> Assigned Policies ({assignedPolicies.length})
          </h3>
          {assignedPolicies.length === 0 ? (
            <p className="text-sm text-slate-500">No policies assigned</p>
          ) : (
            <div className="space-y-2">
              {assignedPolicies.map(p => (
                <div key={p.id} className="p-2 bg-slate-700/50 rounded-lg">
                  <p className="text-sm font-medium text-slate-200">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.operator} - {p.rules.length} rule{p.rules.length !== 1 ? 's' : ''}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Users with access */}
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-green-400" /> Users with Access ({usersWithAccess.length})
          </h3>
          {usersWithAccess.length === 0 ? (
            <p className="text-sm text-slate-500">No users have access to this door</p>
          ) : (
            <div className="space-y-2">
              {usersWithAccess.map(({ user, matchedPolicyName }) => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                  <div>
                    <Link to={`/users/${user.id}`} className="text-sm font-medium text-blue-400 hover:text-blue-300">
                      {user.name}
                    </Link>
                    <p className="text-xs text-slate-500">{user.department} - {user.role}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-green-400">
                    <ShieldCheck className="w-3.5 h-3.5" />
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
