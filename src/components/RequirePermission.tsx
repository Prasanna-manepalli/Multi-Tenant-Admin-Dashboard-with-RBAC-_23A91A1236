import React from 'react'
import { usePermissions } from '../hooks/usePermissions'
import type { Permission } from '../config/permissions'

interface Props {
  permission: Permission
  children: React.ReactNode
  fallback?: React.ReactNode
}

export const RequirePermission: React.FC<Props> = ({ permission, children, fallback = null }) => {
  const { hasPermission } = usePermissions()
  if (!hasPermission(permission)) return <>{fallback}</>
  return <>{children}</>
}

export default RequirePermission
