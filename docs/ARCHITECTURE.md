# Frontend Architecture & Maintenance Guide

> **Audience:** AI agents and human engineers who will modify, extend, or
> debug this codebase. Optimized for AI long-term understanding — every
> convention, file purpose, and recipe is documented explicitly.

---

## 1. Project Overview

This is the frontend of a Cargo Tracking System. It is a Next.js 16 (App
Router) + TypeScript single-page app that consumes the Express backend.

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js 16.2.9 | Latest stable; App Router; React 19 |
| Language | TypeScript (strict) | Type safety end-to-end |
| Styling | Tailwind CSS + shadcn/ui | Utility-first + ready-made primitives |
| UI primitives | Radix UI (`@radix-ui/react-*`) | Accessible behavior, unstyled |
| Server state | TanStack React Query v5 | Cache, mutations, invalidation |
| Client state | localStorage + React hooks | Auth tokens, user object |
| API client | Axios (with response interceptor for refresh tokens) | Familiar + easy interceptors |
| Forms | React Hook Form + Yup resolver | Type-safe, schema-driven |
| Charts | Recharts | Composable, declarative |
| Icons | lucide-react | Tree-shakable SVG icons |
| Fonts | Inter + Plus Jakarta Sans (next/font/google) | Self-hosted, no FOIT |

---

## 2. Folder Structure

```
cargo-tracking-frontend/
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── layout.tsx             # Root layout: fonts, providers
│   │   ├── page.tsx               # Landing page (/)
│   │   ├── globals.css            # Tailwind directives + CSS variables (theme)
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx      # Customer self-registration
│   │   ├── track/page.tsx         # Public tracking (no auth)
│   │   ├── admin/                 # Admin / Staff area
│   │   │   ├── layout.tsx         # ProtectedRoute + sidebar
│   │   │   ├── page.tsx           # Dashboard
│   │   │   ├── cargo/             # Cargo CRUD + status update
│   │   │   ├── users/             # Users CRUD + permissions
│   │   │   └── permissions/       # Permission catalog
│   │   └── customer/              # Customer area
│   │       ├── layout.tsx
│   │       ├── page.tsx           # Dashboard
│   │       ├── cargo/             # My cargo list + detail
│   │       └── profile/page.tsx
│   ├── components/
│   │   ├── Providers.tsx          # React Query + Toast providers
│   │   ├── ui/                    # shadcn primitives (Button, Card, Input, ...)
│   │   ├── auth/                  # ProtectedRoute, PermissionGuard
│   │   ├── layout/                # AdminSidebar, CustomerSidebar, MobileAdminNav
│   │   ├── common/                # Reusable: DataTable, FilterBar, MultiSelect, FormInput, ...
│   │   ├── charts/                # StatusPieChart, MovementLineChart
│   │   └── cargo/                 # CargoStatusBadge, LocationButton
│   ├── api/                       # React Query hooks per resource
│   │   ├── auth.ts                # useLogin, useRegisterCustomer, useMe, useLogout
│   │   ├── cargo.ts               # useAllCargo, useCargoById, useCreateStatusUpdate, useDashboardStats
│   │   ├── users.ts               # useAllUsers, useCreateUser, useUpdateUser, useAllPermissions
│   │   └── customer.ts            # useCustomerProfile, useCustomerCargo
│   ├── hooks/
│   │   └── useFilterSearchParams.ts   # URL-bound filter state
│   ├── lib/
│   │   ├── api.ts                 # Axios instance + refresh-token interceptor
│   │   ├── auth.ts                # Token / user storage helpers
│   │   ├── types.ts               # Shared TypeScript types
│   │   ├── cargo-constants.ts     # Status labels / colors
│   │   └── utils.ts               # cn(), formatDate(), formatDateTime()
│   └── validations/               # Yup schemas (mirror of backend)
│       ├── auth.ts
│       ├── cargo.ts
│       ├── user.ts
│       └── permission.ts
├── public/
├── .env.example                   # NEXT_PUBLIC_API_URL template
├── tailwind.config.js             # Theme tokens + custom utilities
├── postcss.config.js
├── next.config.js
├── tsconfig.json                  # Path alias: @/* → src/*
└── package.json
```

