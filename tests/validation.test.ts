import { describe, it, expect } from 'vitest'
import * as z from 'zod'

describe('Form Validation Schemas', () => {
  describe('Invite Schema (RBAC)', () => {
    const inviteSchema = z.object({ email: z.string().email(), role: z.enum(['VIEWER', 'EDITOR', 'TENANT_ADMIN']) })

    it('accepts valid invite data', () => {
      const valid = { email: 'user@example.com', role: 'VIEWER' }
      expect(() => inviteSchema.parse(valid)).not.toThrow()
    })

    it('rejects invalid email', () => {
      const invalid = { email: 'not-an-email', role: 'VIEWER' }
      expect(() => inviteSchema.parse(invalid)).toThrow()
    })

    it('rejects invalid role', () => {
      const invalid = { email: 'user@example.com', role: 'SUPERUSER' }
      expect(() => inviteSchema.parse(invalid)).toThrow()
    })
  })

  describe('Project Schema', () => {
    const projectSchema = z.object({ name: z.string().min(1).max(100) })

    it('accepts valid project name', () => {
      const valid = { name: 'My Project' }
      expect(() => projectSchema.parse(valid)).not.toThrow()
    })

    it('rejects empty name', () => {
      const invalid = { name: '' }
      expect(() => projectSchema.parse(invalid)).toThrow()
    })

    it('rejects name exceeding 100 chars', () => {
      const invalid = { name: 'x'.repeat(101) }
      expect(() => projectSchema.parse(invalid)).toThrow()
    })
  })

  describe('Settings Schema', () => {
    const settingsSchema = z.object({ name: z.string().min(1).max(100), primaryColor: z.string().regex(/^#([0-9a-fA-F]{6})$/) })

    it('accepts valid settings', () => {
      const valid = { name: 'Acme Corp', primaryColor: '#2563eb' }
      expect(() => settingsSchema.parse(valid)).not.toThrow()
    })

    it('rejects invalid color format', () => {
      const invalid = { name: 'Acme Corp', primaryColor: 'red' }
      expect(() => settingsSchema.parse(invalid)).toThrow()
    })

    it('rejects invalid hex color', () => {
      const invalid = { name: 'Acme Corp', primaryColor: '#GGGGGG' }
      expect(() => settingsSchema.parse(invalid)).toThrow()
    })
  })
})
