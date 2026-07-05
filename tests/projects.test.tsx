import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import ProjectsPage from '../src/app/dashboard/projects/page'

describe('Projects page basic render', () => {
  it('renders heading', () => {
    const { getByText } = render(<ProjectsPage />)
    expect(getByText('Projects')).toBeTruthy()
  })
})
