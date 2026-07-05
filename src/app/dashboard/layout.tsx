"use client"
import React from 'react'
import Link from 'next/link'
import { useAuthStore } from '../../store/auth'
import dynamic from 'next/dynamic'

const TenantWatcher = dynamic(() => import('../../components/TenantWatcher').then((m) => m.TenantWatcher), { ssr: false })

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const logout = useAuthStore((s) => s.logout)
  const activeTenantId = useAuthStore((s) => s.activeTenantId)

  return (
    <div>
      <TenantWatcher />
      <nav>
        <Link href="/dashboard">Home</Link> | <Link href="/dashboard/projects">Projects</Link> | <Link href="/dashboard/users">Users</Link>
        <span style={{ marginLeft: 16 }}>Tenant: {activeTenantId || '—'}</span>
        <button style={{ marginLeft: 12 }} onClick={() => { logout(); window.location.href = '/login' }}>Logout</button>
      </nav>
      <section>{children}</section>
    </div>
  )
}
