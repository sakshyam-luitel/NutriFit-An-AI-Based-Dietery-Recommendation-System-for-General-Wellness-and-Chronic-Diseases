/**
 * Card component.
 */

import React from 'react'

export default function Card({ children, className = '', elevated = false }) {
  return (
    <div className={`
      ${elevated ? 'bg-background-elevated' : 'bg-background-secondary'}
      border border-border rounded-xl overflow-hidden
      ${className}
    `}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`px-6 py-4 border-b border-border ${className}`}>
      {children}
    </div>
  )
}

export function CardBody({ children, className = '' }) {
  return (
    <div className={`px-6 py-4 ${className}`}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`px-6 py-4 border-t border-border ${className}`}>
      {children}
    </div>
  )
}
