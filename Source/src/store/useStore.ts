// Verifies: FR-002 -- SessionStorage-backed store hooks
// NOTE: This file is owned by frontend-coder-1. This is a stub matching the API contract.
// Coder-1's version will replace this at merge time.

import { useState, useCallback, useEffect } from 'react';
import type { User, Door, Controller, Policy, AccessResult } from '../types';

function useSessionStorage<T>(key: string, defaultValue: T[]): {
  items: T[];
  setItems: (updater: (prev: T[]) => T[]) => void;
} {
  const [items, setItemsState] = useState<T[]>(() => {
    try {
      const stored = sessionStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const setItems = useCallback((updater: (prev: T[]) => T[]) => {
    setItemsState(prev => {
      const next = updater(prev);
      sessionStorage.setItem(key, JSON.stringify(next));
      return next;
    });
  }, [key]);

  // Sync on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(key);
      if (stored) {
        setItemsState(JSON.parse(stored));
      }
    } catch { /* ignore */ }
  }, [key]);

  return { items, setItems };
}

function createEntityHook<T extends { id: string; createdAt: string }>(storageKey: string) {
  return function useEntity() {
    const { items, setItems } = useSessionStorage<T>(storageKey, []);

    const add = useCallback((item: Omit<T, 'id' | 'createdAt'>) => {
      const newItem = {
        ...item,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      } as T;
      setItems(prev => [...prev, newItem]);
      return newItem;
    }, [setItems]);

    const update = useCallback((id: string, updates: Partial<T>) => {
      setItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    }, [setItems]);

    const remove = useCallback((id: string) => {
      setItems(prev => prev.filter(item => item.id !== id));
    }, [setItems]);

    const getById = useCallback((id: string) => {
      return items.find(item => item.id === id);
    }, [items]);

    return { items, add, update, remove, getById };
  };
}

export const useUsers = createEntityHook<User>('abac_users');
export const useDoors = createEntityHook<Door>('abac_doors');
export const useControllers = createEntityHook<Controller>('abac_controllers');
export const usePolicies = createEntityHook<Policy>('abac_policies');

export function useTestResults() {
  const { items, setItems } = useSessionStorage<AccessResult>('abac_test_results', []);

  const addResult = useCallback((result: AccessResult) => {
    setItems(prev => [result, ...prev].slice(0, 50));
  }, [setItems]);

  const clearResults = useCallback(() => {
    setItems(() => []);
  }, [setItems]);

  return { results: items, addResult, clearResults };
}
