# Multi-Tenant Admin Dashboard (Production-Ready Scaffold)

A comprehensive, production-ready multi-tenant admin dashboard with Role-Based Access Control (RBAC), built with Next.js, React Query, Zustand, and MSW (Mock Service Worker).

## Features

### Core Features
- **Multi-Tenancy**: Strict data isolation per tenant; all API requests validated on both client and mock backend
- **Role-Based Access Control (RBAC)**: Four roles (Super Admin, Tenant Admin, Editor, Viewer) with permission matrix
- **Secure Authentication**: JWT-based login flow with token storage and 401 auto-redirect
- **Session Inactivity Timeout**: Auto-logout after 30 minutes of inactivity
- **Tenant Selection & Context**: Multi-tenant users select their active tenant; context persisted across reloads
- **Dynamic Theming**: Tenant admins can update organization name and primary brand color

### Modules
- **User Management**: Invite users, assign roles, view users per tenant (paginated)
- **Projects (Resource Management)**: Create, read projects with optimistic updates; pagination support
- **Audit Log**: Read-only activity log specific to tenant; pagination and accessibility features
- **Tenant Settings**: Update tenant name and primary color with real-time theme application

### Technical Highlights
- **Route-Level Protection**: ProtectedRoute component guards admin pages
- **UI-Level Permission Guards**: RequirePermission component hides buttons/features for unauthorized users
- **Pagination & Performance**: API-driven pagination on all tables; React Query caching
- **Accessibility (WCAG 2.1)**: ARIA labels, keyboard navigation, focus traps, screen reader support
- **Form Validation**: Zod schemas for all forms (login, invite, projects, settings)
- **Optimistic Updates**: React Query optimistic mutations for instant feedback
- **Multi-Tenant Cache Invalidation**: TenantWatcher clears cache when switching tenants
- **Comprehensive Testing**: 70%+ coverage (unit tests, component tests, integration tests)

## Quick Start

```bash
npm install
npm run prepare:msw
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). Test accounts:
- **Super Admin**: super@sys.com (no password required)
- **Tenant Admin (T1)**: admin@t1.com
- **Editor (T1)**: editor@t1.com
- **Viewer (T2)**: viewer@t2.com

## Project Structure

```
src/
├── api/
│   ├── client.ts             # Axios client with token + tenant interceptors
│   └── msw/handlers.ts       # Mock backend handlers (auth, CRUD, pagination, RBAC)
├── app/
│   ├── layout.tsx            # Root layout (React Query, MSW, Auth initializer)
│   ├── login/page.tsx        # Login page
│   └── dashboard/
│       ├── layout.tsx        # Dashboard shell (nav, logout, tenant display)
│       ├── page.tsx          # Dashboard home
│       ├── users/page.tsx    # User management (invite, paginate)
│       ├── projects/page.tsx # Projects CRUD (optimistic updates, paginate)
│       ├── audit/page.tsx    # Audit log (read-only, paginate)
│       ├── settings/page.tsx # Tenant settings (update name, color)
│       └── select-tenant/    # Tenant selection UI
├── components/
│   ├── RequirePermission.tsx # UI permission guard (show/hide)
│   ├── ProtectedRoute.tsx    # Route permission guard (redirect)
│   ├── FocusTrap.tsx         # Accessibility (focus/keyboard escape)
│   ├── TenantWatcher.tsx     # Cache invalidation on tenant switch
│   └── AuthInitializer.tsx   # Init auth from localStorage + inactivity
├── config/
│   └── permissions.ts        # Permission matrix + role definitions
├── hooks/
│   ├── usePermissions.ts     # Evaluate permissions for active tenant/role
│   └── useInactivity.ts      # Auto-logout on inactivity
├── store/
│   └── auth.ts               # Zustand auth store (token, user, tenant)
├── utils/
│   └── auth.ts               # Token decode, expiry check, pagination utils
├── mocks/
│   ├── browser.ts            # MSW worker setup
│   └── startWorker.tsx       # MSW client starter
└── tests/
    ├── rbac.test.ts
    ├── usePermissions.test.ts
    ├── authStore.test.ts
    ├── permissionMatrix.test.ts
    ├── validation.test.ts
    ├── authUtils.test.ts
    ├── RequirePermission.test.tsx
    ├── ProtectedRoute.test.tsx
    ├── FocusTrap.test.tsx
    ├── projects.test.tsx
    └── integration.test.ts
```

## Commands

```bash
npm run dev          # Start dev server on http://localhost:3000
npm run build        # Build for production
npm test             # Run test suite (Vitest)
npm test:ui          # UI mode for tests
npm coverage         # Generate coverage report (HTML + console)
npm run lint         # Lint with Next.js ESLint
npm run prepare:msw  # Generate MSW worker script in public/
```

## Docker

Build and run locally with Docker:

```bash
docker-compose up --build
```

App serves on `http://localhost:3000`.

## Testing

Run tests with coverage:

```bash
npm coverage
```

Target: >=70% coverage on business logic and utilities.

## Accessibility

- Keyboard navigation throughout (Tab, Escape in modals)
- ARIA labels on all forms, buttons, and interactive elements
- Focus management with FocusTrap component
- Color contrast ratio >=4.5:1 for text
- Audit with Lighthouse (Chrome DevTools) or Axe DevTools extension

## MSW Mocking

The backend is fully mocked using Mock Service Worker. All endpoints enforce:
- Authorization header validation
- Tenant ID scoping (X-Tenant-Id header)
- Permission checks based on role
- Pagination (page/limit query params)

Handlers support:
- `POST /api/auth/login`
- `GET /api/tenants`, `GET /api/tenants/:tenantId/users`
- `POST /api/tenants/:tenantId/users`, `PUT /api/tenants/:tenantId/users/:userId`, `DELETE /api/tenants/:tenantId/users/:userId`
- `GET /api/projects`, `POST /api/projects`
- `GET /api/audit`
- `GET /api/tenants/:tenantId/settings`, `PUT /api/tenants/:tenantId/settings`

## Submission

- `submission.json` specifies commands for automated evaluation (setup, test, lint, verify)
- `Dockerfile` & `docker-compose.yml` enable containerized deployment
- Coverage target: >=70%

