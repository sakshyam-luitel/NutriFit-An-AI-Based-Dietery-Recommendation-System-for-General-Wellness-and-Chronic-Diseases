/**
 * Header component with navigation.
 */

import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { Home, Utensils, ShoppingCart, LogOut, User } from 'lucide-react'

export default function Header() {
  const { user, logout } = useAuth()
  const { totalItems } = useCart()
  const location = useLocation()
  
  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/recommendations', label: 'Recommendations', icon: Utensils },
    { path: '/cart', label: 'Cart', icon: ShoppingCart },
    { path: '/tracker', label: 'Tracker', icon: User },
  ]
  
  return (
    <header className="sticky top-0 z-40 bg-background-primary/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <Utensils className="w-5 h-5 text-black" />
            </div>
            <span className="text-xl font-bold text-text-primary">NutriFit</span>
          </Link>
          
          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(item => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg transition-colors
                    ${isActive
                      ? 'bg-white text-black'
                      : 'text-text-secondary hover:text-text-primary hover:bg-background-elevated'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                  {item.path === '/cart' && totalItems > 0 && (
                    <span className="ml-1 px-2 py-0.5 text-xs bg-white text-black rounded-full">
                      {totalItems}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
          
          {/* User menu */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-text-secondary">
              <User className="w-4 h-4" />
              <span className="text-sm">{user?.username}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-background-elevated rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline text-sm">Logout</span>
            </button>
          </div>
        </div>
        
        {/* Mobile navigation */}
        <nav className="md:hidden flex items-center gap-1 pb-3 overflow-x-auto">
          {navItems.map(item => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg transition-colors whitespace-nowrap
                  ${isActive
                    ? 'bg-white text-black'
                    : 'text-text-secondary hover:text-text-primary hover:bg-background-elevated'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{item.label}</span>
                {item.path === '/cart' && totalItems > 0 && (
                  <span className="ml-1 px-2 py-0.5 text-xs bg-white text-black rounded-full">
                    {totalItems}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
