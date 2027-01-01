export default function Input({ id, label, required, type = 'text', ...props }) {
  return (
    <label className="field" htmlFor={id}>
      <span>{label}{required ? ' *' : ''}</span>
      <input id={id} type={type} required={required} {...props} />
    </label>
  )
}
import React from 'react'
