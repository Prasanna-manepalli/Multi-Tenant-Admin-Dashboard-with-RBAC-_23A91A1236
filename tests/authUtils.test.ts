import { describe, it, expect } from 'vitest'
import { decodeToken, isTokenExpired, getPaginationMeta } from '../src/utils/auth'

describe('Auth utilities', () => {
  describe('decodeToken', () => {
    it('decodes valid base64 token', () => {
      const payload = { id: 'u1', email: 'test@example.com' }
      const token = btoa(JSON.stringify(payload))
      expect(decodeToken(token)).toEqual(payload)
    })

    it('returns null for invalid token', () => {
      expect(decodeToken('invalid')).toBeNull()
    })

    it('returns null for null token', () => {
      expect(decodeToken(null)).toBeNull()
    })
  })

  describe('isTokenExpired', () => {
    it('returns false for non-expiring tokens', () => {
      const payload = { id: 'u1', email: 'test@example.com' }
      const token = btoa(JSON.stringify(payload))
      expect(isTokenExpired(token)).toBe(false)
    })

    it('returns false for tokens with exp in future', () => {
      const future = Math.floor(Date.now() / 1000) + 3600 // 1 hour from now
      const payload = { id: 'u1', exp: future }
      const token = btoa(JSON.stringify(payload))
      expect(isTokenExpired(token)).toBe(false)
    })

    it('returns true for tokens with exp in past', () => {
      const past = Math.floor(Date.now() / 1000) - 3600 // 1 hour ago
      const payload = { id: 'u1', exp: past }
      const token = btoa(JSON.stringify(payload))
      expect(isTokenExpired(token)).toBe(true)
    })
  })

  describe('getPaginationMeta', () => {
    it('calculates correct pagination metadata', () => {
      const meta = getPaginationMeta(100, 20, 1)
      expect(meta.total).toBe(100)
      expect(meta.pages).toBe(5)
      expect(meta.page).toBe(1)
      expect(meta.hasNextPage).toBe(true)
      expect(meta.hasPrevPage).toBe(false)
    })

    it('handles last page correctly', () => {
      const meta = getPaginationMeta(100, 20, 5)
      expect(meta.hasNextPage).toBe(false)
      expect(meta.hasPrevPage).toBe(true)
    })

    it('handles middle page correctly', () => {
      const meta = getPaginationMeta(100, 20, 3)
      expect(meta.hasNextPage).toBe(true)
      expect(meta.hasPrevPage).toBe(true)
    })
  })
})
