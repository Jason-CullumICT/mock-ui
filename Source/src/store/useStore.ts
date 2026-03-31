// Verifies: FR-002 -- SessionStorage-backed store hooks for all entity types
// Owner: frontend-coder-1
//
// Design: Each hook reads from sessionStorage on mount and writes on every mutation.
// A custom event bus ensures that when one component mutates data, all other mounted
// components using the same hook re-read from sessionStorage and stay in sync.

import { useState, useCallback, useEffect } from 'react';
import type { User, Door, Controller, Policy, AccessResult } from '../types';
import { log } from '../utils/logger';

// ===== Cross-component sync via custom events =====

const STORE_CHANGE_EVENT = 'abac-store-change';

function emitStoreChange(key: string): void {
  window.dispatchEvent(new CustomEvent(STORE_CHANGE_EVENT, { detail: { key } }));
}

// ===== Generic sessionStorage hook =====

function useSessionStorage<T>(key: string): {
  items: T[];
  setItems: (updater: (prev: T[]) => T[]) => void;
} {
  const [items, setItemsState] = useState<T[]>(() => {
    try {
      const stored = sessionStorage.getItem(key);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Verifies: FR-002 -- Cross-component sync: listen for changes from other hook instances
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.key === key) {
        try {
          const stored = sessionStorage.getItem(key);
          setItemsState(stored ? JSON.parse(stored) : []);
        } catch { /* ignore parse errors */ }
      }
    };
    window.addEventListener(STORE_CHANGE_EVENT, handler);
    return () => window.removeEventListener(STORE_CHANGE_EVENT, handler);
  }, [key]);

  const setItems = useCallback((updater: (prev: T[]) => T[]) => {
    setItemsState(prev => {
      const next = updater(prev);
      sessionStorage.setItem(key, JSON.stringify(next));
      emitStoreChange(key);
      return next;
    });
  }, [key]);

  return { items, setItems };
}

// ===== Generic entity hook factory =====

// Verifies: FR-002 -- CRUD hooks for each entity type with sessionStorage persistence
function createEntityHook<T extends { id: string; createdAt: string }>(storageKey: string) {
  return function useEntity() {
    const { items, setItems } = useSessionStorage<T>(storageKey);

    const add = useCallback((item: Omit<T, 'id' | 'createdAt'>) => {
      const newItem = {
        ...item,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      } as T;
      setItems(prev => [...prev, newItem]);
      log.info('store.add', { storageKey, id: (newItem as T).id });
      return newItem;
    }, [setItems]);

    const update = useCallback((id: string, updates: Partial<T>) => {
      setItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
      log.info('store.update', { storageKey, id });
    }, [setItems]);

    const remove = useCallback((id: string) => {
      setItems(prev => prev.filter(item => item.id !== id));
      log.info('store.remove', { storageKey, id });
    }, [setItems]);

    const getById = useCallback((id: string) => {
      return items.find(item => item.id === id);
    }, [items]);

    return { items, add, update, remove, getById };
  };
}

// ===== Exported hooks =====

// Verifies: FR-002 -- useUsers hook
export const useUsers = createEntityHook<User>('abac_users');

// Verifies: FR-002 -- useDoors hook
export const useDoors = createEntityHook<Door>('abac_doors');

// Verifies: FR-002 -- useControllers hook
export const useControllers = createEntityHook<Controller>('abac_controllers');

// Verifies: FR-002 -- usePolicies hook
export const usePolicies = createEntityHook<Policy>('abac_policies');

// Verifies: FR-002 -- useTestResults hook (last 50 results for dashboard)
export function useTestResults() {
  const { items, setItems } = useSessionStorage<AccessResult>('abac_test_results');

  const addResult = useCallback((result: AccessResult) => {
    setItems(prev => [result, ...prev].slice(0, 50));
    log.info('store.addTestResult', { userId: result.userId, doorId: result.doorId, granted: result.granted });
  }, [setItems]);

  const clearResults = useCallback(() => {
    setItems(() => []);
    log.info('store.clearTestResults');
  }, [setItems]);

  return { results: items, addResult, clearResults };
}
