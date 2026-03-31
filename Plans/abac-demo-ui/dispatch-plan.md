# Dispatch Plan: ABAC Demo UI

**Task:** Build a single-page ABAC (Attribute-Based Access Control) demo UI
**Risk Level:** RISK_LEVEL: high
**Reason:** New feature, 40+ files, complex evaluation engine, virtualisation, full CRUD for 4 entity types

## Pipeline Overview

- **Stage 1:** Requirements review -> COMPLETED (see `Plans/abac-demo-ui/requirements.md`)
- **Stage 2:** API contract -> COMPLETED (see `Plans/abac-demo-ui/api-contract.md`)
- **Stage 3:** Implementation (3 parallel frontend coders)
- **Stage 4:** QA & Review (7 agents)

## Stage 3: Implementation Agents

All coders run in **parallel**. Each coder MUST:
1. Read the spec at `Specifications/abac-demo-ui.md`
2. Read the API contract at `Plans/abac-demo-ui/api-contract.md`
3. Read the requirements at `Plans/abac-demo-ui/requirements.md`
4. Follow the ownership table in the API contract -- do NOT create files owned by another coder

---

### frontend-coder-1

**Role:** Core Infrastructure -- Types, Store, Engine, Test Data, Project Scaffolding

**FRs:** FR-001 [S], FR-002 [L], FR-003 [L], FR-004 [M], FR-013 [S]
**Points:** 12

**Tasks (in order):**

1. **Project Scaffolding**
   - Initialize Vite + React + TypeScript project in `Source/` directory
   - Install dependencies: `react`, `react-dom`, `react-router-dom`, `@tanstack/react-virtual`, `lucide-react`
   - Install dev dependencies: `tailwindcss`, `postcss`, `autoprefixer`, `@types/react`, `@types/react-dom`, `typescript`
   - Configure `tailwind.config.js` with dark mode and slate/zinc palette
   - Configure `tsconfig.json` with strict mode
   - Configure `vite.config.ts`
   - Set up `src/index.css` with Tailwind directives

2. **FR-001: Type Definitions** (`src/types/index.ts`)
   - Implement ALL interfaces exactly as defined in the API contract
   - Export ClearanceLevel, RuleOperator types, CLEARANCE_ORDER, DEPARTMENTS constants

3. **FR-002: SessionStorage Store** (`src/store/useStore.ts`)
   - Implement `useUsers()`, `useDoors()`, `useControllers()`, `usePolicies()`, `useTestResults()`
   - Each hook: reads from sessionStorage on mount, writes on mutation, triggers re-render
   - Storage keys exactly as defined in API contract
   - Generate UUIDs for new entities (use `crypto.randomUUID()`)
   - Add `createdAt` timestamp on creation

4. **FR-003: Policy Evaluation Engine** (`src/engine/evaluateAccess.ts`)
   - `evaluateAccess(user, door, policies[])` function
   - Filter policies to door, evaluate rules, AND/OR logic
   - Clearance hierarchy comparison for >= and <=
   - Attribute resolution including `user.customAttributes.<key>`
   - Full AccessResult with per-policy and per-rule breakdown
   - Human-readable `reason` strings in RuleResults

5. **FR-004: Test Data Generator** (`src/data/generateTestData.ts`)
   - `generateTestData()` returns all entities
   - `loadTestData()` clears sessionStorage and populates
   - ~30 users with realistic names, 4 departments, clearance distribution (40/30/20/10)
   - ~12 doors, 3 controllers, 5 policies as specified
   - Some users with custom attributes

6. **FR-013: Toast System** (`src/components/layout/Toast.tsx`)
   - ToastProvider context with `useToast()` hook
   - Success (green) and error (red) toasts
   - Auto-dismiss after 3 seconds
   - Stack in bottom-right corner

**Acceptance Criteria:**
- `npm run dev` starts without errors
- `npm run build` compiles with no TypeScript errors
- All types are correctly exported
- Store hooks persist to sessionStorage and survive page refresh
- `evaluateAccess` returns correct results for all operator types
- Test data generator produces correct distribution

---

### frontend-coder-2

**Role:** App Shell, Routing, and Entity CRUD Pages

**FRs:** FR-005 [M], FR-007 [L], FR-008 [M], FR-009 [S], FR-010 [L]
**Points:** 13

**IMPORTANT:** This coder writes code that imports from `src/types/index.ts`, `src/store/useStore.ts`, and `src/components/layout/Toast.tsx` (built by coder-1). Write code assuming those contracts are fulfilled as documented.

**Tasks (in order):**

1. **FR-005: App Shell**
   - `src/components/layout/Sidebar.tsx` -- 7 nav items with lucide-react icons, active state highlighting, dark theme
   - `src/components/layout/Header.tsx` -- app title, "Generate Test Data" button
   - `src/components/layout/Layout.tsx` -- sidebar + main content area layout
   - `src/App.tsx` -- React Router setup with all routes per routing contract
   - `src/main.tsx` -- mount app with BrowserRouter and ToastProvider
   - `src/index.css` -- Tailwind directives + dark theme base styles

2. **FR-007: Users CRUD**
   - `src/components/users/UserList.tsx` -- virtualised list with search, sort, pagination (25/page)
   - `src/components/users/UserForm.tsx` -- modal form for create/edit; name, email, department (dropdown), role, clearanceLevel (dropdown), custom attributes (add/remove key-value pairs); inline validation
   - `src/components/users/UserProfile.tsx` -- all attributes displayed; list of accessible doors with granting policy; linked from user list
   - `src/pages/UsersPage.tsx` -- routes between list and profile views

