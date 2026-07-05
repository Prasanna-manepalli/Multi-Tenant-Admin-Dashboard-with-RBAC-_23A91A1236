"use client"
import React, { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { usePermissions } from '../hooks/usePermissions'

interface Props {
  permission: any
  children: React.ReactNode
}

export default function ProtectedRoute({ permission, children }: Props) {
  const router = useRouter()
  const { hasPermission } = usePermissions()

  useEffect(() => {
    if (!hasPermission(permission)) {
      // redirect to dashboard home
      alert('You do not have access to this page')
      router.push('/dashboard')
    }
  }, [hasPermission, permission, router])

  if (!hasPermission(permission)) return null
  return <>{children}</>
}
