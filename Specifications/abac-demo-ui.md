# ABAC Demo UI - Technical Specification

## Overview

Single-page Attribute-Based Access Control demo application. React 18 + Vite + TypeScript + Tailwind CSS. No backend -- all state in sessionStorage.

## Tech Stack

- **Runtime:** React 18 + Vite + TypeScript (strict mode)
- **Styling:** Tailwind CSS with dark theme (slate/zinc palette)
- **Routing:** React Router v6
- **Virtualisation:** @tanstack/react-virtual
- **Icons:** lucide-react
- **State:** Custom sessionStorage-backed hooks (no Redux/Zustand)
- **Components:** All built from Tailwind primitives (no component library)

## Project Structure

```
src/
  types/index.ts
  engine/evaluateAccess.ts
  store/useStore.ts
  data/generateTestData.ts
  components/
    layout/    (Sidebar, Header, Layout, Toast)
    common/    (SearchInput, Pagination, Badge, Modal, VirtualList)
    users/     (UserList, UserForm, UserProfile)
    doors/     (DoorList, DoorForm, DoorProfile)
    controllers/ (ControllerList, ControllerForm)
    policies/  (PolicyList, PolicyForm, RuleBuilder)
    test/      (AccessTestPanel, PolicyBreakdown)
    matrix/    (AccessMatrix)
    dashboard/ (SummaryWidgets, RecentTests)
  pages/
    DashboardPage.tsx
    UsersPage.tsx
    DoorsPage.tsx
    ControllersPage.tsx
    PoliciesPage.tsx
    TestAccessPage.tsx
    AccessMatrixPage.tsx
  App.tsx
  main.tsx
  index.css
```

## Entity Schemas

### User
```typescript
interface User {
  id: string;           // uuid
  name: string;         // full name, e.g. "Sarah Chen"
  email: string;        // e.g. "sarah.chen@company.com"
  department: string;   // Engineering | Security | Operations | Executive
  role: string;         // e.g. "Senior Engineer"
  clearanceLevel: ClearanceLevel;
  customAttributes: Record<string, string>;  // arbitrary key/value
  createdAt: string;    // ISO timestamp
}

type ClearanceLevel = 'Unclassified' | 'Confidential' | 'Secret' | 'TopSecret';
```

### Door
```typescript
interface Door {
  id: string;
  name: string;         // e.g. "Server Room A"
  location: string;     // e.g. "Building 1, Floor 2"
  controllerId: string; // FK to Controller
  description: string;
  createdAt: string;
}
```

### Controller
```typescript
interface Controller {
  id: string;
  name: string;
  location: string;
  createdAt: string;
}
// A controller manages N doors (derived from Door.controllerId)
```

### Policy
```typescript
interface Policy {
  id: string;
  name: string;
  description: string;
  rules: Rule[];
  operator: 'AND' | 'OR';  // AND = all rules must pass, OR = any
  doorIds: string[];        // assigned to these doors
  createdAt: string;
}

interface Rule {
  id: string;
  attribute: string;      // e.g. "user.department", "user.clearanceLevel", "user.customAttributes.project"
  operator: RuleOperator;
  value: string | string[];  // string for ==,!=,>=,<=; string[] for IN, NOT IN
}

type RuleOperator = '==' | '!=' | '>=' | '<=' | 'IN' | 'NOT IN';
```

### AccessResult
```typescript
interface AccessResult {
  id: string;
  userId: string;
  doorId: string;
  granted: boolean;
  matchedPolicy: string | null;  // policy ID that granted access, or null
  policyResults: PolicyResult[];
  testedAt: string;
}

interface PolicyResult {
  policyId: string;
  policyName: string;
  passed: boolean;
  ruleResults: RuleResult[];
}

interface RuleResult {
  attribute: string;
  operator: RuleOperator;
  value: string | string[];
  actualValue: string | undefined;
  passed: boolean;
  reason: string;  // human-readable explanation
}
```

## Policy Evaluation Engine

### Function Signature
```typescript
function evaluateAccess(
  user: User,
  door: Door,
  policies: Policy[]
): AccessResult
```

### Algorithm
1. Filter policies to only those assigned to the given door (`policy.doorIds.includes(door.id)`)
2. For each applicable policy:
   a. Evaluate each rule against the user
   b. If policy operator is AND: policy passes if ALL rules pass
   c. If policy operator is OR: policy passes if ANY rule passes
3. Access is GRANTED if ANY applicable policy passes
4. Return full breakdown with per-policy and per-rule results

