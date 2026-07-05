"use client"
import React, { useEffect, useRef } from 'react'
import { useAuthStore } from '../store/auth'
import { useQueryClient } from '@tanstack/react-query'

export function TenantWatcher() {
  const active = useAuthStore((s) => s.activeTenantId)
  const qc = useQueryClient()
  const prev = useRef<string | null>(null)

  useEffect(() => {
    if (prev.current && prev.current !== active) {
      // clear cached queries when switching tenants
      qc.clear()
    }
    prev.current = active
  }, [active, qc])

  return null
}

export default TenantWatcher
