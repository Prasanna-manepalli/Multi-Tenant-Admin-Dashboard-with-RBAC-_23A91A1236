import axios from 'axios'
import { useAuthStore } from '../store/auth'

const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || '' })

// request interceptor to attach token and tenant
api.interceptors.request.use((config) => {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    const tenantId = typeof window !== 'undefined' ? localStorage.getItem('activeTenantId') : null
    if (token && config.headers) config.headers['Authorization'] = `Bearer ${token}`
    if (tenantId && config.headers) config.headers['X-Tenant-Id'] = tenantId
  } catch (e) {}
  return config
})

// response interceptor to catch 401 and clear auth
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token')
        localStorage.removeItem('activeTenantId')
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api
