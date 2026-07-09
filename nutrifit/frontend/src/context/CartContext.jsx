/**
 * Cart context for managing shopping cart state.
 */

import React, { createContext, useContext, useReducer, useCallback } from 'react'
import * as cartApi from '../api/cart'

const CartContext = createContext(null)

const initialState = {
  items: [],
  totalItems: 0,
  nutritionTotals: null,
  isLoading: false,
  error: null,
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'CART_LOADING':
      return { ...state, isLoading: true, error: null }
    case 'CART_LOADED':
      return {
        ...state,
        items: action.payload.items,
        totalItems: action.payload.total_items,
        nutritionTotals: action.payload.nutrition_totals,
        isLoading: false,
        error: null,
      }
    case 'CART_ERROR':
      return { ...state, isLoading: false, error: action.payload }
    case 'ITEM_ADDED':
      return { ...state, totalItems: state.totalItems + 1 }
    case 'ITEM_REMOVED':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload),
        totalItems: Math.max(0, state.totalItems - 1),
      }
    case 'CART_CLEARED':
      return { ...state, items: [], totalItems: 0, nutritionTotals: null }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)
  
  const fetchCart = useCallback(async () => {
    dispatch({ type: 'CART_LOADING' })
    try {
      const data = await cartApi.getCart()
      dispatch({ type: 'CART_LOADED', payload: data })
    } catch (error) {
      dispatch({ type: 'CART_ERROR', payload: error.message })
    }
  }, [])
  
  const addToCart = useCallback(async (recipeId, quantity = 1) => {
    try {
      await cartApi.addToCart(recipeId, quantity)
      dispatch({ type: 'ITEM_ADDED' })
      // Refresh cart to get updated data
      fetchCart()
      return true
    } catch (error) {
      dispatch({ type: 'CART_ERROR', payload: error.message })
      return false
    }
  }, [fetchCart])
  
  const removeFromCart = useCallback(async (itemId) => {
    try {
      await cartApi.removeFromCart(itemId)
      dispatch({ type: 'ITEM_REMOVED', payload: itemId })
      // Refresh cart to get updated totals
      fetchCart()
      return true
    } catch (error) {
      dispatch({ type: 'CART_ERROR', payload: error.message })
      return false
    }
  }, [fetchCart])
  
  const clearCart = useCallback(async () => {
    try {
      await cartApi.clearCart()
      dispatch({ type: 'CART_CLEARED' })
      return true
    } catch (error) {
      dispatch({ type: 'CART_ERROR', payload: error.message })
      return false
    }
  }, [])
  
  const value = {
    ...state,
    fetchCart,
    addToCart,
    removeFromCart,
    clearCart,
  }
  
  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export default CartContext
