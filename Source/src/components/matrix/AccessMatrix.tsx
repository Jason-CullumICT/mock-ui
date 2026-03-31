// Verifies: FR-012
import { useMemo, useRef, useState, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { CheckCircle, XCircle } from 'lucide-react';
import { useUsers, useDoors, usePolicies } from '../../store/useStore';
import { evaluateAccess } from '../../engine/evaluateAccess';
import { Modal } from '../common/Modal';
import { PolicyBreakdown } from '../test/PolicyBreakdown';
import type { User, Door, Policy, AccessResult } from '../../types';

interface CellData {
  userId: string;
  doorId: string;
  granted: boolean;
}

function computeRowAccess(
  user: User,
  doors: Door[],
  policies: Policy[]
): CellData[] {
  return doors.map((door) => {
    const result = evaluateAccess(user, door, policies);
    return { userId: user.id, doorId: door.id, granted: result.granted };
  });
}

export function AccessMatrix() {
  const { items: users } = useUsers();
  const { items: doors } = useDoors();
  const { items: policies } = usePolicies();
  const parentRef = useRef<HTMLDivElement>(null);

  const [selectedCell, setSelectedCell] = useState<{
    user: User;
    door: Door;
    result: AccessResult;
  } | null>(null);

  // Memoize the access cache keyed by user+door IDs
  const accessCache = useMemo(() => {
    const cache = new Map<string, boolean>();
    for (const user of users) {
      const rowAccess = computeRowAccess(user, doors, policies);
      for (const cell of rowAccess) {
        cache.set(`${cell.userId}:${cell.doorId}`, cell.granted);
      }
    }
    return cache;
  }, [users, doors, policies]);

  const rowVirtualizer = useVirtualizer({
    count: users.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 20,
  });

  const handleCellClick = useCallback(
    (user: User, door: Door) => {
      const result = evaluateAccess(user, door, policies);
      setSelectedCell({ user, door, result });
    },
    [policies]
  );

  if (users.length === 0 || doors.length === 0) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 text-center text-slate-500">
        <p>No users or doors available. Generate test data to see the access matrix.</p>
      </div>
    );
  }

  const FIRST_COL_WIDTH = 200;
  const COL_WIDTH = 120;
  const totalWidth = FIRST_COL_WIDTH + doors.length * COL_WIDTH;

  return (
    <>
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        {/* Header */}
        <div className="overflow-x-auto">
          <div style={{ minWidth: totalWidth }}>
            <div className="flex border-b border-slate-700 bg-slate-800 sticky top-0 z-10">
              <div
                className="flex-shrink-0 px-4 py-3 text-sm font-medium text-slate-400 border-r border-slate-700"
                style={{ width: FIRST_COL_WIDTH }}
              >
                User
              </div>
              {doors.map((door) => (
                <div
                  key={door.id}
                  className="flex-shrink-0 px-2 py-3 text-sm font-medium text-slate-400 text-center border-r border-slate-700/50 truncate"
                  style={{ width: COL_WIDTH }}
                  title={door.name}
                >
                  {door.name}
                </div>
              ))}
            </div>

            {/* Virtualised rows */}
            <div
              ref={parentRef}
              className="overflow-auto"
              style={{ height: Math.min(users.length * 40, 600) }}
            >
              <div
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                  position: 'relative',
                  width: '100%',
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const user = users[virtualRow.index];
                  return (
                    <div
                      key={virtualRow.key}
                      className="flex border-b border-slate-700/30 hover:bg-slate-700/20"
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                    >
                      <div
                        className="flex-shrink-0 px-4 py-2 text-sm text-slate-200 truncate border-r border-slate-700 flex items-center"
                        style={{ width: FIRST_COL_WIDTH }}
                        title={user.name}
                      >
                        {user.name}
                      </div>
                      {doors.map((door) => {
                        const granted = accessCache.get(
                          `${user.id}:${door.id}`
                        );
                        return (
                          <button
                            key={door.id}
                            onClick={() => handleCellClick(user, door)}
                            className="flex-shrink-0 flex items-center justify-center border-r border-slate-700/30 hover:bg-slate-600/30 transition-colors cursor-pointer"
                            style={{ width: COL_WIDTH }}
                            title={`${user.name} → ${door.name}: ${granted ? 'Granted' : 'Denied'}`}
                          >
                            {granted ? (
                              <CheckCircle className="h-4 w-4 text-green-400" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedCell && (
        <Modal
          open={true}
          onClose={() => setSelectedCell(null)}
          title="Access Evaluation Details"
          maxWidth="max-w-2xl"
        >
          <PolicyBreakdown
            result={selectedCell.result}
            userName={selectedCell.user.name}
            doorName={selectedCell.door.name}
          />
        </Modal>
      )}
    </>
  );
}
