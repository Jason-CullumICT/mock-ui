// Verifies: FR-002 — SessionStorage-backed store hooks for all entity types
import { useState, useCallback } from 'react';
import type { User, Door, Controller, Policy, AccessResult } from '../types/index.ts';

// Verifies: FR-002 — Storage keys as defined in API contract
const STORAGE_KEYS = {
  users: 'abac_users',
  doors: 'abac_doors',
  controllers: 'abac_controllers',
  policies: 'abac_policies',
  testResults: 'abac_test_results',
} as const;

function readStorage<T>(key: string): T[] {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) as T[] : [];
  } catch {
    return [];
  }
}

function writeStorage<T>(key: string, data: T[]): void {
  sessionStorage.setItem(key, JSON.stringify(data));
}

// Verifies: FR-002 — Generic CRUD hook with sessionStorage persistence
function useEntityStore<T extends { id: string }>(storageKey: string) {
  const [items, setItems] = useState<T[]>(() => readStorage<T>(storageKey));

  const add = useCallback((item: Omit<T, 'id' | 'createdAt'>) => {
    const newItem = {
      ...item,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    } as T;
    setItems(prev => {
      const next = [...prev, newItem];
      writeStorage(storageKey, next);
      return next;
    });
    return newItem;
  }, [storageKey]);

  const update = useCallback((id: string, updates: Partial<T>) => {
    setItems(prev => {
      const next = prev.map(item =>
        item.id === id ? { ...item, ...updates } : item
      );
      writeStorage(storageKey, next);
      return next;
    });
  }, [storageKey]);

  const remove = useCallback((id: string) => {
    setItems(prev => {
      const next = prev.filter(item => item.id !== id);
      writeStorage(storageKey, next);
      return next;
    });
  }, [storageKey]);

  const getById = useCallback((id: string) => {
    return items.find(item => item.id === id);
  }, [items]);

  return { items, add, update, remove, getById };
}

// Verifies: FR-002 — Typed hooks for each entity
export function useUsers() {
  return useEntityStore<User>(STORAGE_KEYS.users);
}

export function useDoors() {
  return useEntityStore<Door>(STORAGE_KEYS.doors);
}

export function useControllers() {
  return useEntityStore<Controller>(STORAGE_KEYS.controllers);
}

export function usePolicies() {
  return useEntityStore<Policy>(STORAGE_KEYS.policies);
}

// Verifies: FR-002 — Test results store (last 50 for dashboard)
export function useTestResults() {
  const [results, setResults] = useState<AccessResult[]>(
    () => readStorage<AccessResult>(STORAGE_KEYS.testResults)
  );

  const addResult = useCallback((result: AccessResult) => {
    setResults(prev => {
      const next = [result, ...prev].slice(0, 50);
      writeStorage(STORAGE_KEYS.testResults, next);
      return next;
    });
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    writeStorage(STORAGE_KEYS.testResults, []);
  }, []);

  return { results, addResult, clearResults };
}
