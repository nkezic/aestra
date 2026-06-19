# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server (Vite HMR)
npm run build     # tsc type-check + Vite production build
npm run lint      # ESLint over all TS/TSX files
npm run preview   # preview production build locally
```

No test runner is configured yet.

## Tech Stack

- **React 19** + **TypeScript 6** via **Vite 8**
- **Firebase** — backend (Firestore, Auth, Storage as needed)
- Entry: `index.html` → `src/main.tsx` → `src/App.tsx`
- JSX transform: `react-jsx` (no React import needed in components)

## Architecture

### State
- **Zustand** — global state management (no Redux, no Context for global state)
- Store slices per domain; Zustand `persist` middleware for state that survives reload

### Data Layer
- Firebase SDK accessed through service modules in `src/services/` — components never call Firebase directly
- One service file per domain (e.g. `userService.ts`, `analyticsService.ts`)
- Firebase config initialized in `src/lib/firebase.ts`

### Auth Flow
- Firebase Auth via service wrapper; auth state exposed through a Zustand auth store
- Protected routes enforce auth/permission checks before rendering

### Component Layers
```
src/
├── components/
│   ├── custom/    # Domain features
│   ├── modals/    # Dialog components
│   ├── tables/    # Data tables
│   └── routing/   # ProtectedRoute
├── hooks/         # Custom hooks
├── models/        # TypeScript interfaces
├── pages/         # Route-level components
├── services/      # Firebase service layer
├── store/         # Zustand stores
└── lib/           # Firebase init and other third-party setup
```

## TypeScript

`tsconfig.app.json` enforces `noUnusedLocals`, `noUnusedParameters`, and `erasableSyntaxOnly`. All type errors block the build.

- No `any`, no unnecessary casting
- Use discriminated unions for API responses and state variants
- Type all component props explicitly — no implicit inference at boundaries
- Utility types (`Partial`, `Pick`, `Omit`) over duplicating interfaces

## Components

- Separate UI components from data-fetching logic — smart/container components fetch, dumb components render
- Keep components small and focused — if it needs scrolling to read, split it
- Prefer composition over prop drilling beyond 2 levels → lift to store

## Hooks

- Custom hooks encapsulate logic, not just state — name them for what they DO (`useFetchOrders`, not `useOrdersState`)
- `useMemo`/`useCallback` only when there's a measured re-render problem, not by default

## Naming

| Thing | Convention |
|-------|-----------|
| Components | PascalCase |
| Hooks | `useNoun` or `useVerbNoun` |
| Services | `nounService.ts` |
| Models/types | PascalCase interfaces in `src/models/` |

## No-comment default

Write no comments unless the WHY is non-obvious. Well-named functions and variables are documentation enough.

## ESLint

`eslint.config.js` covers `typescript-eslint`, `eslint-plugin-react-hooks`, and `eslint-plugin-react-refresh`.