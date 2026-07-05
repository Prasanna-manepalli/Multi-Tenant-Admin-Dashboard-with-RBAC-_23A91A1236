/**
 * Utility functions for token handling and auth
 */

export function decodeToken(token: string | null) {
  if (!token) return null
  try {
    const payload = JSON.parse(atob(token))
    return payload
  } catch (e) {
    return null
  }
}

export function isTokenExpired(token: string | null) {
  const decoded = decodeToken(token)
  if (!decoded || !decoded.exp) return false
  return Date.now() > decoded.exp * 1000
}

export function getPaginationMeta(total: number, limit: number, page: number) {
  const pages = Math.ceil(total / limit)
  return { total, pages, page, limit, hasNextPage: page < pages, hasPrevPage: page > 1 }
}
