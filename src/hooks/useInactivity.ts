import { useEffect, useRef } from 'react'
import { useAuthStore } from '../store/auth'

export function useInactivity(timeoutMinutes = 30) {
  const logout = useAuthStore((s) => s.logout)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    function reset() {
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        logout()
        window.location.href = '/login'
      }, timeoutMinutes * 60 * 1000)
    }

    const events = ['mousemove', 'keydown', 'scroll', 'click']
    events.forEach((e) => window.addEventListener(e, reset))
    reset()
    return () => {
      events.forEach((e) => window.removeEventListener(e, reset))
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [logout, timeoutMinutes])
}
