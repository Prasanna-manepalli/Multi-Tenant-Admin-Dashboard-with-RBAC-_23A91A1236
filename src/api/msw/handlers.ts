import { http, HttpResponse } from 'msw'
import { RolePermissions } from '../../config/permissions'

// In-memory mock DB
const tenants = [
  { id: 't1', name: 'Tenant One' },
  { id: 't2', name: 'Tenant Two' },
]

// seed many users for pagination
const users: any[] = [
  { id: 'u1', email: 'super@sys.com', globalRole: 'SUPER_ADMIN', tenants: [] },
  { id: 'u2', email: 'admin@t1.com', globalRole: null, tenants: [{ tenantId: 't1', role: 'TENANT_ADMIN' }] },
  { id: 'u3', email: 'editor@t1.com', globalRole: null, tenants: [{ tenantId: 't1', role: 'EDITOR' }] },
  { id: 'u4', email: 'viewer@t2.com', globalRole: null, tenants: [{ tenantId: 't2', role: 'VIEWER' }] },
]
for (let i = 0; i < 40; i++) {
  users.push({ id: `u_t1_${i}`, email: `user${i}@t1.com`, globalRole: null, tenants: [{ tenantId: 't1', role: i % 3 === 0 ? 'EDITOR' : 'VIEWER' }] })
  users.push({ id: `u_t2_${i}`, email: `user${i}@t2.com`, globalRole: null, tenants: [{ tenantId: 't2', role: i % 4 === 0 ? 'TENANT_ADMIN' : 'VIEWER' }] })
}

// simple projects store per tenant
const projectsByTenant: Record<string, any[]> = {
  t1: Array.from({ length: 25 }).map((_, i) => ({ id: `p_t1_${i}`, name: `Project T1-${i}` })),
  t2: Array.from({ length: 18 }).map((_, i) => ({ id: `p_t2_${i}`, name: `Project T2-${i}` })),
}

function createToken(user: any) {
  return btoa(JSON.stringify({ id: user.id, email: user.email, tenants: user.tenants || [], globalRole: user.globalRole }))
}

function decodeToken(token: string | null) {
  if (!token) return null
  try {
    return JSON.parse(atob(token))
  } catch (e) {
    return null
  }
}

