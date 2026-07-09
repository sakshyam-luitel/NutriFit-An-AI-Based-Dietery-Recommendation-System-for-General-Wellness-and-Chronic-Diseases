/**
 * Main layout for authenticated pages.
 */

import React, { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import { useCart } from '../../context/CartContext'

export default function MainLayout() {
  const { fetchCart } = useCart()
  
  useEffect(() => {
    fetchCart()
  }, [fetchCart])
  
  return (
    <div className="min-h-screen bg-background-primary">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  )
}
