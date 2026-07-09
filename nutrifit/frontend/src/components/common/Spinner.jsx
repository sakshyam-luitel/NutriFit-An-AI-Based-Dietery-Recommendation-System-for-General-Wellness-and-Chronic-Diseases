/**
 * Loading spinner component.
 */

import React from 'react'
import { Loader2 } from 'lucide-react'

function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }
  
  return (
    <Loader2 className={`animate-spin text-text-secondary ${sizes[size]} ${className}`} />
  )
}

export function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <Spinner size="lg" />
      <p className="text-text-secondary">{message}</p>
    </div>
  )
}

export default Spinner