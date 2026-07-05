"use client"
import React, { useEffect } from 'react'
import { useAuthStore } from '../store/auth'
import { useInactivity } from '../hooks/useInactivity'

export default function AuthInitializer() {
  const setToken = useAuthStore((s) => s.setToken)
  const setUser = useAuthStore((s) => s.setUser)
  const setActiveTenantId = useAuthStore((s) => s.setActiveTenantId)

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (token) {
      try {
        const payload = JSON.parse(atob(token))
        setToken(token)
        setUser({ id: payload.id, email: payload.email, tenants: payload.tenants || [], globalRole: payload.globalRole || null })
      } catch (e) {
        // invalid token
        setToken(null)
        setUser(null)
      }
    }
    const active = typeof window !== 'undefined' ? localStorage.getItem('activeTenantId') : null
    if (active) setActiveTenantId(active)
  }, [setToken, setUser, setActiveTenantId])

  // enable inactivity tracking if user is present
  useInactivity(Number(process.env.NEXT_PUBLIC_INACTIVITY_TIMEOUT_MIN || 30))

  return null
}
