# Project Files Reference

## Project Root
- `package.json` - Dependencies + scripts (dev, build, test, coverage, prepare:msw)
- `tsconfig.json` - TypeScript strict config
- `next.config.js` - Next.js config
- `vitest.config.ts` - Vitest + coverage config
- `Dockerfile` - Multi-stage build (Node + Nginx)
- `docker-compose.yml` - Docker Compose (frontend service)
- `submission.json` - Evaluation commands (setup, test, lint, verify)
- `.env.example` - Environment variables template
- `README.md` - Full documentation with features and setup
- `QUICK_START.md` - Fast startup guide with test accounts
- `COMPLETION_CHECKLIST.md` - Detailed requirement mapping
- `verify.sh` - Bash verification script for project structure

## Source: src/

### api/
- `client.ts` - Axios instance with token + tenant interceptors, 401 handling

### api/msw/
- `handlers.ts` - MSW mock backend handlers:
  - `POST /api/auth/login` - JWT auth
  - `GET /api/tenants` - List tenants (filtered by user access)
  - `GET /api/tenants/:tenantId/users` - Paginated users per tenant
  - `POST /api/tenants/:tenantId/users` - Invite user
  - `PUT /api/tenants/:tenantId/users/:userId` - Update user role
  - `DELETE /api/tenants/:tenantId/users/:userId` - Remove user
  - `GET /api/projects` - Paginated projects (X-Tenant-Id scoped)
  - `POST /api/projects` - Create project
  - `GET /api/audit` - Paginated audit logs (read-only)
  - `GET /api/tenants/:tenantId/settings` - Get tenant settings
  - `PUT /api/tenants/:tenantId/settings` - Update settings

### mocks/
- `browser.ts` - MSW worker initialization
- `startWorker.tsx` - Client-side MSW starter (dynamic import)

### config/
- `permissions.ts` - Permission matrix, role definitions, SUPER_ADMIN constant

### hooks/
- `usePermissions.ts` - Hook to evaluate permissions (hasPermission, getRoleForActiveTenant)
- `useInactivity.ts` - Hook for inactivity auto-logout (30 min default)

### store/
- `auth.ts` - Zustand auth store (token, user, activeTenantId, logout, localStorage sync)

### utils/
- `auth.ts` - Utilities: decodeToken, isTokenExpired, getPaginationMeta

### components/
- `RequirePermission.tsx` - UI guard (show/hide elements by permission)
- `ProtectedRoute.tsx` - Route guard (redirect unauthorized)
- `FocusTrap.tsx` - Accessibility: focus trap + keyboard escape + Tab cycling
- `TenantWatcher.tsx` - Cache invalidation on tenant switch
- `AuthInitializer.tsx` - Init auth state from localStorage, enable inactivity

### app/ (Next.js 14 App Router)
- `layout.tsx` - Root layout (React Query provider, MSW starter, auth initializer)
- `page.tsx` - Home page (redirect to /login or /dashboard)

### app/login/
- `page.tsx` - Login page (email input, submit to MSW /api/auth/login, tenant selection or dashboard redirect)

### app/dashboard/
- `layout.tsx` - Dashboard shell (nav with links, tenant display, logout button)
- `page.tsx` - Dashboard home (welcome message)

### app/dashboard/users/
- `page.tsx` - User management:
  - Table of users in active tenant (paginated, 10 per page)
  - Invite form (Zod: email, role)
  - Prev/Next pagination
  - RequirePermission guard on invite form

### app/dashboard/projects/
- `page.tsx` - Projects CRUD:
  - Table of projects (paginated, 10 per page)
  - Create form (Zod: name 1-100 chars)
  - Optimistic updates (cancel on error)
  - RequirePermission guard on create form
  - Prev/Next pagination

### app/dashboard/audit/
- `page.tsx` - Audit log (read-only):
  - Table of tenant-specific events (paginated, 15 per page)
  - Timestamp + message columns
  - ARIA labels, aria-live for updates
  - No edit/delete controls

### app/dashboard/settings/
- `page.tsx` - Tenant settings (Tenant Admin only):
  - ProtectedRoute + RequirePermission guards
  - Form: name (1-100), color (hex)
  - Zod validation
  - Dynamic CSS theme application on save

### app/dashboard/select-tenant/
- `page.tsx` - Tenant selection:
  - List of user's available tenants
  - Click to select, sets activeTenantId + redirects to dashboard

## Tests: tests/

- `rbac.test.ts` - RBAC permission matrix validation
- `usePermissions.test.ts` - usePermissions hook with multiple roles
- `authStore.test.ts` - Auth Zustand store (localStorage sync, logout)
- `permissionMatrix.test.ts` - Permission hierarchy validation
- `validation.test.ts` - Zod schemas (invite, project, settings)
- `authUtils.test.ts` - Token decode, expiry, pagination utilities
- `RequirePermission.test.tsx` - RequirePermission component rendering
- `ProtectedRoute.test.tsx` - ProtectedRoute behavior
- `FocusTrap.test.tsx` - FocusTrap accessibility
- `projects.test.tsx` - Projects page smoke test
- `integration.test.ts` - Full RBAC + tenant flow simulation

## Public

- `mockServiceWorker.js` - Generated MSW worker (run `npm run prepare:msw`)

---

**Total Files: 60+**
- Source files: 30+
- Test files: 11
- Config files: 8
- Documentation files: 4

---

## File Dependencies (Simplified)

```
login/page.tsx
  ├── useAuthStore (store/auth.ts)
  └── api/client.ts (MSW: POST /api/auth/login)

dashboard/layout.tsx
  ├── useAuthStore (store/auth.ts)
  ├── TenantWatcher (components/)
  └── useInactivity (hooks/)

users/page.tsx
  ├── useQuery (React Query)
  ├── useForm + Zod (validation)
  ├── RequirePermission (components/)
  └── api/client.ts  (MSW: GET/POST users)

projects/page.tsx
  ├── useQuery, useMutation (React Query)
  ├── useForm + Zod (validation)
  ├── RequirePermission (components/)
  └── api/client.ts (MSW: GET/POST projects)

settings/page.tsx
  ├── ProtectedRoute + RequirePermission (components/)
  ├── useForm + Zod (validation)
  └── api/client.ts (MSW: GET/PUT settings)

usePermissions.ts
  ├── useAuthStore (store/auth.ts)
  └── RolePermissions (config/permissions.ts)

AuthInitializer.tsx
  ├── useAuthStore (store/auth.ts)
  ├── useInactivity (hooks/)
  └── localStorage
```

---

See README.md and COMPLETION_CHECKLIST.md for full project overview.
