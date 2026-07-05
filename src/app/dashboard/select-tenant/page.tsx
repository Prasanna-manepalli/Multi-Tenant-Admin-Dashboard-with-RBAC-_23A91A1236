"use client"
import React from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../../../api/client'
import { useRouter } from 'next/navigation'

export default function SelectTenantPage() {
  const router = useRouter()
  const { data } = useQuery({
    queryKey: ['tenants'],
    queryFn: async () => {
      const res = await fetch('/api/tenants', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      if (!res.ok) throw new Error('Failed')
      return res.json()
    }
  })

  const tenants = data || []

  function choose(t: any) {
    localStorage.setItem('activeTenantId', t.id)
    router.push('/dashboard')
  }

  return (
    <main>
      <h2>Select Tenant</h2>
      <div>
        {tenants.map((t: any) => (
          <button key={t.id} onClick={() => choose(t)} style={{ display: 'block', margin: 8 }}>
            {t.name}
          </button>
        ))}
      </div>
    </main>
  )
}
