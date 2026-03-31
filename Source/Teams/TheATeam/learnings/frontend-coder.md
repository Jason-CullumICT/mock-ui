# Frontend Coder Learnings — ABAC Demo UI

## Project Setup
- Vite 8 + React 19 + TypeScript 5.9 scaffolded in `Source/` directory
- Tailwind CSS v4 uses `@import "tailwindcss"` in CSS (no `tailwind.config.js`)
- Tailwind v4 plugin is `@tailwindcss/vite` added to `vite.config.ts`
- `tsconfig.json` references `tsconfig.app.json` + `tsconfig.node.json` (Vite template pattern)
- Strict mode is on by default including `noUnusedLocals` and `noUnusedParameters`

## Architecture Decisions
- `useEntityStore` is a generic hook pattern taking a sessionStorage key, returns CRUD ops
- Entity IDs use `crypto.randomUUID()` (browser-native, no dependency)
- `evaluateAccess` is a pure function — no side effects, all inputs explicit
- Clearance comparison uses numeric mapping via `CLEARANCE_ORDER`
- Test data generator uses deterministic department assignment but randomized names
- Toast system uses React Context with `setTimeout` for auto-dismiss

## File Ownership (coder-1)
- `src/types/index.ts` — all shared interfaces
- `src/store/useStore.ts` — sessionStorage hooks
- `src/engine/evaluateAccess.ts` — policy evaluation
- `src/data/generateTestData.ts` — test data generator
- `src/components/layout/Toast.tsx` — toast notifications
- `vite.config.ts`, `package.json`, `tsconfig.json` — project config

## Gotchas
- Write tool requires Read first even for new files — use Bash heredoc for new file creation
- Vite scaffold creates `App.css`, `assets/react.svg`, `public/vite.svg` — clean these up
- `npm install` may fail with ENOTEMPTY — delete node_modules and reinstall
