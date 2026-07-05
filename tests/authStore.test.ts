import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useAuthStore } from '../src/store/auth'

describe('Auth Store', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({ user: null, token: null, activeTenantId: null })
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('setToken saves to localStorage', () => {
    useAuthStore.getState().setToken('test-token-123')
    expect(localStorage.getItem('token')).toBe('test-token-123')
    expect(useAuthStore.getState().token).toBe('test-token-123')
  })

  it('setToken with null removes from localStorage', () => {
    useAuthStore.getState().setToken('token1')
    useAuthStore.getState().setToken(null)
    expect(localStorage.getItem('token')).toBeNull()
    expect(useAuthStore.getState().token).toBeNull()
  })

  it('setActiveTenantId saves to localStorage', () => {
    useAuthStore.getState().setActiveTenantId('tenant-x')
    expect(localStorage.getItem('activeTenantId')).toBe('tenant-x')
    expect(useAuthStore.getState().activeTenantId).toBe('tenant-x')
  })

  it('setUser updates user state', () => {
    const user = { id: 'u1', email: 'test@example.com', tenants: [{ tenantId: 't1', role: 'VIEWER' }] }
    useAuthStore.getState().setUser(user)
    expect(useAuthStore.getState().user).toEqual(user)
  })

  it('logout clears all state and localStorage', () => {
    useAuthStore.getState().setToken('token')
    useAuthStore.getState().setActiveTenantId('t1')
    useAuthStore.getState().setUser({ id: 'u1', email: 'test@example.com', tenants: [] })
    useAuthStore.getState().logout()
    expect(useAuthStore.getState().token).toBeNull()
    expect(useAuthStore.getState().activeTenantId).toBeNull()
    expect(useAuthStore.getState().user).toBeNull()
    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('activeTenantId')).toBeNull()
  })
})
