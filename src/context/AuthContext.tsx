'use client';

import React, { createContext, useState, useCallback, useEffect, useContext } from 'react';
import { DecodedUser, decodeToken, isTokenExpired } from '@/lib/jwt';
import {
  getAccessToken,
  getRefreshToken,
  getTokenExpiresAt,
  saveAccessToken,
  saveTokenExpiresAt,
  clearAuthTokens,
} from '@/lib/localStorage';

/**
 * Auth Context interface
 */
export interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  accessToken: string | null;
  user: DecodedUser | null;
  login: (token: string) => void;
  logout: () => void;
  setToken: (token: string | null) => void;
}

/**
 * Create Auth Context
 */
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Auth Provider Props
 */
interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * Auth Provider Component
 * Manages authentication state and provides auth context to the app
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<DecodedUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth state from localStorage and memory
  useEffect(() => {
    const initAuth = async () => {
      // ✅ Try to restore from localStorage
      const storedToken = getAccessToken();
      const storedRefreshToken = getRefreshToken();

      if (storedToken && !isTokenExpired(storedToken)) {
        try {
          const decodedUser = decodeToken(storedToken);
          setAccessToken(storedToken);
          setUser(decodedUser);
        } catch (error) {
          console.error('Failed to decode stored token:', error);
          clearAuthTokens();
        }
      } else if (storedToken && isTokenExpired(storedToken) && storedRefreshToken) {
        // Try to refresh expired token
        try {
          const { refreshAccessToken } = await import('@/services/authService');
          const newToken = await refreshAccessToken();
          
          if (newToken) {
            const decodedUser = decodeToken(newToken);
            setAccessToken(newToken);
            setUser(decodedUser);
          } else {
            clearAuthTokens();
          }
        } catch (error) {
          console.error('Failed to refresh token:', error);
          clearAuthTokens();
        }
      } else if (storedToken) {
        // Token expired and no refresh token, clear it
        clearAuthTokens();
      }

      setIsLoading(false);

      // Initialize API client after auth state is ready
      try {
        const { initializeApiClient } = await import('@/lib/apiClient');
        initializeApiClient(
          () => getAccessToken(),
          () => {
            setAccessToken(null);
            setUser(null);
            clearAuthTokens();
          }
        );
      } catch (error) {
        console.error('Failed to initialize API client:', error);
      }
    };

    initAuth();
  }, []);

  /**
   * Logout: Clear token and user info
   * ✅ Clears localStorage
   */
  const logout = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    // ✅ Clear localStorage
    clearAuthTokens();
  }, []);

  /**
   * Login: Set access token and decode user info
   * ✅ Saves token and expiration time to localStorage
   */
  const login = useCallback((token: string) => {
    try {
      if (isTokenExpired(token)) {
        console.error('Token is expired');
        logout();
        return;
      }

      const decodedUser = decodeToken(token);
      setAccessToken(token);
      setUser(decodedUser);

      // ✅ Save to localStorage
      saveAccessToken(token);
    } catch (error) {
      console.error('Failed to login:', error);
      logout();
    }
  }, [logout]);

  /**
   * Set token directly (used by auth callback)
   */
  const setToken = useCallback((token: string | null) => {
    if (token) {
      login(token);
    } else {
      logout();
    }
  }, [login, logout]);

  const value: AuthContextType = {
    isAuthenticated: !!accessToken && !!user,
    isLoading,
    accessToken,
    user,
    login,
    logout,
    setToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to use Auth Context
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
