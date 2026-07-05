import create from 'zustand'

interface UserTenantRole {
  tenantId: string
  role: string
}

interface UserProfile {
  id: string
  email: string
  tenants: UserTenantRole[]
}

interface AuthState {
  token: string | null
  user: UserProfile | null
  activeTenantId: string | null
  setToken: (t: string | null) => void
  setUser: (u: UserProfile | null) => void
  setActiveTenantId: (id: string | null) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  user: null,
  activeTenantId: typeof window !== 'undefined' ? localStorage.getItem('activeTenantId') : null,
  setToken: (t) => {
    if (t) localStorage.setItem('token', t)
    else localStorage.removeItem('token')
    set({ token: t })
  },
  setUser: (u) => set({ user: u }),
  setActiveTenantId: (id) => {
    if (id) localStorage.setItem('activeTenantId', id)
    else localStorage.removeItem('activeTenantId')
    set({ activeTenantId: id })
  },
  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('activeTenantId')
    set({ token: null, user: null, activeTenantId: null })
  },
}))
