# Requirements Analysis: ABAC Demo UI

## Verdict: APPROVED

This is a self-contained frontend-only application (React + Vite + Tailwind CSS + TypeScript) with no backend. All state lives in sessionStorage. The requirements are clear, complete, feasible, and testable.

## Functional Requirements

| ID | Description | Layer | Weight | Acceptance Criteria |
|----|-------------|-------|--------|---------------------|
| FR-001 | TypeScript type definitions for all entities (User, Door, Controller, Policy, Rule, AccessResult) | [frontend] | S | All interfaces defined in `src/types/index.ts`, compile with no errors |
| FR-002 | SessionStorage-backed store hooks for CRUD on all entity types | [frontend] | L | `useStore.ts` provides hooks for Users, Doors, Controllers, Policies; data persists on refresh, clears on tab close |
| FR-003 | Policy evaluation engine: `evaluateAccess(user, door, policies[])` | [frontend] | L | Pure function returns correct grant/deny with full breakdown; handles AND/OR operators, all comparison operators (==, !=, >=, <=, IN, NOT IN), clearance hierarchy |
| FR-004 | Test data generator with realistic data | [frontend] | M | Generates ~30 users (4 depts, correct clearance distribution), ~12 doors, 3 controllers, 5 policies; clears existing data; demonstrates grant+deny scenarios |
| FR-005 | App shell: sidebar navigation, header, layout, dark theme | [frontend] | M | Dark theme with slate/zinc palette; sidebar with 7 nav items; React Router navigation; professional security aesthetic |
| FR-006 | Dashboard page with summary widgets and recent tests | [frontend] | M | Shows entity counts; displays last 5 access test results from session; auto-updates on data changes |
| FR-007 | Users CRUD: list, create, edit, delete with profile view | [frontend] | L | Searchable, sortable, paginated (25/page) list; inline form validation; custom attributes as key/value pairs; profile shows accessible doors and granting policies; virtualised via @tanstack/react-virtual |
| FR-008 | Doors CRUD: list, create, edit, delete with profile view | [frontend] | M | Searchable, sortable, paginated list; profile shows assigned policies and users with access |
| FR-009 | Controllers CRUD: list, create, edit, delete | [frontend] | S | Searchable, sortable, paginated list; manages N doors relationship |
| FR-010 | Policies CRUD: list, create, edit, delete with rule builder | [frontend] | L | Policy form with name, description, AND/OR operator, door assignment; RuleBuilder for adding/removing attribute rules with operator/value fields |
| FR-011 | Access Test Panel | [frontend] | M | User and door dropdowns; evaluates on submit; shows GRANTED (green) or DENIED (red); step-by-step policy/rule breakdown; stores results in session for dashboard |
| FR-012 | Access Matrix view with virtualised rows | [frontend] | L | Rows=users, columns=doors; green tick/red cross cells; click cell for breakdown modal; @tanstack/react-virtual for 100k user support |
| FR-013 | Toast notification system | [frontend] | S | Success/error toasts for all CRUD operations; auto-dismiss |
| FR-014 | Common reusable components | [frontend] | M | SearchInput, Pagination, Badge, Modal, VirtualList wrapper |

## Scoping Plan

**All Frontend:** Total points = S(1)+L(4)+L(4)+M(2)+M(2)+M(2)+L(4)+M(2)+S(1)+L(4)+M(2)+L(4)+S(1)+M(2) = **35 points**

Since this is entirely frontend with no backend, and total points = 35 (13+), we need **3 frontend coders**.

However, since there is no backend at all (sessionStorage only), we repurpose backend-coder slots as additional frontend coders.

### Assignment

**frontend-coder-1: Core Infrastructure (12 pts)**
- FR-001 [S] - Type definitions (1 pt)
- FR-002 [L] - SessionStorage store hooks (4 pts)
- FR-003 [L] - Policy evaluation engine (4 pts)
- FR-004 [M] - Test data generator (2 pt)
- FR-013 [S] - Toast notifications (1 pt)

**frontend-coder-2: Entity CRUD Pages (12 pts)**
- FR-005 [M] - App shell, layout, sidebar, routing (2 pts)
- FR-007 [L] - Users CRUD + profile (4 pts)
- FR-008 [M] - Doors CRUD + profile (2 pts)
- FR-009 [S] - Controllers CRUD (1 pt)
- FR-010 [L] - Policies CRUD + rule builder (4 pts) -- Note: depends on FR-001 types

**frontend-coder-3: Dashboard, Testing & Matrix (11 pts)**
- FR-006 [M] - Dashboard page (2 pts)
- FR-011 [M] - Access Test Panel (2 pts)
- FR-012 [L] - Access Matrix with virtualisation (4 pts)
- FR-014 [M] - Common reusable components (2 pts) -- Note: build these first, others will use them

### Dependency Notes
- FR-001 (types) and FR-002 (store) MUST be built first by coder-1; coders 2 and 3 depend on them
- FR-014 (common components) should be built early by coder-3 so coders 1 and 2 can use them
- However since all coders run in parallel, each coder should define any shared components they need inline if the common versions aren't available, then consolidate during integration
