"use client"

import React from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '../../store/auth'

export default function LoginPage() {
  const router = useRouter()
  const setToken = useAuthStore((s) => s.setToken)
  const setUser = useAuthStore((s) => s.setUser)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    const data = new FormData(form)
    const email = String(data.get('email') || '').trim().toLowerCase()
    const res = await fetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ email }), headers: { 'Content-Type': 'application/json' } })
    if (!res.ok) return alert('Login failed')
    const json = await res.json()
    setToken(json.token)
    setUser(json.user)
    // If multiple tenants, go to tenant selection, else go to dashboard
    const tenants = json.user.tenants || []
    if (tenants.length > 1) router.push('/dashboard/select-tenant')
    else if (tenants.length === 1) {
      // set active tenant and navigate
      localStorage.setItem('activeTenantId', tenants[0].tenantId)
      router.push('/dashboard')
    } else router.push('/dashboard')
  }

  return (
    <main>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" />
        </label>
        <button type="submit">Sign in</button>
      </form>
    </main>
  )
}
