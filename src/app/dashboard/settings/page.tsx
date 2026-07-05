"use client"
import React, { useEffect, useState } from 'react'
import RequirePermission from '../../../components/RequirePermission'
import ProtectedRoute from '../../../components/ProtectedRoute'
import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'

const settingsSchema = z.object({ name: z.string().min(1).max(100), primaryColor: z.string().regex(/^#([0-9a-fA-F]{6})$/) })
type SettingsForm = z.infer<typeof settingsSchema>

export default function SettingsPage() {
  const tenantId = typeof window !== 'undefined' ? localStorage.getItem('activeTenantId') : null
  const { register, handleSubmit, reset } = useForm<SettingsForm>({ resolver: zodResolver(settingsSchema) })

  useEffect(() => {
    async function load() {
      if (!tenantId) return
      const res = await fetch(`/api/tenants/${tenantId}/settings`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
      if (!res.ok) return
      const json = await res.json()
      reset({ name: json.name, primaryColor: json.primaryColor })
    }
    load()
  }, [tenantId, reset])

  async function save(values: SettingsForm) {
    if (!tenantId) return
    const res = await fetch(`/api/tenants/${tenantId}/settings`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` }, body: JSON.stringify(values) })
    if (!res.ok) return alert('Save failed')
    document.documentElement.style.setProperty('--primary-color', values.primaryColor)
    alert('Saved')
  }

  return (
    <ProtectedRoute permission="settings:write">
      <main>
        <h2>Tenant Settings</h2>
        <RequirePermission permission="settings:write">
          <form onSubmit={handleSubmit(save)} aria-label="tenant-settings-form">
            <label>
              Name
              <input aria-label="tenant-name" {...register('name')} />
            </label>
            <label>
              Primary Color
              <input aria-label="tenant-color" type="color" {...register('primaryColor')} />
            </label>
            <button type="submit">Save</button>
          </form>
        </RequirePermission>
      </main>
    </ProtectedRoute>
  )
}
