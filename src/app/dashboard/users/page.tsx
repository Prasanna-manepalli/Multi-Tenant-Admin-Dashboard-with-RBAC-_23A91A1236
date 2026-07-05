"use client"
import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../../api/client'
import RequirePermission from '../../../components/RequirePermission'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

const inviteSchema = z.object({ email: z.string().email(), role: z.enum(['VIEWER', 'EDITOR', 'TENANT_ADMIN']) })
type InviteData = z.infer<typeof inviteSchema>

export default function UsersPage({ params }: any) {
  const tenantId = typeof window !== 'undefined' ? localStorage.getItem('activeTenantId') : null
  const [page, setPage] = React.useState(1)
  const limit = 10
  const { data, isLoading } = useQuery({
    queryKey: ['users', tenantId, page],
    queryFn: async () => {
      if (!tenantId) return { users: [], total: 0 }
      const res = await fetch(`/api/tenants/${tenantId}/users?page=${page}&limit=${limit}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      if (!res.ok) throw new Error('Failed')
      return res.json()
    }
  })

  if (isLoading) return <div>Loading...</div>

  const total = data?.total || 0
  const pages = Math.ceil(total / limit)

  return (
    <main>
      <h2>Users</h2>
      <RequirePermission permission="users:write">
        {/* Invite form exists above; to reduce duplication use modal in future */}
      </RequirePermission>
      <table>
        <thead>
          <tr>
            <th>Email</th>
            <th>Role</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {(data.users || []).map((u: any) => (
            <tr key={u.id}>
              <td>{u.email}</td>
              <td>{(u.tenants || []).map((t: any) => t.role).join(', ') || u.globalRole}</td>
              <td />
            </tr>
          ))}
        </tbody>
      </table>
      <div aria-label="pagination-controls">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Prev</button>
        <span> Page {page} of {pages} </span>
        <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages}>Next</button>
      </div>
    </main>
  )
}
