# Frontend Coder Learnings

## 2026-03-31 - frontend-coder-2 run

### Project Setup
- Vite + React + TS template uses `@tailwindcss/vite` plugin (not PostCSS config)
- Tailwind v4 uses `@import "tailwindcss"` directive instead of `@tailwind base/components/utilities`
- The default Vite template creates `App.css`, `assets/` with logos — need to clean up when replacing

### Patterns Used
- SessionStorage-backed store hook factory via `createEntityHook<T>(storageKey)` — generic pattern that works for all entity types
- All list components follow same pattern: search, sortable columns, paginated at 25/page
- UserList uses @tanstack/react-virtual for virtualisation
- Delete confirmation via modal overlay pattern
- Inline form validation with error state per field

### Gotchas
- `crypto.randomUUID()` is available in browser (no polyfill needed)
- When coder-1 hasn't run yet, stub files for types/store/engine/toast are needed for compilation
- React Router nested routes need `/*` suffix on parent route for child routes to work

### File Ownership
- Coder-2 owns: layout (Sidebar, Header, Layout), all entity CRUD components, all pages, App.tsx, main.tsx, index.css
- Stubs created for coder-1 files (types, store, engine, toast, test data) — will be replaced at merge
- Placeholder pages created for coder-3 (Dashboard, TestAccess, AccessMatrix)

## 2026-03-31 - frontend-coder-1 run

### Improvements over coder-2 stubs
- Added cross-component sync via custom events (`abac-store-change`). Without this, two components using `useUsers()` would get stale state when one mutates.
- Added `CreateUser`, `CreateDoor`, `CreateController`, `CreatePolicy` utility types to `types/index.ts`
- Engine now handles edge case: AND policy with 0 rules = vacuously true, OR with 0 rules = false
- Engine clearance comparison includes validation via `isClearanceLevel()` guard
- Test data generator shuffles clearance indices so distribution isn't sequential
- Department distribution uses a weighted map instead of strict round-robin
- Toast now has dismiss button and icons (CheckCircle/XCircle from lucide-react)

### Logger
- `src/utils/logger.ts` provides structured JSON logging (replaces console.log)
- Linter reduced it to info/warn/error (no debug) — engine uses `log.info` for evaluation traces
- All store mutations and engine evaluations emit structured log entries

## 2026-03-31 - frontend-coder-3 run

### Discoveries
- Coder-2 had already created full implementations of all coder-3 owned components (common/, dashboard/, test/, matrix/) — not just stubs
- The `useStore.ts` file imported `log` from `../utils/logger` but the logger utility file was missing, causing build failure
- Created `src/utils/logger.ts` as a structured JSON logger to unblock the build

### Performance Fix
- Original AccessMatrix `useMemo` eagerly computed ALL user×door access in one pass — would freeze at 100k users
- Replaced with lazy per-row cache via `useAccessCache()` hook: only visible rows evaluate, results cached per snapshot key
- Cache invalidated when entity counts change (snapshot key pattern)

### Patterns
- Pages are thin wrappers: just a heading + the main component import
- All common components (Badge, Modal, Pagination, SearchInput, VirtualList) follow dark theme slate/zinc palette consistently
