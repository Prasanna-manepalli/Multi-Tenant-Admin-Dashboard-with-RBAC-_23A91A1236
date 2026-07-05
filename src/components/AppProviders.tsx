"use client"

import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import dynamic from 'next/dynamic'

const queryClient = new QueryClient()
const MSWStarter = dynamic(() => import('../mocks/startWorker').then((m) => m.MSWStarter), { ssr: false })
const AuthInit = dynamic(() => import('./AuthInitializer').then((m) => m.default), { ssr: false })

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <MSWStarter />
      <AuthInit />
      {children}
    </QueryClientProvider>
  )
}