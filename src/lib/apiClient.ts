import axios, { AxiosInstance, AxiosError } from 'axios';
import { config } from '@/lib/config';

/**
 * Create Axios API client with auth interceptors
 * Automatically attaches Bearer token to requests
 * Automatically refreshes token before expiration
 * Handles 401 responses by redirecting to login
 */

let apiClient: AxiosInstance | null = null;
let authStore: { getToken: () => string | null; logout: () => void } | null = null;

/**
 * Initialize API client
 * Call this from AuthContext or App setup
 */
export function initializeApiClient(
  getToken: () => string | null,
  logout: () => void,
  baseURL?: string
): AxiosInstance {
  authStore = { getToken, logout };

  apiClient = axios.create({
    baseURL: baseURL || config.api.baseUrl,
    timeout: config.api.timeout,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  /**
   * Request interceptor: 
   * 1. Check if token is expiring soon and refresh if needed
   * 2. Attach Authorization header with token
   */
  apiClient.interceptors.request.use(
    async (config) => {
      try {
        const { getTokenExpiresAt, getRefreshToken } = await import('@/lib/localStorage');
        const { isTokenExpiringSoon } = await import('@/lib/jwt');
        
        const expiresAt = getTokenExpiresAt();
        const refreshToken = getRefreshToken();
        
        // Check if token is expiring soon (within 30 seconds)
        if (isTokenExpiringSoon(expiresAt) && refreshToken) {
          const { refreshAccessToken } = await import('@/services/authService');
          const newToken = await refreshAccessToken();
          
          if (newToken) {
            config.headers.Authorization = `Bearer ${newToken}`;
            return config;
          }
        }
        
        // Use current token
        const token = getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        
        return config;
      } catch (error) {
        console.error('Error in request interceptor:', error);
        const token = getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      }
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  /**
   * Response interceptor: Handle 401 by refreshing token or redirecting to login
   */
  apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as any;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          // Try to refresh token
          const { refreshAccessToken } = await import('@/services/authService');
          const newToken = await refreshAccessToken();

          if (newToken) {
            // Retry original request with new token
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient!(originalRequest);
          }
        } catch (refreshError) {
          console.error('Failed to refresh token:', refreshError);
        }

        // Refresh failed or no refresh token, logout
        if (authStore) {
          authStore.logout();
        }

        // Redirect to login
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }

      return Promise.reject(error);
    }
  );

  return apiClient;
}

/**
 * Get or create API client
 */
export function getApiClient(): AxiosInstance {
  if (!apiClient) {
    throw new Error('API client not initialized. Call initializeApiClient first.');
  }
  return apiClient;
}

/**
 * API response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  status: number;
}
