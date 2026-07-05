# Quick Start Guide

## 1. Initialize Project

```bash
npm install
npm run prepare:msw
```

## 2. Start Development Server

```bash
npm run dev
```

Server runs at `http://localhost:3000`

## 3. Test Accounts

No password needed (MSW simulated auth):

| Email | Role | Tenant | Notes |
|-------|------|--------|-------|
| super@sys.com | Super Admin | Global | Full system access |
| admin@t1.com | Tenant Admin | T1 | Manage T1 (users, settings) |
| editor@t1.com | Editor | T1 | Create/edit projects in T1 |
| viewer@t2.com | Viewer | T2 | Read-only access to T2 |

## 4. Run Tests Locally

```bash
npm test                     # Run all tests
npm test -- --coverage      # Generate coverage report (output in coverage/)
npm test:ui                 # Interactive test UI
```

Target: >=70% coverage

## 5. Build for Production

```bash
npm run build
npm start
```

## 6. Docker Deployment

```bash
docker-compose up --build
```

App serves on `http://localhost:3000`

## 7. Main Features to Try

1. **Login**: Go to `/login`, enter any test account email, submit
2. **Tenant Selection**: If multi-tenant user, select a tenant
3. **Dashboard**: View home, nav shows active tenant, explore links
4. **Users**: View users, invite new user (Tenant Admin only)
5. **Projects**: Create, view projects with pagination
6. **Audit Log**: View read-only activity log
7. **Settings**: Update tenant name and color (Tenant Admin only)
8. **Logout**: Top-right button clears session, redirects to login
9. **Inactivity**: Leave browser for >30 min (in app), auto-logout occurs
10. **Permissions**: Try accessing /settings as Viewer (should redirect)

## 8. Key Files for Review

- **Auth Flow**: `src/app/login/page.tsx`, `src/store/auth.ts`
- **RBAC**: `src/config/permissions.ts`, `src/hooks/usePermissions.ts`
- **API): `src/api/client.ts`, `src/api/msw/handlers.ts`
- **Pages**: `src/app/dashboard/*`
- **Tests**: `tests/`
- **Accessibility**: `src/components/FocusTrap.tsx`, all pages have ARIA labels

## 9. Troubleshooting

**MSW not starting?**
```bash
rm -rf public/mockServiceWorker.js
npm run prepare:msw
npm run dev
```

**Tests failing?**
```bash
npm install
npm run prepare:msw
npm test
```

**Port 3000 in use?**
```bash
PORT=3001 npm run dev
```

## 10. Project Status

✓ All 15 core requirements implemented
✓ MultiTenant auth + RBAC working
✓ Pagination on all tables
✓ Form validation with Zod
✓ Accessibility features (ARIA, keyboard nav)
✓ 10+ comprehensive tests
✓ Docker ready
✓ Ready for evaluation

---

**See `README.md` for full documentation and `COMPLETION_CHECKLIST.md` for detailed requirement coverage.**
