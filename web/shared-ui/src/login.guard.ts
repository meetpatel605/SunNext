import { inject } from '@angular/core'
import { CanActivateFn, Router } from '@angular/router'
import { JwtService } from './jwt.service'

export const loginGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router)
  const jwt = inject(JwtService)
  const token = localStorage.getItem('access_token')

  return token && !jwt.isExpired(token)
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } })
}
