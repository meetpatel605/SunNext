import { NavLink, Link } from 'react-router-dom'

const services = [
  ['solar-panels', 'Solar Panels'],
  ['solar-batteries', 'Solar Batteries'],
  ['smart-air-conditioning', 'Smart Air-Conditioning'],
  ['hot-water', 'Hot Water'],
  ['led', 'LED'],
]

export default function Header() {
  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="SunNext home">
        <span className="brand-mark" aria-hidden="true">S</span>
        SunNext
      </Link>
      <nav aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink>
        {services.map(([slug, title]) => (
          <NavLink key={slug} to={`/${slug}`}>{title}</NavLink>
        ))}
        <NavLink to="/rebates">Rebates</NavLink>
        <NavLink to="/check-eligibility">Check eligibility</NavLink>
      </nav>
    </header>
  )
}
import React from 'react'
