import { jwtDecode } from 'jwt-decode';

/**
 * JWT Payload interface
 */
export interface JWTPayload {
  sub: string; // User ID
  preferred_username: string; // Username
  email?: string;
  realm_access?: {
    roles: string[];
  };
  iat?: number; // Issued at
  exp?: number; // Expiration
}

/**
 * Decoded user from JWT
 */
export interface DecodedUser {
  id: string;
  username: string;
  roles: string[];
  email?: string;
}

/**
 * Decode JWT token and extract user information
 */
export function decodeToken(token: string): DecodedUser {
  try {
    const payload: JWTPayload = jwtDecode(token);

    return {
      id: payload.sub,
      username: payload.preferred_username,
      roles: payload.realm_access?.roles || [],
      email: payload.email,
    };
  } catch (error) {
    console.error('Failed to decode token:', error);
    throw new Error('Invalid token');
  }
}

/**
 * Check if token is expired
 */
export function isTokenExpired(token: string): boolean {
  try {
    const payload: JWTPayload = jwtDecode(token);
    if (!payload.exp) return false;

    const currentTime = Math.floor(Date.now() / 1000);
    return payload.exp < currentTime;
  } catch {
    return true;
  }
}

/**
 * Check if token will expire soon (within 30 seconds buffer)
 * Used to determine if refresh is needed before making requests
 */
export function isTokenExpiringSoon(expiresAt: number | null): boolean {
  if (!expiresAt) return true;
  
  // Refresh 30 seconds before actual expiration
  const buffer = 30000;
  return Date.now() >= (expiresAt - buffer);
}
