export default function Dialog({ open, title, onClose, children }) {
  if (!open) return null
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="offer-title">
        <button className="dialog-close" type="button" aria-label="Close" onClick={onClose}>×</button>
        <h2 id="offer-title">{title}</h2>
        {children}
      </section>
    </div>
  )
}
import React from 'react'
