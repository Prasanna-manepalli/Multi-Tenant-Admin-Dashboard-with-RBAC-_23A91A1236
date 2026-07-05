import Link from 'next/link'
import React from 'react'

export default function Home() {
  return (
    <main>
      <h1>Multi-Tenant Dashboard (Scaffold)</h1>
      <p>
        Go to <Link href="/login">Login</Link>
      </p>
    </main>
  )
}
