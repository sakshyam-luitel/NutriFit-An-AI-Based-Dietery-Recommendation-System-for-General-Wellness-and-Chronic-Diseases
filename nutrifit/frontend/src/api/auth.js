/**
 * Authentication API - FIXED VERSION
 * 
 * This version includes proper error handling for all auth endpoints
 * Replace your existing auth.js with this file
 */

import apiClient from './client';

export async function register(username, email, password) {
  try {
    const data = await apiClient.post('/auth/registration/', {
      username,
      email,
      password,
    });
    apiClient.setTokens(data.access, data.refresh);
    return data;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}

export async function login(email, password) {
  try {
    const data = await apiClient.post('/auth/login/', {
      email,
      password,
    });
    apiClient.setTokens(data.access, data.refresh);
    return data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

export async function googleAuth(credential) {
  try {
    const data = await apiClient.post('/auth/google/', {
      credential,
    });
    apiClient.setTokens(data.access, data.refresh);
    return data;
  } catch (error) {
    console.error('Google auth error:', error);
    throw error;
  }
}

export async function getCurrentUser() {
  try {
    return await apiClient.get('/auth/user/');
  } catch (error) {
    console.error('Get current user error:', error);
    throw error;
  }
}

export async function refreshToken() {
  try {
    return await apiClient.refreshAccessToken();
  } catch (error) {
    console.error('Token refresh error:', error);
    throw error;
  }
}

export function logout() {
  apiClient.clearTokens();
}

export function isAuthenticated() {
  return !!apiClient.getAccessToken();
}

export function getAccessToken() {
  return apiClient.getAccessToken();
}
