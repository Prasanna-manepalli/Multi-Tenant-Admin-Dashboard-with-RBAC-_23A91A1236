"use client"
import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import RequirePermission from '../../../components/RequirePermission'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

const projectSchema = z.object({ name: z.string().min(1).max(100) })
type ProjectForm = z.infer<typeof projectSchema>

export default function ProjectsPage() {
  const tenantId = typeof window !== 'undefined' ? localStorage.getItem('activeTenantId') : null
  const [page, setPage] = useState(1)
  const limit = 10
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['projects', tenantId, page],
    queryFn: async () => {
      const res = await fetch(`/api/projects?page=${page}&limit=${limit}`, { headers: { Authorization: `Bearer ${localStorage.getItem('token')}`, 'X-Tenant-Id': tenantId || '' } })
      if (!res.ok) throw new Error('Failed')
      return res.json()
    }
  })

  const mutation = useMutation({
    mutationFn: async (newProject: ProjectForm) => {
      const res = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}`, 'X-Tenant-Id': tenantId || '' }, body: JSON.stringify(newProject) })
      if (!res.ok) throw new Error('Failed')
      return res.json()
    },
    onMutate: async (newProject) => {
      await qc.cancelQueries({ queryKey: ['projects', tenantId, page] })
      const previous = qc.getQueryData(['projects', tenantId, page])
      qc.setQueryData(['projects', tenantId, page], (old: any) => ({ projects: [...(old?.projects || []), { id: `temp-${Date.now()}`, ...newProject }] }))
      return { previous }
    },
    onError: (_err, _newProject, context: any) => {
      if (context?.previous) qc.setQueryData(['projects', tenantId, page], context.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['projects', tenantId] })
  })

  const { register, handleSubmit, formState: { errors } } = useForm<ProjectForm>({ resolver: zodResolver(projectSchema) })

  if (isLoading) return <div>Loading...</div>

  const total = data?.total || 0
  const pages = Math.ceil(total / limit)

  return (
    <main>
      <h2>Projects</h2>
      <RequirePermission permission="resources:write">
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} aria-label="create-project-form">
          <input aria-label="project-name" {...register('name')} placeholder="Project name" />
          {errors.name && <span style={{ color: 'red' }}>{String(errors.name.message)}</span>}
          <button type="submit">Create</button>
        </form>
      </RequirePermission>
      <ul>
        {(data?.projects || []).map((p: any) => <li key={p.id}>{p.name}</li>)}
      </ul>
      <div aria-label="pagination-controls">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Prev</button>
        <span> Page {page} of {pages} </span>
        <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages}>Next</button>
      </div>
    </main>
  )
}
