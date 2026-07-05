import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from '../src/store/auth'
import { usePermissions } from '../src/hooks/usePermissions'

describe('Multi-Tenant RBAC Integration', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({ user: null, token: null, activeTenantId: null })
  })

  it('simulates full login and tenant selection flow for super admin', () => {
    // Step 1: Login with super admin credentials
    const superAdminUser = {
      id: 'super1',
      email: 'super@system.com',
      tenants: [],
      globalRole: 'SUPER_ADMIN',
    }
    const token = btoa(JSON.stringify(superAdminUser))

    useAuthStore.getState().setToken(token)
    useAuthStore.getState().setUser(superAdminUser)

    // Step 2: Super admin doesn't need to select tenant (has global scope)
    // Verify permissions
    const { hasPermission } = usePermissions()
    expect(hasPermission('users:write')).toBe(true)
    expect(hasPermission('settings:write')).toBe(true)
  })

  it('simulates tenant admin flow - multiple tenants selection', () => {
    // Step 1: Login as user with multiple tenants
    const multiTenantUser = {
      id: 'user1',
      email: 'admin@company.com',
      tenants: [
        { tenantId: 't1', role: 'TENANT_ADMIN' },
        { tenantId: 't2', role: 'EDITOR' },
      ],
    }
    const token = btoa(JSON.stringify(multiTenantUser))
    useAuthStore.getState().setToken(token)
    useAuthStore.getState().setUser(multiTenantUser)

    // Step 2: User selects first tenant
    useAuthStore.getState().setActiveTenantId('t1')
    let { hasPermission, getRoleForActiveTenant } = usePermissions()
    expect(getRoleForActiveTenant()).toBe('TENANT_ADMIN')
    expect(hasPermission('settings:write')).toBe(true)

    // Step 3: User switches to second tenant
    useAuthStore.getState().setActiveTenantId('t2')
    ;({ hasPermission, getRoleForActiveTenant } = usePermissions())
    expect(getRoleForActiveTenant()).toBe('EDITOR')
    expect(hasPermission('settings:write')).toBe(false)
  })

  it('enforces strict isolation - viewer cannot access editor features', () => {
    const viewerUser = {
      id: 'viewer1',
      email: 'viewer@company.com',
      tenants: [{ tenantId: 't1', role: 'VIEWER' }],
    }
    const token = btoa(JSON.stringify(viewerUser))
    useAuthStore.getState().setToken(token)
    useAuthStore.getState().setUser(viewerUser)
    useAuthStore.getState().setActiveTenantId('t1')

    const { hasPermission } = usePermissions()
    expect(hasPermission('users:read')).toBe(true)
    expect(hasPermission('resources:write')).toBe(false)
    expect(hasPermission('users:write')).toBe(false)
  })

  it('handles logout correctly', () => {
    // Setup authenticated state
    useAuthStore.getState().setToken('test-token')
    useAuthStore.getState().setActiveTenantId('t1')
    useAuthStore.getState().setUser({ id: 'u1', email: 'test@example.com', tenants: [{ tenantId: 't1', role: 'VIEWER' }] })

    // Verify authenticated
    expect(useAuthStore.getState().token).toBeTruthy()
    expect(useAuthStore.getState().activeTenantId).toBeDefined()

    // Logout
    useAuthStore.getState().logout()

    // Verify all cleared
    expect(useAuthStore.getState().token).toBeNull()
    expect(useAuthStore.getState().activeTenantId).toBeNull()
    expect(useAuthStore.getState().user).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
  })
})
