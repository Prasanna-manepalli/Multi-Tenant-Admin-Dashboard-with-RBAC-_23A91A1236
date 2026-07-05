import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import RequirePermission from '../src/components/RequirePermission'
import { useAuthStore } from '../src/store/auth'

describe('RequirePermission', () => {
  beforeEach(() => {
    // reset store
    useAuthStore.setState({ user: null, activeTenantId: null, token: null })
  })

  it('renders children when user has permission', () => {
    useAuthStore.setState({ user: { id: 'u1', email: 'a', tenants: [{ tenantId: 't1', role: 'TENANT_ADMIN' }] }, activeTenantId: 't1', token: 'token' })
    render(<RequirePermission permission={'settings:write'}><div>Secret</div></RequirePermission>)
    expect(screen.queryByText('Secret')).toBeTruthy()
  })

  it('does not render children when user lacks permission', () => {
    useAuthStore.setState({ user: { id: 'u2', email: 'b', tenants: [{ tenantId: 't1', role: 'VIEWER' }] }, activeTenantId: 't1', token: 'token' })
    render(<RequirePermission permission={'settings:write'}><div>Secret</div></RequirePermission>)
    expect(screen.queryByText('Secret')).toBeNull()
  })
})
