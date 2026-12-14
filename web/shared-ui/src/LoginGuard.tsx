import type { ReactNode } from 'react'
import { isJwtExpired } from './jwt'

type LoginGuardProps = {
  children: ReactNode
  token?: string | null
  fallback?: ReactNode
}

export function LoginGuard({ children, token, fallback = null }: LoginGuardProps) {
  if (!token || isJwtExpired(token)) return fallback
  return children
}
