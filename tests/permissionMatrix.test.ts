import { describe, it, expect } from 'vitest'
import { RolePermissions, SUPER_ADMIN } from '../src/config/permissions'

describe('RBAC Permission Matrix', () => {
  it('defines permissions for all standard roles', () => {
    expect(RolePermissions.VIEWER).toBeDefined()
    expect(RolePermissions.EDITOR).toBeDefined()
    expect(RolePermissions.TENANT_ADMIN).toBeDefined()
  })

  it('viewer has read-only permissions', () => {
    const viewerPerms = RolePermissions.VIEWER
    expect(viewerPerms).toContain('users:read')
    expect(viewerPerms).toContain('resources:read')
    expect(viewerPerms).not.toContain('users:write')
    expect(viewerPerms).not.toContain('settings:write')
  })

  it('editor can write resources but not manage users', () => {
    const editorPerms = RolePermissions.EDITOR
    expect(editorPerms).toContain('resources:read')
    expect(editorPerms).toContain('resources:write')
    expect(editorPerms).not.toContain('users:write')
    expect(editorPerms).not.toContain('settings:write')
  })

  it('tenant admin has full tenant-level permissions', () => {
    const adminPerms = RolePermissions.TENANT_ADMIN
    expect(adminPerms).toContain('users:read')
    expect(adminPerms).toContain('users:write')
    expect(adminPerms).toContain('users:delete')
    expect(adminPerms).toContain('resources:read')
    expect(adminPerms).toContain('resources:write')
    expect(adminPerms).toContain('settings:write')
  })

  it('defines SUPER_ADMIN constant', () => {
    expect(SUPER_ADMIN).toBe('SUPER_ADMIN')
  })

  it('permission hierarchy is enforced (editor > viewer)', () => {
    const viewerPerms = RolePermissions.VIEWER
    const editorPerms = RolePermissions.EDITOR
    // Every viewer perm should be in editor
    viewerPerms.forEach((perm) => {
      expect(editorPerms).toContain(perm)
    })
  })

  it('permission hierarchy is enforced (tenant_admin > editor)', () => {
    const editorPerms = RolePermissions.EDITOR
    const adminPerms = RolePermissions.TENANT_ADMIN
    // Every editor perm should be in admin
    editorPerms.forEach((perm) => {
      expect(adminPerms).toContain(perm)
    })
  })
})
