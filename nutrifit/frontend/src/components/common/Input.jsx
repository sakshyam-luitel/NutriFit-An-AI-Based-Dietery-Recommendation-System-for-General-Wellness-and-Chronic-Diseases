/**
 * Input component with label and error support.
 */

import React from 'react'

export default function Input({
  label,
  error,
  className = '',
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          {label}
        </label>
      )}
      <input
        className={`
          w-full px-4 py-3 bg-background-elevated border rounded-lg
          text-text-primary placeholder-text-tertiary
          focus:outline-none focus:border-white transition-colors
          ${error ? 'border-error' : 'border-border'}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-error">{error}</p>
      )}
    </div>
  )
}
