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
