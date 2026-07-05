export type Permission =
  | 'users:read'
  | 'users:write'
  | 'users:delete'
  | 'resources:read'
  | 'resources:write'
  | 'settings:write'

export const RolePermissions: Record<string, Permission[]> = {
  VIEWER: ['users:read', 'resources:read'],
  EDITOR: ['users:read', 'resources:read', 'resources:write'],
  TENANT_ADMIN: [
    'users:read',
    'users:write',
    'users:delete',
    'resources:read',
    'resources:write',
    'settings:write',
  ],
}

export const SUPER_ADMIN = 'SUPER_ADMIN'
