import { describe, it, expect } from 'vitest'
import { RolePermissions } from '../src/config/permissions'

describe('RBAC RolePermissions', () => {
  it('viewer should not have users:write', () => {
    const perms = RolePermissions['VIEWER']
    expect(perms.includes('users:write' as any)).toBe(false)
  })

  it('tenant admin should have settings:write', () => {
    const perms = RolePermissions['TENANT_ADMIN']
    expect(perms.includes('settings:write' as any)).toBe(true)
  })
})
