"use client"
import React, { useEffect, useRef } from 'react'

interface Props {
  children: React.ReactNode
  onClose?: () => void
}

export default function FocusTrap({ children, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && onClose) onClose()
      // Tab trap: keep focus within modal
      if (e.key === 'Tab') {
        const focusables = el.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        const first = focusables[0] as HTMLElement
        const last = focusables[focusables.length - 1] as HTMLElement
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    el.addEventListener('keydown', handleKeyDown)
    return () => el.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div ref={ref} role="dialog" aria-modal="true">
      {children}
    </div>
  )
}
