import { describe, it, expect, beforeEach } from 'vitest'
import { usePermissions } from '../src/hooks/usePermissions'
import { useAuthStore } from '../src/store/auth'

describe('usePermissions hook', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, activeTenantId: null, token: null })
  })

  it('returns false when user is null', () => {
    const { hasPermission } = usePermissions()
    expect(hasPermission('users:read')).toBe(false)
  })

  it('allows all permissions for super admin', () => {
    useAuthStore.setState({
      user: { id: 'u1', email: 'super@admin.com', tenants: [], globalRole: 'SUPER_ADMIN' },
      activeTenantId: 't1',
      token: 'token',
    })
    const { hasPermission } = usePermissions()
    expect(hasPermission('users:write')).toBe(true)
    expect(hasPermission('settings:write')).toBe(true)
    expect(hasPermission('resources:delete')).toBe(false) // still false, permission doesn't exist
  })

  it('viewer can read but not write', () => {
    useAuthStore.setState({
      user: { id: 'u2', email: 'viewer@t1.com', tenants: [{ tenantId: 't1', role: 'VIEWER' }] },
      activeTenantId: 't1',
      token: 'token',
    })
    const { hasPermission } = usePermissions()
    expect(hasPermission('users:read')).toBe(true)
    expect(hasPermission('resources:read')).toBe(true)
    expect(hasPermission('users:write')).toBe(false)
  })

  it('editor can read and write resources but not users', () => {
    useAuthStore.setState({
      user: { id: 'u3', email: 'editor@t1.com', tenants: [{ tenantId: 't1', role: 'EDITOR' }] },
      activeTenantId: 't1',
      token: 'token',
    })
    const { hasPermission } = usePermissions()
    expect(hasPermission('resources:write')).toBe(true)
    expect(hasPermission('users:write')).toBe(false)
  })

  it('tenant admin can manage users, resources, and settings', () => {
    useAuthStore.setState({
      user: { id: 'u4', email: 'admin@t1.com', tenants: [{ tenantId: 't1', role: 'TENANT_ADMIN' }] },
      activeTenantId: 't1',
      token: 'token',
    })
    const { hasPermission } = usePermissions()
    expect(hasPermission('users:write')).toBe(true)
    expect(hasPermission('settings:write')).toBe(true)
    expect(hasPermission('resources:write')).toBe(true)
  })

  it('returns false when user has no role for active tenant', () => {
    useAuthStore.setState({
      user: { id: 'u5', email: 'user@t1.com', tenants: [{ tenantId: 't1', role: 'VIEWER' }] },
      activeTenantId: 't2',
      token: 'token',
    })
    const { hasPermission } = usePermissions()
    expect(hasPermission('users:read')).toBe(false)
  })

  it('getRoleForActiveTenant returns correct role', () => {
    useAuthStore.setState({
      user: { id: 'u6', email: 'admin@tenant.com', tenants: [{ tenantId: 't1', role: 'TENANT_ADMIN' }] },
      activeTenantId: 't1',
      token: 'token',
    })
    const { getRoleForActiveTenant } = usePermissions()
    expect(getRoleForActiveTenant()).toBe('TENANT_ADMIN')
  })
})