**Path alias:** `tsconfig.json` defines `@/*` → `src/*`. Always import via
the alias, not relative paths beyond one level.

---

## 3. Theming & Styling

### 3.1 Tokens

`src/app/globals.css` defines HSL CSS variables for light + dark mode:

- `--background`, `--foreground`
- `--primary`, `--primary-foreground` (indigo)
- `--secondary`, `--muted`, `--accent`
- `--destructive`, `--success`, `--warning`, `--info`
- `--border`, `--input`, `--ring`, `--radius`

Tailwind (`tailwind.config.js`) maps these to `bg-primary`, `text-foreground`,
etc. To re-skin the app, edit the CSS variables — no need to touch Tailwind
config.

### 3.2 Brand utilities

`globals.css` provides:

- `.bg-brand-gradient` — indigo → violet → pink linear gradient
- `.bg-soft-gradient` — pale version for icon backdrops
- `.text-brand-gradient` — gradient text fill
- `.shadow-soft`, `.shadow-elevated` — depth tokens

### 3.3 Fonts

Loaded via `next/font/google` in `src/app/layout.tsx`:

- `Inter` → `font-sans` (body)
- `Plus Jakarta Sans` → `font-display` (headings)

Use `<h1>` for auto-display, or `className="font-display"` to opt-in.

---

## 4. State Management Strategy

| Kind of state | Where it lives |
|---|---|
| Auth (tokens, user object) | `localStorage` via `src/lib/auth.ts` |
| Server state (cargo, users, stats) | TanStack React Query, keyed by URL params |
| Form state | React Hook Form |
| Filter state | URL search params via `useFilterSearchParams` |
| UI-only state (open dialogs, tabs) | React `useState` |
| Toasts | `ToastProvider` context (`src/components/ui/toaster.tsx`) |

**No global Redux/Zustand needed.** If a feature requires cross-page state,
prefer React Query cache or URL params.

---

## 5. Authentication Flow

### 5.1 Login / Register

1. `useLogin` / `useRegisterCustomer` mutation fires.
2. On success, server returns `{ accessToken, refreshToken, user }`.
3. Tokens are persisted via `setToken` / `setRefreshToken` / `setStoredUser`
   (`src/lib/auth.ts`).
4. Router redirects to `getHomePathForRole(user.role)`.

### 5.2 Axios refresh interceptor

`src/lib/api.ts` installs a response interceptor:

1. On `401` (and not a public route or the refresh endpoint itself), check
   for a `refreshToken`.
2. If one is missing, force-logout and redirect.
3. If multiple requests 401 at once, queue them — only **one** refresh fires.
4. On refresh success, store the new pair and retry every queued request.
5. On refresh failure, force-logout.

The interceptor reads `getRefreshToken()` from `localStorage`; you do **not**
need to pass the refresh token manually.

### 5.3 Logout

`useLogout()` (in `src/api/auth.ts`) calls `POST /api/auth/logout` to revoke
the refresh token server-side, then clears local state and redirects to
`/login`.

---

## 6. Route Protection

Two reusable guards in `src/components/auth/`:

- **`<ProtectedRoute allowedRoles={...}>`** — wraps a layout to require auth
  + role. Used in `app/admin/layout.tsx` and `app/customer/layout.tsx`.
- **`<PermissionGuard permission="...">`** — hides UI if the user lacks the
  permission. Admin role bypasses all checks. Used for buttons/links.

Both check `getStoredUser()` from `localStorage` first (synchronous), then
optionally verify with `useMe()` against the server.

---

## 7. Data Fetching Pattern

Every backend interaction goes through a React Query hook in `src/api/*.ts`.
Hooks accept a `filters` object whose contents are JSON-serialized into the
query key — changes automatically refetch.

