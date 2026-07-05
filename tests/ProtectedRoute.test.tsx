import React from 'react'
import { render } from '@testing-library/react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import ProtectedRoute from '../src/components/ProtectedRoute'
import { useAuthStore } from '../src/store/auth'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() })
}))

describe('ProtectedRoute', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, activeTenantId: null, token: null })
  })

  it('renders children when permission exists', () => {
    useAuthStore.setState({ user: { id: 'u1', email: 'a', tenants: [{ tenantId: 't1', role: 'TENANT_ADMIN' }] }, activeTenantId: 't1', token: 'token' })
    const { getByText } = render(<ProtectedRoute permission={'settings:write'}><div>OK</div></ProtectedRoute>)
    expect(getByText('OK')).toBeTruthy()
  })

  it('redirects when permission missing', () => {
    useAuthStore.setState({ user: { id: 'u2', email: 'b', tenants: [{ tenantId: 't1', role: 'VIEWER' }] }, activeTenantId: 't1', token: 'token' })
    const { queryByText } = render(<ProtectedRoute permission={'settings:write'}><div>OK</div></ProtectedRoute>)
    expect(queryByText('OK')).toBeNull()
  })
})
