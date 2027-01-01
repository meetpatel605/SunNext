import { Navigate, useLocation } from 'react-router-dom'
import { JwtService } from './jwt.js'

export default function LoginGuard({ children }) {
  const location = useLocation()
  return JwtService.isAuthenticated()
    ? children
    : <Navigate to="/" replace state={{ from: location.pathname }} />
}
import React from 'react'
