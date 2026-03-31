# API Contract: ABAC Demo UI

## Overview

This is a **no-backend** application. There are no HTTP endpoints. This contract defines the **internal TypeScript interfaces and function signatures** that all coders must share.

Since there is no REST API, this document serves as the **shared type contract** between coder agents working on different parts of the frontend.

## Shared Types File: `src/types/index.ts`

All coders MUST import types from this single file. Coder-1 owns this file.

```typescript
// ===== Enums & Constants =====

export type ClearanceLevel = 'Unclassified' | 'Confidential' | 'Secret' | 'TopSecret';

export const CLEARANCE_ORDER: Record<ClearanceLevel, number> = {
  Unclassified: 0,
  Confidential: 1,
  Secret: 2,
  TopSecret: 3,
};

export type RuleOperator = '==' | '!=' | '>=' | '<=' | 'IN' | 'NOT IN';

export const DEPARTMENTS = ['Engineering', 'Security', 'Operations', 'Executive'] as const;

// ===== Entities =====

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  clearanceLevel: ClearanceLevel;
  customAttributes: Record<string, string>;
  createdAt: string;
}

export interface Door {
  id: string;
  name: string;
  location: string;
  controllerId: string;
  description: string;
  createdAt: string;
}

export interface Controller {
  id: string;
  name: string;
  location: string;
  createdAt: string;
}

export interface Rule {
  id: string;
  attribute: string;
  operator: RuleOperator;
  value: string | string[];
}

export interface Policy {
  id: string;
  name: string;
  description: string;
  rules: Rule[];
  operator: 'AND' | 'OR';
  doorIds: string[];
  createdAt: string;
}

// ===== Access Evaluation Results =====

export interface RuleResult {
  attribute: string;
  operator: RuleOperator;
  value: string | string[];
  actualValue: string | undefined;
  passed: boolean;
  reason: string;
}

export interface PolicyResult {
  policyId: string;
  policyName: string;
  passed: boolean;
  ruleResults: RuleResult[];
}

export interface AccessResult {
  id: string;
  userId: string;
  doorId: string;
  granted: boolean;
  matchedPolicy: string | null;
  policyResults: PolicyResult[];
  testedAt: string;
}
```

## Store Hook Contract: `src/store/useStore.ts`

Coder-1 owns this file. All coders import hooks from here.

```typescript
// Generic CRUD hook shape (each entity follows this pattern)
interface EntityHook<T, CreateT = Omit<T, 'id' | 'createdAt'>> {
  items: T[];
  add: (item: CreateT) => T;
  update: (id: string, updates: Partial<T>) => void;
  remove: (id: string) => void;
  getById: (id: string) => T | undefined;
}

// Exported hooks
export function useUsers(): EntityHook<User>;
export function useDoors(): EntityHook<Door>;
export function useControllers(): EntityHook<Controller>;
export function usePolicies(): EntityHook<Policy>;
export function useTestResults(): {
  results: AccessResult[];
  addResult: (result: AccessResult) => void;
  clearResults: () => void;
};
```

### SessionStorage Keys
- `abac_users`
- `abac_doors`
- `abac_controllers`
- `abac_policies`
- `abac_test_results`

## Evaluation Engine Contract: `src/engine/evaluateAccess.ts`

Coder-1 owns this file.

```typescript
export function evaluateAccess(
  user: User,
  door: Door,
  policies: Policy[]
): AccessResult;
```

- Filters policies to those assigned to the door
- Evaluates each policy's rules against the user
- AND policy: all rules must pass
- OR policy: any rule must pass
- Access granted if ANY applicable policy passes
- Returns full breakdown with per-policy, per-rule results

## Test Data Generator Contract: `src/data/generateTestData.ts`

Coder-1 owns this file.

```typescript
export function generateTestData(): {
  users: User[];
  doors: Door[];
  controllers: Controller[];
  policies: Policy[];
};

export function loadTestData(): void; // clears sessionStorage and populates with generated data
```

## Toast System Contract

Coder-1 builds the Toast component in `src/components/layout/Toast.tsx`.

```typescript
// Toast context provides:
interface ToastContext {
  showToast: (message: string, type: 'success' | 'error') => void;
}

// Usage in any component:
const { showToast } = useToast();
showToast('User created successfully', 'success');
```

## Routing Contract

Coder-2 owns the App shell and routing in `src/App.tsx`.

| Path | Page Component | Sidebar Label |
|------|---------------|---------------|
| `/` | DashboardPage | Dashboard |
| `/users` | UsersPage | Users |
| `/users/:id` | UserProfile (within UsersPage) | - |
| `/doors` | DoorsPage | Doors |
| `/doors/:id` | DoorProfile (within DoorsPage) | - |
| `/controllers` | ControllersPage | Controllers |
| `/policies` | PoliciesPage | Policies |
| `/test-access` | TestAccessPage | Test Access |
| `/access-matrix` | AccessMatrixPage | Access Matrix |

## Component Ownership

| File | Owner |
|------|-------|
| `src/types/index.ts` | frontend-coder-1 |
| `src/engine/evaluateAccess.ts` | frontend-coder-1 |
| `src/store/useStore.ts` | frontend-coder-1 |
| `src/data/generateTestData.ts` | frontend-coder-1 |
| `src/components/layout/*` | frontend-coder-1 (Toast) + frontend-coder-2 (Sidebar, Header, Layout) |
| `src/components/common/*` | frontend-coder-3 |
| `src/components/users/*` | frontend-coder-2 |
| `src/components/doors/*` | frontend-coder-2 |
| `src/components/controllers/*` | frontend-coder-2 |
| `src/components/policies/*` | frontend-coder-2 |
| `src/components/test/*` | frontend-coder-3 |
| `src/components/matrix/*` | frontend-coder-3 |
| `src/components/dashboard/*` | frontend-coder-3 |
| `src/pages/*` | frontend-coder-2 (all pages) + frontend-coder-3 (Dashboard, TestAccess, AccessMatrix pages) |
| `src/App.tsx` | frontend-coder-2 |
| `src/main.tsx` | frontend-coder-2 |
| `src/index.css` | frontend-coder-2 |
| `package.json` | frontend-coder-1 (project init) |
| `vite.config.ts` | frontend-coder-1 |
| `tsconfig.json` | frontend-coder-1 |
| `tailwind.config.js` | frontend-coder-1 |

## Merge Order

Since all 3 coders work in parallel, merge in this order:
1. **frontend-coder-1** first (types, store, engine, test data, project scaffolding)
2. **frontend-coder-2** second (app shell, routing, entity CRUD pages)
3. **frontend-coder-3** last (common components, dashboard, test panel, matrix)

Coders 2 and 3 should write code that imports from the paths defined above. If a dependency isn't available yet (parallel execution), write the code assuming the contracts above are fulfilled.
