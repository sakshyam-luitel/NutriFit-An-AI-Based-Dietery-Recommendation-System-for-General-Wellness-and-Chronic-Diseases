/**
 * Cart API functions.
 */

import apiClient from './client'

export async function getCart() {
  return apiClient.get('/cart/')
}

export async function addToCart(recipeId, quantity = 1) {
  return apiClient.post('/cart/', {
    recipe_id: recipeId,
    quantity,
  })
}

export async function removeFromCart(itemId) {
  return apiClient.delete(`/cart/items/${itemId}/`)
}

export async function clearCart() {
  return apiClient.delete('/cart/')
}
