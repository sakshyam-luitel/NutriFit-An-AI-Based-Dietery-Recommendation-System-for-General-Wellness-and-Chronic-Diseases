/**
 * Select component with label support.
 */

import React from 'react'
import { ChevronDown } from 'lucide-react'

export default function Select({
  label,
  options,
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
      <div className="relative">
        <select
          className={`
            w-full px-4 py-3 bg-background-elevated border rounded-lg
            text-text-primary appearance-none cursor-pointer
            focus:outline-none focus:border-white transition-colors
            ${error ? 'border-error' : 'border-border'}
            ${className}
          `}
          {...props}
        >
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-tertiary pointer-events-none" />
      </div>
      {error && (
        <p className="mt-1 text-sm text-error">{error}</p>
      )}
    </div>
  )
}
