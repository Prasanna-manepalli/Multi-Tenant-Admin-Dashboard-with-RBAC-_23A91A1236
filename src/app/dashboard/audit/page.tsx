"use client"
import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'

export default function AuditPage() {
  const tenantId = typeof window !== 'undefined' ? localStorage.getItem('activeTenantId') : null
  const [page, setPage] = useState(1)
  const limit = 15

  const { data, isLoading } = useQuery({
    queryKey: ['audit', tenantId, page],
    queryFn: async () => {
      const res = await fetch(`/api/audit?page=${page}&limit=${limit}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}`, 'X-Tenant-Id': tenantId || '' } })
      if (!res.ok) throw new Error('Failed')
      return res.json()
    }
  })

  if (isLoading) return <div aria-live="polite">Loading audit logs...</div>

  const total = data?.total || 0
  const pages = Math.ceil(total / limit)

  return (
    <main>
      <h2>Audit Log</h2>
      <p aria-live="polite" aria-label="audit-summary">Total entries: {total}</p>
      <table aria-label="audit-log-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Event</th>
          </tr>
        </thead>
        <tbody>
          {(data?.logs || []).map((l: any) => (
            <tr key={l.id}>
              <td>{new Date(l.time).toLocaleString()}</td>
              <td>{l.message}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div aria-label="pagination-controls">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} aria-label="Previous page">Prev</button>
        <span aria-live="polite"> Page {page} of {pages} </span>
        <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} aria-label="Next page">Next</button>
      </div>
    </main>
  )
}
