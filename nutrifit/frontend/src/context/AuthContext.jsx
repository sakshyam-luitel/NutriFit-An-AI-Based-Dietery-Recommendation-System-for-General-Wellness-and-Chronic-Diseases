/**
 * AuthContext - FIXED VERSION
 * 
 * This version properly handles:
 * - 404 errors on /api/auth/me/
 * - 401 errors when not authenticated
 * - Graceful fallback when user check fails
 * 
 * Replace your existing AuthContext.jsx with this file
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import * as authApi from '../api/auth';

const AuthContext = createContext(null);

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, isLoading: true, error: null };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    // Check for existing session on mount
    const checkAuth = async () => {
      // First check if we have a token
      if (!authApi.isAuthenticated()) {
        // No token, user is not authenticated
        dispatch({ type: 'SET_LOADING', payload: false });
        return;
      }

      try {
        // We have a token, try to get user info
        const user = await authApi.getCurrentUser();
        dispatch({ type: 'AUTH_SUCCESS', payload: user });
      } catch (error) {
        console.warn('Auth check failed:', error?.message || error);
        
        // Check if it's a 401 (unauthorized) or 404 (endpoint not found)
        const status = error?.response?.status;
        
        if (status === 401 || status === 403) {
          // Token is invalid or expired, clear it
          authApi.logout();
        }
        
        // For 404, the endpoint might not exist, but we shouldn't crash
        // Just mark as not authenticated
        dispatch({ type: 'AUTH_FAILURE', payload: null });
      }
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const data = await authApi.login(email, password);
      dispatch({ type: 'AUTH_SUCCESS', payload: data.user });
      return data;
    } catch (error) {
      const errorMessage = error?.response?.data?.error 
        || error?.response?.data?.detail
        || error?.message 
        || 'Invalid credentials';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  const register = async (username, email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const data = await authApi.register(username, email, password);
      dispatch({ type: 'AUTH_SUCCESS', payload: data.user });
      return data;
    } catch (error) {
      const errorMessage = error?.response?.data?.errors
        || error?.response?.data?.detail
        || error?.message
        || 'Registration failed';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  const googleLogin = async (credential) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const data = await authApi.googleAuth(credential);
      dispatch({ type: 'AUTH_SUCCESS', payload: data.user });
      return data;
    } catch (error) {
      const errorMessage = error?.response?.data?.error
        || error?.message
        || 'Google login failed';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  const logout = () => {
    authApi.logout();
    dispatch({ type: 'LOGOUT' });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    login,
    register,
    googleLogin,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
