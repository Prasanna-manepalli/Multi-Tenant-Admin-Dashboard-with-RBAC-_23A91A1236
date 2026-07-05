"use client"
import React, { useEffect } from 'react'
import { worker } from './browser'

export function MSWStarter() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      worker.start()
    }
  }, [])

  return null
}
