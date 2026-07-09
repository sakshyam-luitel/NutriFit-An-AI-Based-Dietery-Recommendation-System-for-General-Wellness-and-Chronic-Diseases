/**
 * Button component with variants.
 */

import React from 'react'
import { Loader2 } from 'lucide-react'

const variants = {
  primary: 'bg-white text-black hover:bg-gray-200',
  secondary: 'bg-background-elevated border border-border text-text-primary hover:bg-background-tertiary',
  ghost: 'bg-transparent text-text-secondary hover:text-text-primary hover:bg-background-elevated',
  danger: 'bg-error text-white hover:bg-red-600',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
}

function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2 rounded-lg font-medium
        transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  )
}

export default Button