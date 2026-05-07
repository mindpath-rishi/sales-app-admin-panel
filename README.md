# dairygold-next-js

Next.js 15 App Router app with static export, React 19, TypeScript, Tailwind CSS, Ant Design, next-intl, Zustand, react-hook-form, and Axios. No SSR / no server components; suitable for static hosting.

## Run

- `npm run dev` — development
- `npm run build` — production build (outputs to `out/` for static export)
- `npm run start` — Next.js production server (not required when serving `out/` from backend)

## Folder structure

```
app/                    # Thin pages; compose providers and views
  layout.tsx            # Root layout: AntdRegistry, NextIntlClientProvider, ThemeProvider, AuthProvider, ToastInjector
  page.tsx              # Root: shows a simple protected home page or redirects to /login
  (auth)/login/page.tsx
  globals.css

core/                   # Cross-cutting infrastructure
  lib/api/              # axios.ts, interceptors.ts, endpoints.ts
  lib/i18n/             # config.ts
  locale/               # en.json
  styles/               # antd-theme.ts
  hooks/                # useTheme.tsx, useAuth.tsx
  providers/            # ThemeProvider, AuthProvider, ThemeSync, ToastInjector
  components/           # RouteGuard
  routing/              # HashRouter.tsx helper
  services/             # api.service, storage.service, toast.service
  utils/                # constants.ts

features/
  auth/                 # components (LoginForm), hooks (useLogin), services (auth.service)
  tenant/               # (removed) previously held tenant-related feature code

shared/
  components/           # Navbar, ThemeToggle, ConfirmationModal, NotFound
  types/                # tenant.ts
```

## Architecture ownership rules

Keep these rules strict to preserve static-first architecture and maintainability:

- `app/`:
  - Route entrypoints and segment wrappers only (`page.tsx`, `layout.tsx`, `loading.tsx`).
  - Keep files thin: compose feature components; avoid large business logic in route files.
- `features/`:
  - Domain modules only (`components`, `hooks`, `services`, `types`).
  - Report pages should live as feature content components (route files only compose them).
- `core/`:
  - Cross-cutting infrastructure only (providers, API client, auth/theme/storage/toast, constants).
- `shared/`:
  - Reusable feature-agnostic UI primitives (sidebar, navbar, generic modals, etc.).
- Static-first guardrails:
  - Keep `output: "export"` in Next config.
  - Do not add SSR-only patterns (API routes, server-only runtime dependencies) unless explicitly approved.
  - Prefer client-side API fetching through feature services for runtime data.

## Key files

- **API**: `core/lib/api/axios.ts`, `core/lib/api/interceptors.ts`, `core/lib/api/endpoints.ts`, `core/services/api.service.ts`
- **i18n**: `core/lib/i18n/config.ts`, `core/locale/en.json`
- **Theme**: `core/styles/antd-theme.ts`, `core/hooks/useTheme.tsx`, `core/providers/ThemeProvider.tsx`
- **Auth**: `core/providers/AuthProvider.tsx`, `core/hooks/useAuth.tsx`, `core/components/RouteGuard.tsx`
- **Shared UI**: `shared/components/Navbar/Navbar.tsx`, `shared/components/ThemeToggle/ThemeToggle.tsx`
- **Auth feature**: `features/auth/services/auth.service.ts`, `features/auth/hooks/useLogin.ts`, `features/auth/components/LoginForm.tsx`
- **Tenant feature**: (removed) previously included `features/tenant/*` and related shared types
- **Pages**: `app/layout.tsx`, `app/page.tsx`, `app/(auth)/login/page.tsx`, `app/(tenant)/tenant/list/page.tsx`

## Env

- `.env.development` and `.env.production` 
- Override with `.env.development.local` or `.env.production.local` for local-only changes (these are gitignored).

## Note

Tailwind CSS 3 is used so the build runs on Node 18. For Tailwind 4, use Node 20+ and switch to `@tailwindcss/postcss` and `tailwindcss@^4`.

## Static deployment with backend + PM2

1. Build frontend static files:
   - `npm run build`
2. Copy `out/` into your backend public/static folder.
3. Configure backend SPA fallback:
   - Keep `/api/*` handled by backend API routes.
   - For all non-API routes, return `index.html` from the copied `out/` folder.
4. Run backend with PM2 (frontend is served as static files by backend).

Example Express-style fallback:

```ts
app.use("/api", apiRouter);
app.use(express.static(path.join(__dirname, "public/out")));
app.get(/^\/(?!api).*/, (_req, res) => {
  res.sendFile(path.join(__dirname, "public/out/index.html"));
});
```