3. **FR-008: Doors CRUD**
   - `src/components/doors/DoorList.tsx` -- searchable, sortable, paginated list
   - `src/components/doors/DoorForm.tsx` -- modal form; name, location, controllerId (dropdown), description
   - `src/components/doors/DoorProfile.tsx` -- assigned policies, list of users who have access
   - `src/pages/DoorsPage.tsx`

4. **FR-009: Controllers CRUD**
   - `src/components/controllers/ControllerList.tsx` -- searchable, sortable, paginated
   - `src/components/controllers/ControllerForm.tsx` -- modal form; name, location
   - `src/pages/ControllersPage.tsx`

5. **FR-010: Policies CRUD**
   - `src/components/policies/PolicyList.tsx` -- searchable, sortable, paginated
   - `src/components/policies/PolicyForm.tsx` -- modal form; name, description, operator (AND/OR toggle), door assignment (multi-select checkboxes)
   - `src/components/policies/RuleBuilder.tsx` -- add/remove rules; each rule: attribute selector, operator selector, value input (text for ==,!=,>=,<=; comma-separated for IN/NOT IN)
   - `src/pages/PoliciesPage.tsx`

**Acceptance Criteria:**
- All 7 sidebar nav items navigate to correct pages
- All CRUD operations work and persist to sessionStorage
- Lists are searchable, sortable, paginated at 25/page
- Forms have inline validation
- Toast notifications fire on CRUD operations
- User profile shows accessible doors
- Door profile shows users with access

---

### frontend-coder-3

**Role:** Dashboard, Common Components, Access Testing & Matrix

**FRs:** FR-006 [M], FR-011 [M], FR-012 [L], FR-014 [M]
**Points:** 10

**IMPORTANT:** This coder writes code that imports from `src/types/index.ts`, `src/store/useStore.ts`, `src/engine/evaluateAccess.ts` (built by coder-1). Write code assuming those contracts are fulfilled.

**Tasks (in order):**

1. **FR-014: Common Reusable Components** (`src/components/common/`)
   - `SearchInput.tsx` -- debounced text input with search icon
   - `Pagination.tsx` -- page controls, 25 per page
   - `Badge.tsx` -- colored badges for clearance levels, departments
   - `Modal.tsx` -- overlay modal with close button, dark themed
   - `VirtualList.tsx` -- wrapper around @tanstack/react-virtual useVirtualizer

2. **FR-006: Dashboard**
   - `src/components/dashboard/SummaryWidgets.tsx` -- cards showing counts: users, doors, controllers, policies
   - `src/components/dashboard/RecentTests.tsx` -- last 5 access test results with grant/deny status
   - `src/pages/DashboardPage.tsx`

3. **FR-011: Access Test Panel**
   - `src/components/test/AccessTestPanel.tsx` -- user dropdown, door dropdown, "Test Access" button
   - `src/components/test/PolicyBreakdown.tsx` -- step-by-step display: each policy, each rule, pass/fail, matched policy highlight
   - `src/pages/TestAccessPage.tsx`
   - Stores test results in session for dashboard display

4. **FR-012: Access Matrix**
   - `src/components/matrix/AccessMatrix.tsx` -- virtualised table; rows=users, cols=doors; green check/red X; click cell for breakdown modal
   - `src/pages/AccessMatrixPage.tsx`
   - Must use @tanstack/react-virtual for row virtualisation
   - Must handle 100k users without freezing

**Acceptance Criteria:**
- Dashboard shows correct entity counts and recent test results
- Access test panel correctly evaluates and displays results
- Policy breakdown shows per-policy, per-rule results with reasons
- Access matrix renders with virtualised rows
- Clicking a matrix cell opens detailed breakdown
- Common components are reusable and dark-themed

---

## Stage 4: QA & Review Agents

### Tier 1 (parallel, after all coders complete)

**chaos-tester:** Test edge cases -- empty policies, users with no department, doors with no policies, 0 rules, custom attributes, clearance boundary conditions.

**security-qa:** Review for XSS in user inputs, sessionStorage injection, prototype pollution in custom attributes, unsafe eval/innerHTML usage.

**traceability-reporter:** Verify all 14 FRs are implemented and traceable in code. Check `// Verifies: FR-XXX` comments in tests.

**visual-playwright:** Validate all 7 nav sections render, dark theme is consistent, forms open/close, CRUD operations work visually.

**qa-review-and-tests:** Write unit tests for `evaluateAccess` engine, store hooks, test data generator. Integration tests for CRUD flows.

### Tier 2 (sequential, after Tier 1)

**design-critic:** Audit dark theme consistency, spacing, typography, responsive layout, security system aesthetic.

**integration-reviewer:** Smoke test full flow: generate test data -> navigate all sections -> test access -> verify matrix -> check profiles.

## Merge Strategy

Given RISK_LEVEL: high (40+ new files, complex evaluation logic, full CRUD for 4 entities):

1. Merge frontend-coder-1 first (foundation: types, store, engine)
2. Merge frontend-coder-2 second (app shell, entity pages)
3. Merge frontend-coder-3 last (dashboard, test panel, matrix)
4. Run full integration test after all merges
5. Address any QA feedback with targeted coder re-runs (max 2 iterations)

## Definition of Done

- [ ] `npm run dev` starts with no errors
- [ ] All 7 nav sections render
- [ ] Test data generator populates all entities
- [ ] Access test panel correctly evaluates policies
- [ ] Access matrix renders without freezing
- [ ] `npm run build` succeeds with no TypeScript errors
- [ ] All CRUD operations work with sessionStorage persistence
- [ ] Dark theme is consistent across all views
