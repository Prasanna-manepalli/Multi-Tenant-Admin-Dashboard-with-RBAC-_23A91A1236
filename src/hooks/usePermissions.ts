import { useAuthStore } from '../store/auth'
import { RolePermissions, SUPER_ADMIN, Permission } from '../config/permissions'

export function usePermissions() {
  const user = useAuthStore((s) => s.user)
  const activeTenantId = useAuthStore((s) => s.activeTenantId)

  function getRoleForActiveTenant(): string | null {
    if (!user) return null
    if ((user as any).globalRole === SUPER_ADMIN) return SUPER_ADMIN
    const t = (user.tenants || []).find((x: any) => x.tenantId === activeTenantId)
    return t ? t.role : null
  }

  function hasPermission(permission: Permission) {
    const role = getRoleForActiveTenant()
    if (!role) return false
    if (role === SUPER_ADMIN) return true
    const perms = RolePermissions[role]
    return !!perms && perms.includes(permission)
  }

  return { hasPermission, getRoleForActiveTenant }
}
