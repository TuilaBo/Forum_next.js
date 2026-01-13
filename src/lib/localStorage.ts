/**
 * localStorage utility for token management
 * Safely handles storing and retrieving tokens with SSR compatibility
 */

const TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const TOKEN_EXPIRES_AT_KEY = 'tokenExpiresAt';
const USER_KEY = 'user';

/**
 * Check if running in browser
 */
function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Save access token to localStorage
 */
export function saveAccessToken(token: string): void {
  if (isBrowser()) {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

/**
 * Get access token from localStorage
 */
export function getAccessToken(): string | null {
  if (isBrowser()) {
    return localStorage.getItem(TOKEN_KEY);
  }
  return null;
}

/**
 * Save refresh token to localStorage
 */
export function saveRefreshToken(token: string): void {
  if (isBrowser()) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  }
}

/**
 * Get refresh token from localStorage
 */
export function getRefreshToken(): string | null {
  if (isBrowser()) {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }
  return null;
}

/**
 * Save token expiration time to localStorage
 */
export function saveTokenExpiresAt(expiresIn: number): void {
  if (isBrowser()) {
    const expiresAt = Date.now() + expiresIn * 1000;
    localStorage.setItem(TOKEN_EXPIRES_AT_KEY, String(expiresAt));
  }
}

/**
 * Get token expiration time from localStorage
 */
export function getTokenExpiresAt(): number | null {
  if (isBrowser()) {
    const expiresAt = localStorage.getItem(TOKEN_EXPIRES_AT_KEY);
    return expiresAt ? parseInt(expiresAt, 10) : null;
  }
  return null;
}

/**
 * Save user data to localStorage
 */
export function saveUser(user: any): void {
  if (isBrowser()) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

/**
 * Get user data from localStorage
 */
export function getUser(): any {
  if (isBrowser()) {
    const user = localStorage.getItem(USER_KEY);
    // Handle cases where localStorage returns "undefined" string
    if (!user || user === 'undefined') {
      return null;
    }
    try {
      return JSON.parse(user);
    } catch (error) {
      console.error('Failed to parse user from localStorage:', error);
      return null;
    }
  }
  return null;
}

/**
 * Clear all auth data from localStorage
 */
export function clearAuthTokens(): void {
  if (isBrowser()) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(TOKEN_EXPIRES_AT_KEY);
    localStorage.removeItem(USER_KEY);
  }
}
