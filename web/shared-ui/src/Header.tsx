import type { ReactNode } from 'react'

type HeaderProps = {
  brand?: string
  navigation?: ReactNode
}

export function Header({ brand = 'SunNext', navigation }: HeaderProps) {
  return (
    <header className="site-header">
      <a className="brand" href="#home" aria-label={`${brand} home`}>
        <span className="brand-mark" aria-hidden="true">S</span>
        {brand}
      </a>
      {navigation}
    </header>
  )
}
