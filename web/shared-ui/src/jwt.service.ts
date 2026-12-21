import { Injectable } from '@angular/core'

@Injectable({ providedIn: 'root' })
export class JwtService {
  decode<T extends Record<string, unknown> = Record<string, unknown>>(token: string): T | null {
    try {
      const payload = token.split('.')[1]
      if (!payload) return null
      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
      const decoded = atob(normalized)
      const bytes = Uint8Array.from(decoded, (character) => character.charCodeAt(0))
      return JSON.parse(new TextDecoder().decode(bytes)) as T
    } catch {
      return null
    }
  }

  isExpired(token: string): boolean {
    const payload = this.decode<{ exp?: number }>(token)
    return !payload || (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now())
  }
}
