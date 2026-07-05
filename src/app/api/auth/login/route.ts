import { NextResponse } from 'next/server'

const users: Record<string, { id: string; email: string; globalRole: string | null; tenants: Array<{ tenantId: string; role: string }> }> = {
  'super@sys.com': { id: 'u1', email: 'super@sys.com', globalRole: 'SUPER_ADMIN', tenants: [] },
  'admin@t1.com': { id: 'u2', email: 'admin@t1.com', globalRole: null, tenants: [{ tenantId: 't1', role: 'TENANT_ADMIN' }] },
  'editor@t1.com': { id: 'u3', email: 'editor@t1.com', globalRole: null, tenants: [{ tenantId: 't1', role: 'EDITOR' }] },
  'viewer@t2.com': { id: 'u4', email: 'viewer@t2.com', globalRole: null, tenants: [{ tenantId: 't2', role: 'VIEWER' }] },
}

function createToken(user: { id: string; email: string; globalRole: string | null; tenants: Array<{ tenantId: string; role: string }> }) {
  return Buffer.from(JSON.stringify(user)).toString('base64')
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({} as { email?: string }))
  const email = String(body.email || '').trim().toLowerCase()
  const user = users[email]

  if (!user) {
    return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 })
  }

  return NextResponse.json({
    token: createToken(user),
    user,
  })
}