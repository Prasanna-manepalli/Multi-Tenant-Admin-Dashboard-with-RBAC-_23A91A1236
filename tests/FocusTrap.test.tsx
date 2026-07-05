import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import FocusTrap from '../src/components/FocusTrap'

describe('FocusTrap Component', () => {
  it('renders children', () => {
    render(
      <FocusTrap>
        <div>Content</div>
      </FocusTrap>
    )
    expect(screen.getByText('Content')).toBeTruthy()
  })

  it('has dialog role and aria-modal', () => {
    const { container } = render(
      <FocusTrap>
        <button>Test Button</button>
      </FocusTrap>
    )
    const dialog = container.querySelector('[role="dialog"]')
    expect(dialog).toBeTruthy()
    expect(dialog?.getAttribute('aria-modal')).toBe('true')
  })

  it('renders focusable elements', () => {
    render(
      <FocusTrap>
        <button>Button 1</button>
        <button>Button 2</button>
      </FocusTrap>
    )
    expect(screen.getByText('Button 1')).toBeTruthy()
    expect(screen.getByText('Button 2')).toBeTruthy()
  })
})