export const handlers = [
  http.post('/api/auth/login', async ({ request }) => {
    const { email } = await request.json() as any
    const user = users.find((u) => u.email === email)
    if (!user) return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 })
    const token = createToken(user)
    return HttpResponse.json({ token, user: { id: user.id, email: user.email, tenants: user.tenants, globalRole: user.globalRole } })
  }),

  http.get('/api/tenants', ({ request }) => {
    const auth = request.headers.get('authorization')
    if (!auth) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const token = auth.replace('Bearer ', '')
    const user = decodeToken(token)
    if (!user) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (user.globalRole === 'SUPER_ADMIN') return HttpResponse.json(tenants)
    const allowed = tenants.filter((t) => (user.tenants || []).some((ut: any) => ut.tenantId === t.id))
    return HttpResponse.json(allowed)
  }),

  http.get('/api/tenants/:tenantId/users', ({ request, params }) => {
    const auth = request.headers.get('authorization')
    const tenantId = params.tenantId as string
    const page = Number(new URL(request.url).searchParams.get('page') || '1')
    const limit = Number(new URL(request.url).searchParams.get('limit') || '20')
    if (!auth) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const token = auth.replace('Bearer ', '')
    const user = decodeToken(token)
    if (!user) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const hasAccess = user.globalRole === 'SUPER_ADMIN' || (user.tenants || []).some((t: any) => t.tenantId === tenantId)
    if (!hasAccess) return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    const filtered = users.filter((u) => (u.tenants || []).some((t: any) => t.tenantId === tenantId) || u.globalRole === 'SUPER_ADMIN')
    const start = (page - 1) * limit
    const paged = filtered.slice(start, start + limit)
    return HttpResponse.json({ users: paged, total: filtered.length })
  }),

  http.get('/api/projects', ({ request }) => {
    const auth = request.headers.get('authorization')
    const tenantId = request.headers.get('x-tenant-id')
    const page = Number(new URL(request.url).searchParams.get('page') || '1')
    const limit = Number(new URL(request.url).searchParams.get('limit') || '20')
    if (!auth) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const token = auth.replace('Bearer ', '')
    const user = decodeToken(token)
    if (!user) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (!tenantId) return HttpResponse.json({ message: 'Missing tenant header' }, { status: 400 })
    const allowed = user.globalRole === 'SUPER_ADMIN' || (user.tenants || []).some((t: any) => t.tenantId === tenantId)
    if (!allowed) return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    const list = projectsByTenant[tenantId] || []
    const start = (page - 1) * limit
    const paged = list.slice(start, start + limit)
    return HttpResponse.json({ projects: paged, total: list.length })
  }),

  http.post('/api/projects', async ({ request }) => {
    const auth = request.headers.get('authorization')
    const tenantId = request.headers.get('x-tenant-id')
    if (!auth) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (!tenantId) return HttpResponse.json({ message: 'Missing tenant header' }, { status: 400 })
    const token = auth.replace('Bearer ', '')
    const user = decodeToken(token)
    if (!user) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const role = user.globalRole === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : (user.tenants || []).find((t: any) => t.tenantId === tenantId)?.role
    const canWrite = role === 'SUPER_ADMIN' || (RolePermissions[role] || []).includes('resources:write')
    if (!canWrite) return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    const body = await request.json() as any
    return HttpResponse.json({ project: { ...body } }, { status: 201 })
  }),

  http.post('/api/tenants/:tenantId/users', async ({ request, params }) => {
    const auth = request.headers.get('authorization')
    const tenantId = params.tenantId as string
    if (!auth) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const token = auth.replace('Bearer ', '')
    const user = decodeToken(token)
    if (!user) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const role = user.globalRole === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : (user.tenants || []).find((t: any) => t.tenantId === tenantId)?.role
    if (!(role === 'TENANT_ADMIN' || role === 'SUPER_ADMIN')) return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    const body = await request.json() as any
    const newUser = { id: `u${Date.now()}`, email: body.email, tenants: [{ tenantId, role: body.role }], globalRole: null }
    users.push(newUser)
    return HttpResponse.json({ user: newUser }, { status: 201 })
  }),

  http.put('/api/tenants/:tenantId/users/:userId', async ({ request, params }) => {
    const auth = request.headers.get('authorization')
    const tenantId = params.tenantId as string
    const userId = params.userId as string
    if (!auth) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const token = auth.replace('Bearer ', '')
    const user = decodeToken(token)
    if (!user) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const role = user.globalRole === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : (user.tenants || []).find((t: any) => t.tenantId === tenantId)?.role
    if (!(role === 'TENANT_ADMIN' || role === 'SUPER_ADMIN')) return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    const body = await request.json() as any
    const target = users.find((u) => u.id === userId)
    if (!target) return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    target.tenants = target.tenants || []
    const idx = target.tenants.findIndex((t: any) => t.tenantId === tenantId)
    if (idx >= 0) target.tenants[idx].role = body.role
    else target.tenants.push({ tenantId, role: body.role })
    return HttpResponse.json({ user: target })
  }),

  http.delete('/api/tenants/:tenantId/users/:userId', ({ request, params }) => {
    const auth = request.headers.get('authorization')
    const tenantId = params.tenantId as string
    const userId = params.userId as string
    if (!auth) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const token = auth.replace('Bearer ', '')
    const user = decodeToken(token)
    if (!user) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const role = user.globalRole === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : (user.tenants || []).find((t: any) => t.tenantId === tenantId)?.role
    if (!(role === 'TENANT_ADMIN' || role === 'SUPER_ADMIN')) return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    const idx = users.findIndex((u) => u.id === userId)
    if (idx === -1) return HttpResponse.json({ message: 'Not found' }, { status: 404 })
    users.splice(idx, 1)
    return HttpResponse.json(null, { status: 204 })
  }),

  http.get('/api/audit', ({ request }) => {
    const auth = request.headers.get('authorization')
    const tenantId = request.headers.get('x-tenant-id')
    const page = Number(new URL(request.url).searchParams.get('page') || '1')
    const limit = Number(new URL(request.url).searchParams.get('limit') || '15')
    if (!auth) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    if (!tenantId) return HttpResponse.json({ message: 'Missing tenant header' }, { status: 400 })
    const allLogs = Array.from({ length: 50 }).map((_, i) => ({
      id: `l${i}`,
      message: `User action ${i}`,
      time: Date.now() - i * 60000,
    }))
    const start = (page - 1) * limit
    const paged = allLogs.slice(start, start + limit)
    return HttpResponse.json({ logs: paged, total: allLogs.length })
  }),

  http.get('/api/tenants/:tenantId/settings', ({ params }) => {
    const tenantId = params.tenantId as string
    return HttpResponse.json({ tenantId, name: tenants.find((t) => t.id === tenantId)?.name || 'Unknown', primaryColor: '#2563eb' })
  }),

  http.put('/api/tenants/:tenantId/settings', async ({ request, params }) => {
    const auth = request.headers.get('authorization')
    const tenantId = params.tenantId as string
    if (!auth) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const token = auth.replace('Bearer ', '')
    const user = decodeToken(token)
    if (!user) return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 })
    const role = user.globalRole === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : (user.tenants || []).find((t: any) => t.tenantId === tenantId)?.role
    if (!(role === 'TENANT_ADMIN' || role === 'SUPER_ADMIN')) return HttpResponse.json({ message: 'Forbidden' }, { status: 403 })
    const body = await request.json() as any
    const t = tenants.find((x) => x.id === tenantId)
    if (t && body.name) t.name = body.name
    return HttpResponse.json({ success: true })
  }),
]