Example:
```ts
const { data, isLoading } = useAllCargo({
  status: ["PENDING", "DELIVERED"],
  search: "CT-DEMO",
});
// → GET /cargo?status=PENDING,DELIVERED&search=CT-DEMO
```

Adding a new endpoint:
1. Define the resource function in `src/api/<resource>.ts`:
   ```ts
   export function useNewThing() {
     return useQuery({
       queryKey: ["new-thing"],
       queryFn: async () => {
         const res = await api.get<ApiResponse<X>>("/new-thing");
         return res.data.data;
       },
     });
   }
   ```
2. Call it from the page component.
3. Render `<LoadingSpinner />` while `isLoading`, `<ErrorMessage onRetry={refetch} />`
   while `isError`, otherwise the data view.

---

## 8. Filtering with URL Search Params

`src/hooks/useFilterSearchParams.ts` binds any object of filter values to the
URL. Use it on every list page so filters survive reload and are shareable.

```ts
const { values, setValues, clearAll } = useFilterSearchParams<{
  status: string[];
  search: string;
}>({ status: [], search: "" });

// Read: values.status, values.search
// Write: setValues({ status: ["PENDING"] })
// Reset: clearAll()
```

The backend already understands comma-separated `status` / `role` query
params, so `setValues({ status: ["PENDING", "DELIVERED"] })` produces
`?status=PENDING,DELIVERED` which is forwarded to the API.

`<FilterBar>` in `src/components/common/FilterBar.tsx` is a ready-made UI for
search + multi-select filters that hooks into this state.

---

## 9. Forms

Pattern: React Hook Form + Yup resolver.

```tsx
const { register, handleSubmit, formState: { errors }, setError } = useForm<X>({
  resolver: yupResolver(xSchema),
  defaultValues: {...},
});

const mutation = useCreateThing();

const onSubmit = async (data: X) => {
  try {
    await mutation.mutateAsync(payload);
    toast("success", "Saved");
    router.push("/list");
  } catch (e) {
    // surface server-side validation errors onto form fields
    Object.entries(getValidationErrors(e)).forEach(([field, msgs]) =>
      setError(field as keyof X, { message: msgs[0] })
    );
    setServerError(getApiErrorMessage(e));
  }
};
```

Use the `FormInput`, `FormTextarea`, `FormSelect`, `FormCheckbox` wrappers
from `src/components/common/` — they all wire `aria-invalid`, label, and
error display consistently.

---

## 10. Dashboard Charts & Period Filter

- `src/components/charts/StatusPieChart.tsx` — pie chart of cargo by status
- `src/components/charts/MovementLineChart.tsx` — area chart for daily / weekly
  / monthly movements

Both consume `useDashboardStats(period)` which forwards the period as
`?period=` to the backend. The dashboard page (admin + customer) renders a
`<select>` that writes `?range=<period>` into the URL — every summary card
on the dashboard is a `<Link>` to `/admin/cargo?range=<period>&status=...`,
so clicking a card takes the user to a **pre-filtered** list page.

---

## 11. Sidebar Layout

- Desktop (`md:` and up): sidebar is `sticky top-0 h-screen` so the logout
  button is **always visible** regardless of how long the page scrolls.
- Mobile: top bar with a `Menu` toggle that reveals nav links.

The footer's user info + logout button is `shrink-0` and lives outside the
scrollable nav region — guaranteed visible on every screen size ≥ `md`.

---

## 12. Data-testid Conventions

Every interactive UI element that an automated test (or an AI agent) might
want to target has a `data-testid` attribute. Convention:

| Element | testId |
|---|---|
| Sidebar (root) | `admin-sidebar` / `customer-sidebar` |
| Sidebar nav items | `nav-dashboard`, `nav-cargo`, `nav-users`, `nav-permissions`, `nav-profile` |
| Logout button | `sidebar-logout-button` |
| Sidebar user name | `sidebar-user-name` |
| Sidebar user email | `sidebar-user-email` |
| Dashboard period select | `period-select` |
| Chart period tabs | `chart-tab-daily`, `chart-tab-weekly`, `chart-tab-monthly` |
| Cargo list filter bar | `cargo-filter-bar`, `cargo-filter-bar-search`, `cargo-filter-bar-status`, `cargo-filter-bar-clear` |
| Cargo row | `cargo-row-<id>-tracking`, `cargo-row-<id>-view` |
| Dashboard summary cards container | `dashboard-summary-cards`, `cargo-summary-cards`, `users-summary-cards`, `customer-summary-cards` |
| Login form / submit | `login-form`, `login-submit` |
| Register form / submit | `register-form`, `register-submit` |
| Track form / submit | `track-form`, `track-submit` |

When you add a new interactive element, give it a `data-testid` named after
its semantic role + context.

---

## 13. Adding a New Page (Recipe)

1. **Decide where it lives:**
   - Public → `src/app/<slug>/page.tsx`
   - Authenticated → inside `src/app/admin/` or `src/app/customer/`
2. **Create the page** — a default-exported React component.
3. **If authenticated, wrap** in `<ProtectedRoute>` (or add to an existing
   layout that already wraps).
4. **If it needs a sidebar nav entry**, edit the relevant `Sidebar.tsx` and
   add a `navItems` entry with a `testId`.
5. **Use React Query hooks** from `src/api/`. If you need a new endpoint,
   add a hook there first.
6. **Use the existing primitives**: `Card`, `DataTable`, `FilterBar`,
   `FormInput`, etc. Don't reinvent.
7. **Add `data-testid`** to anything an automation script would target.
8. **Run `npm run build`** to verify type-safety + static generation.

---

## 14. Adding a New shadcn Primitive

The `src/components/ui/` directory mirrors shadcn's source. To add a new one:

1. Check [ui.shadcn.com](https://ui.shadcn.com) for the canonical component
   source.
2. Save it under `src/components/ui/<name>.tsx`.
3. Use Radix primitives for behavior (already in `dependencies`).
4. Export from the file (default-export or named, matching shadcn convention).
5. If it's interactive and used in lists, wrap it in `<Form*>` helpers under
   `src/components/common/`.

---

## 15. Common Gotchas

- **Next.js 16 + React 19**: dynamic route params in **client components** still
  come from `useParams()` (unchanged from 15+). If you ever add a server
  component that reads `params`, it must `await` it (Next 16 made params async).
- **Turbopack**: builds use Turbopack (`▲ Next.js 16.2.9 (Turbopack)`). Some
  patterns (e.g. deeply nested dynamic imports) can occasionally surprise it —
  if a build fails mysteriously, run `rm -rf .next && npm run build`.
- **`data-testid` hygiene**: keep them short and stable. Don't use random
  suffixes that change every render — they're for selectors, not keys.
- **Form errors**: backend Yup errors come back as `{ field: [msg] }`. The
  helper `getValidationErrors(error)` parses them so you can pipe into
  `setError(field, { message })`.
- **Auth bounce**: `useMe` is enabled only when a token is in `localStorage`.
  Don't gate UI on `useMe` data alone — always check `getStoredUser()` for the
  synchronous boot path to avoid a flash of unauthenticated UI.

---

## 16. Testing locally

```bash
# 1. Backend must be running (see ../cargo-tracking-backend/docs/ARCHITECTURE.md)
cd ../cargo-tracking-backend && npm run dev &

# 2. Frontend
cp .env.example .env.local
npm install
npm run dev
# → http://localhost:3000
```

Default login (created by backend seed):
- Admin: `admin@example.com` / `Admin@12345`
- Staff: `staff@example.com` / `Staff@12345`
- Customer: `customer@example.com` / `Customer@12345`

---

## 17. File-by-file responsibilities (cheat sheet)

| File | What it does |
|---|---|
| `src/app/layout.tsx` | Root layout — fonts + Providers wrap the app |
| `src/app/page.tsx` | Landing page (marketing) |
| `src/components/Providers.tsx` | React Query + Toast contexts |
| `src/lib/api.ts` | Axios instance + refresh-token interceptor |
| `src/lib/auth.ts` | localStorage helpers for tokens + user |
| `src/lib/types.ts` | All shared TS types (mirror backend shapes) |
| `src/lib/cargo-constants.ts` | Status labels + colors |
| `src/components/auth/ProtectedRoute.tsx` | Role-gated route wrapper |
| `src/components/auth/PermissionGuard.tsx` | Permission-gated UI element |
| `src/components/layout/{Admin,Customer}Sidebar.tsx` | Sticky sidebars |
| `src/components/common/DataTable.tsx` | Generic table with sticky col + pagination |
| `src/components/common/FilterBar.tsx` | Search + multi-select filter row |
| `src/components/common/MultiSelect.tsx` | shadcn-style combobox with chips |
| `src/components/charts/*.tsx` | Recharts wrappers |
| `src/components/cargo/CargoStatusBadge.tsx` | Status pill |
| `src/components/cargo/LocationButton.tsx` | Browser Geolocation button |
| `src/hooks/useFilterSearchParams.ts` | URL-bound filter state |
| `src/api/*.ts` | React Query hooks — the only place that touches `api` |
| `src/validations/*.ts` | Yup schemas — mirror of backend validators |

---

## 18. Hydration & SSR Safety (IMPORTANT)

Next.js App Router renders every client component **once on the server** and
**once on the client**. If those two renders produce different text/HTML,
React throws a hydration mismatch warning and re-renders the tree on the
client. Common causes:

- Reading `localStorage` / `window` during render
- `Date.now()`, `Math.random()`, `new Date()` in render
- Locale-dependent formatting (`toLocaleString()` with different defaults)

### The fix: `useMounted`

We provide `src/hooks/useMounted.ts` — a hook that returns `false` during SSR
and the very first client render, then `true` after the first effect runs.

```tsx
import { useMounted } from "@/hooks/useMounted";

const mounted = useMounted();
const stored = mounted ? getStoredUser() : null;
```

**Rule:** every place that reads `localStorage` (or any browser-only value)
during render **must** be gated by `useMounted()`. The following files already
follow this convention:

- `src/components/auth/ProtectedRoute.tsx`
- `src/components/auth/PermissionGuard.tsx`
- `src/components/layout/AdminSidebar.tsx`
- `src/components/layout/CustomerSidebar.tsx`
- `src/components/layout/MobileAdminNav.tsx`
- `src/app/admin/page.tsx`
- `src/app/admin/users/[id]/page.tsx`

### What NOT to do

- ❌ `const user = typeof window !== "undefined" ? getStoredUser() : null;`
  (server returns `null`, client returns user → mismatch)
- ❌ Calling `Math.random()` during render for anything user-visible
- ❌ Calling `new Date().getFullYear()` directly in JSX (use a constant or gate with `useMounted`)
- ❌ `toLocaleString()` without an explicit locale argument

### What IS allowed

- ✅ Reading `localStorage` inside event handlers (`onClick`, `useEffect`, axios interceptors)
- ✅ `useMounted()` gating everywhere else
- ✅ A small list of static, pre-computed values for things like copyright years

---

## 19. Rules of Hooks (IMPORTANT)

Every React hook (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`,
`useContext`, plus any custom `useFoo(...)` such as `useMounted`,
`useFilterSearchParams`, `useAllCargo`, etc.) must be called:

1. **At the top level** of the component (not inside loops, conditions, or
   nested functions).
2. **Before any conditional `return`** statement in the component body.

```tsx
// ✅ CORRECT - all hooks first, then early returns, then JSX
export default function AdminDashboard() {
  const mounted = useMounted();
  const { data: cargo } = useAllCargo();
  const recentCargo = useMemo(() => [...(cargo ?? [])].slice(0, 5), [cargo]);

  if (cargo == null) return <LoadingSpinner />;

  return <div>{/* ... */}</div>;
}

// ❌ WRONG - hook called after a return
export default function AdminDashboard() {
  const { data: cargo } = useAllCargo();
  if (cargo == null) return <LoadingSpinner />;
  const recentCargo = useMemo(() => cargo.slice(0, 5), [cargo]);   // ❌
  return <div>{/* ... */}</div>;
}
```

### Why

React tracks hooks by **call order**. If a hook is skipped on one render
(early return) but called on another, React throws
`Rendered more hooks than during the previous render.` and the component
crashes.

### Recipe: "I want to compute something from the data, but it's only used
after the loading guard."

Hoist the hook to the top, and guard the value:

```tsx
const recentCargo = useMemo(() => (cargo ? [...cargo].slice(0, 5) : []), [cargo]);

if (cargoLoading) return <LoadingSpinner />;
// ...now you can safely use `recentCargo`
```

### Audit

The repo includes a quick auditor you can rerun after every change:

```bash
python3 docs/check-rules-of-hooks.py
```

It scans `src/app/**` and `src/components/**` for hook calls that appear
after an outer-body `return` and prints every offender with file:line.

---

## 20. Recent Additions (Changelog)

### Settings page
- `/admin/settings` and `/customer/settings` — profile, dark-mode toggle, logout.
- Dark mode is functional: `ThemeProvider` writes `.dark` class on `<html>`
  and persists the choice in `localStorage` (`cargo_theme`). Works in SSR
  without hydration mismatch thanks to `useMounted`.
- Logout button on the settings page goes through the proper
  `useLogout` mutation hook (revokes refresh token server-side).

### Collapsible sidebar
- Desktop sidebar collapses to icon-only (`w-16`) via a chevron toggle.
- Collapse state persists in `localStorage` (`cargo_sidebar_collapsed`).
- On mobile (`<md`), the nav moves into a slide-in sheet triggered by
  a hamburger button in the top bar. Auto-closes on route change.
- The user info + logout button are ALWAYS visible at the bottom of the
  sidebar (in collapsed mode, only the logout icon shows).

### Editable cargo only when PENDING
- Backend `PATCH /api/cargo/:id` returns 400 if `currentStatus !== "PENDING"`.
- Frontend `/admin/cargo/[id]` page only shows the Edit button when status
  is PENDING. The dedicated `/admin/cargo/[id]/edit` route also blocks
  editing for non-pending cargo with a friendly message.

### New cargo fields
- `trackingNumber` is **required** on creation.
- `receiverEmail` is **optional**.
- `receiverContact` (optional phone / alternative contact) is **new**.
- `entryDate` (optional, defaults to today) is **new** with a multi-select
  filter on the list page (Today / This Week / Last Week / This Month /
  Last Month / Last 30 Days / All Time).

### New user field: `contact`
- Required when role is STAFF or CUSTOMER (enforced in Yup schema and in
  the controller's defense-in-depth check).

### Skeleton loaders
- `Skeleton`, `SkeletonCard`, `SkeletonTable`, `SkeletonStatsGrid`,
  `SkeletonDetailPage` exported from `src/components/ui/skeleton.tsx`.
- The standalone `LoadingSpinner` / `FullPageLoader` are kept for small
  in-button states, but every list page / detail page now uses skeletons
  while data is loading.

### Debounced search
- `useDebouncedValue<T>(value, delay = 300)` in `src/hooks/useDebouncedValue.ts`.
- All three list pages (admin/cargo, admin/users, customer/cargo) sync
  their input → URL → API through this hook so we don't fire a network
  request on every keystroke.

### Pending status chip
- Orange (`bg-orange-500`) text on a `warning`-variant Badge so the
  pending cargo pops out visually.

### data-testid additions
- New test ids for: `sidebar-collapse-button`, `mobile-menu-button`,
  `mobile-sheet-close`, `cargo-edit-button`, `cargo-update-status-button`,
  `settings-logout-button`, `theme-light-button`, `theme-dark-button`,
  `skeleton-table`, `skeleton-stats-grid`, `dashboard-loading`,
  `customer-dashboard-loading`, `status-badge-<STATUS>`, etc.
