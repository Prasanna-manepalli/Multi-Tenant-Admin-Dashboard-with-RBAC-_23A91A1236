import React from 'react'
import type { Metadata } from 'next'
import AppProviders from '../components/AppProviders'

export const metadata: Metadata = {
  title: 'Multi-Tenant Dashboard',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  )
}