### Clearance Hierarchy
```typescript
const CLEARANCE_ORDER: Record<ClearanceLevel, number> = {
  'Unclassified': 0,
  'Confidential': 1,
  'Secret': 2,
  'TopSecret': 3,
};
```

For `>=` and `<=` operators on `user.clearanceLevel`, compare numeric values.

### Attribute Resolution
- `user.department` -> `user.department`
- `user.clearanceLevel` -> `user.clearanceLevel`
- `user.role` -> `user.role`
- `user.name` -> `user.name`
- `user.email` -> `user.email`
- `user.customAttributes.<key>` -> `user.customAttributes[key]`

### Rule Evaluation
- `==`: strict string equality
- `!=`: strict string inequality
- `>=`: clearance level comparison (numeric) or string comparison
- `<=`: clearance level comparison (numeric) or string comparison
- `IN`: value (array) includes the actual value
- `NOT IN`: value (array) does not include the actual value

## SessionStorage Store

### Storage Keys
- `abac_users` - User[]
- `abac_doors` - Door[]
- `abac_controllers` - Controller[]
- `abac_policies` - Policy[]
- `abac_test_results` - AccessResult[] (last 50, for dashboard)

### Hook API
```typescript
function useUsers(): {
  users: User[];
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => User;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  getUserById: (id: string) => User | undefined;
}
// Same pattern for useDoors, useControllers, usePolicies, useTestResults
```

Hooks read from sessionStorage on mount, write on every mutation, and trigger React re-renders via useState.

## Test Data Generator

### Users (~30)
- Realistic first/last names (not User1, User2)
- 4 departments: Engineering, Security, Operations, Executive
- Clearance distribution: 40% Unclassified, 30% Confidential, 20% Secret, 10% TopSecret
- Some users have custom attributes (e.g., `project: "Phoenix"`, `shift: "night"`)

### Doors (~12)
- Server rooms, offices, labs, secure areas, executive floor
- Assigned to controllers

### Controllers (3)
- Main Building Controller, Lab Wing Controller, Executive Wing Controller

### Policies (5)
1. **Engineering Access** - Simple: `user.department == Engineering` -> assigned to engineering-area doors
2. **Confidential Clearance** - Clearance check: `user.clearanceLevel >= Confidential` -> assigned to secure rooms
3. **Secure Lab Access** - AND: `user.department == Engineering AND user.clearanceLevel >= Secret` -> assigned to secure labs
4. **Multi-Department Common** - IN: `user.department IN [Engineering, Operations, Security]` -> assigned to common areas
5. **TopSecret Only** - `user.clearanceLevel == TopSecret` -> assigned to executive/classified areas

### Behaviour
- Clears ALL existing data before generating
- Populates sessionStorage with generated data
- Must produce a mix of granted and denied access scenarios

## UX Specification

### Theme
- Dark theme using Tailwind slate/zinc palette
- Background: `bg-slate-900` (main), `bg-slate-800` (cards/sidebar)
- Text: `text-slate-100` (primary), `text-slate-400` (secondary)
- Accent: Blue for primary actions, green for granted, red for denied
- Professional security system aesthetic

### Navigation (Sidebar)
1. Dashboard
2. Users
3. Doors
4. Controllers
5. Policies
6. Test Access
7. Access Matrix

### List Views
- Searchable by name (debounced input)
- Sortable by any column (click header to toggle asc/desc)
- Paginated at 25 per page
- Users list and Access Matrix use @tanstack/react-virtual

### Forms
- Inline validation (required fields, email format, etc.)
- Modal-based for create/edit
- Confirmation dialog for delete

### Toasts
- Green success toast for create/update/delete
- Red error toast for validation failures
- Auto-dismiss after 3 seconds
- Stack in bottom-right corner

### Access Test Panel
- Two dropdowns: select user, select door
- "Test Access" button
- Result card: GRANTED (green bg) or DENIED (red bg)
- Expandable policy breakdown showing each policy and each rule result

### Access Matrix
- Table with user rows and door columns
- Green checkmark / red X in cells
- Click cell to see detailed breakdown in modal
- Virtualised rows via @tanstack/react-virtual
- Must handle 100k users without freezing (virtual rendering)

### Entity Profiles
- **User Profile:** All attributes, list of accessible doors with granting policy name
- **Door Profile:** Assigned policies listed, list of all users who have access

## Build Requirements
- `npm run dev` starts with no errors
- `npm run build` succeeds with no TypeScript errors
- All 7 navigation sections render correctly
- Zero API calls (fully self-contained)
