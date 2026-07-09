/**
 * Auth layout for login/register pages.
 */

import React from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Utensils } from 'lucide-react'
import { LoadingScreen } from '../common/Spinner'

export default function AuthLayout() {
  const { isAuthenticated, isLoading } = useAuth()
  
  if (isLoading) {
    return <LoadingScreen message="Checking authentication..." />
  }
  
  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }
  
  return (
    <div className="min-h-screen bg-background-primary flex flex-col items-center justify-center p-4">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3">
        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
          <Utensils className="w-7 h-7 text-black" />
        </div>
        <span className="text-3xl font-bold text-text-primary">NutriFit</span>
      </div>
      
      {/* Auth form */}
      <div className="w-full max-w-md">
        <Outlet />
      </div>
      
      {/* Footer */}
      <p className="mt-8 text-sm text-text-tertiary">
        Personalized nutrition recommendations powered by machine learning
      </p>
    </div>
  )
}
