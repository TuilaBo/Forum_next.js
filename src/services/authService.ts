import axios, { AxiosError } from 'axios';
import { config, apiEndpoints } from '@/lib/config';
import { 
  saveAccessToken, 
  saveRefreshToken, 
  getAccessToken, 
  getRefreshToken,
  saveTokenExpiresAt,
  clearAuthTokens 
} from '@/lib/localStorage';
import { generateAuthorizationUrl } from '@/lib/pkce';

/**
 * User interface
 */
export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
}

/**
 * Auth response from server
 */
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  scope?: string;
}

/**
 * Register request
 */
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

/**
 * Login request
 */
export interface LoginRequest {
  username: string;
  password: string;
}

/**
 * Current user response
 */
export interface CurrentUser {
  id: string;
  username: string;
  email: string;
  realmRoles: {
    roles: string[];
  };
  resourceAccess: Record<string, any>;
  issuedAt: string;
  expiresAt: string;
}

/**
 * User profile from /users/me
 */
export interface UserProfile {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Update user profile request
 */
export interface UpdateUserProfileRequest {
  firstName: string;
  lastName: string;
  bio?: string;
}

/**
 * Keycloak token response
 */
export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope: string;
}

/**
 * Register new user
 * POST /auth/register
 * ✅ Tokens saved to localStorage, user info extracted from JWT
 */
export async function register(data: RegisterRequest): Promise<AuthResponse> {
  try {
    const response = await axios.post<any>(
      '/auth/register',
      data,
      {
        baseURL: config.api.baseUrl,
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('Register response received:', {
      status: response.status,
      headers: response.headers,
      data: response.data,
    });

    // Handle different response structures
    const responseData = response.data;
    
    // Normalize the response to match AuthResponse interface
    const normalizedResponse: AuthResponse = {
      accessToken: responseData.accessToken || responseData.token || responseData.access_token || '',
      refreshToken: responseData.refreshToken || responseData.refresh_token || '',
      tokenType: responseData.tokenType || responseData.token_type || 'Bearer',
      expiresIn: responseData.expiresIn || responseData.expires_in || 3600,
      scope: responseData.scope,
    };

    console.log('Normalized register response:', normalizedResponse);

    if (!normalizedResponse.accessToken) {
      throw new Error('Access token not found in register response. Response structure: ' + JSON.stringify(responseData));
    }

    // ✅ Save tokens to localStorage
    saveAccessToken(normalizedResponse.accessToken);
    saveRefreshToken(normalizedResponse.refreshToken);
    saveTokenExpiresAt(normalizedResponse.expiresIn);

    return normalizedResponse;
  } catch (error) {
    // Better error logging
    if (axios.isAxiosError(error)) {
      console.error('Register failed (Axios):', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
      });
      throw new Error(
        error.response?.data?.message ||
          error.message ||
          'Registration failed. Please try again.'
      );
    } else if (error instanceof Error) {
      console.error('Register failed (Error):', {
        name: error.name,
        message: error.message,
        stack: error.stack,
      });
      throw error;
    } else {
      console.error('Register failed (Unknown):', error);
      throw new Error('An unexpected error occurred during registration.');
    }
  }
}

/**
 * Login user
 * POST /auth/login
 * ✅ Tokens saved to localStorage, user info extracted from JWT
 */
export async function login(data: LoginRequest): Promise<AuthResponse> {
  try {
    // Log request data for debugging
    console.log('Login request data:', JSON.stringify(data));
    
    // ✅ Call internal Next.js API route to avoid CORS issues
    const authAxios = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const response = await authAxios.post<any>('/api/auth/login', data);

    console.log('Login response received:', {
      status: response.status,
      headers: response.headers,
      data: response.data,
    });

    // Handle different response structures
    // The API might return: 
    // 1. { accessToken, refreshToken, expiresIn, ... }
    // 2. { token, expires_in, ... }
    // 3. Direct token in response
    
    const responseData = response.data;
    
    // Normalize the response to match AuthResponse interface
    const normalizedResponse: AuthResponse = {
      accessToken: responseData.accessToken || responseData.token || responseData.access_token || '',
      refreshToken: responseData.refreshToken || responseData.refresh_token || '',
      tokenType: responseData.tokenType || responseData.token_type || 'Bearer',
      expiresIn: responseData.expiresIn || responseData.expires_in || 3600,
      scope: responseData.scope,
    };

    console.log('Normalized auth response:', normalizedResponse);

    if (!normalizedResponse.accessToken) {
      throw new Error('Access token not found in login response. Response structure: ' + JSON.stringify(responseData));
    }

    // ✅ Save tokens to localStorage
    saveAccessToken(normalizedResponse.accessToken);
    saveRefreshToken(normalizedResponse.refreshToken);
    saveTokenExpiresAt(normalizedResponse.expiresIn);
    
    // ✅ User info will be decoded from JWT token by AuthContext
    // (JWT contains: preferred_username, email, name, given_name, family_name, roles)

    return normalizedResponse;
  } catch (error) {
    // Better error logging - log entire error object
    console.error('========== LOGIN ERROR ==========');
    console.error('Raw error:', error);
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    console.error('=================================');
    
    if (axios.isAxiosError(error)) {
      const errorDetails = {
        isAxiosError: true,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message,
        code: error.code,
        endpoint: apiEndpoints.auth.login(),
        config: {
          url: error.config?.url,
          method: error.config?.method,
          baseURL: error.config?.baseURL,
        },
      };
      console.error('Login failed (Axios):', JSON.stringify(errorDetails, null, 2));
      console.table(errorDetails);

      // Extract any server-provided message first
      const data = error.response?.data as any;
      const serverMessage =
        typeof data === 'string'
          ? data
          : data?.message ||
            data?.error_description ||
            data?.error ||
            data?.detail ||
            data?.errors?.[0]?.message;
      
      // Log full error response for debugging
      if (error.response?.status === 500) {
        console.error('Backend Internal Error:', {
          status: error.response.status,
          data: error.response.data,
          code: data?.code,
          message: serverMessage,
        });
      }
      
      // Provide meaningful error messages
      let userMessage =
        serverMessage ||
        'Login failed. Please check your credentials.';

      if (error.code === 'ECONNREFUSED') {
        userMessage = `Cannot connect to API gateway at ${config.api.baseUrl}.`;
      } else if (error.code === 'ENOTFOUND') {
        userMessage = 'Server not found. Check your network and configuration.';
      } else if (error.response?.status === 401) {
        userMessage = serverMessage || 'Invalid username or password.';
      } else if (error.response?.status === 403) {
        userMessage = serverMessage || 'Access denied.';
      } else if (error.response?.status === 404) {
        userMessage = serverMessage || `Endpoint not found: ${apiEndpoints.auth.login()}`;
      } else if (error.response?.status === 500) {
        userMessage = serverMessage || 'Server error. Please try again later.';
      }

      throw new Error(userMessage);
    } else if (error instanceof Error) {
      console.error('Login failed (Error):', {
        name: error.name,
        message: error.message,
        stack: error.stack,
      });
      throw error;
    } else {
      console.error('Login failed (Unknown):', error);
      throw new Error('An unexpected error occurred during login.');
    }
  }
}

/**
 * Refresh access token
 * POST /auth/refresh
 * Automatically called when access token expires
 */
export async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  
  if (!refreshToken) {
    // No refresh token available, redirect to login
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    return null;
  }

  try {
    const response = await axios.post<any>(
      '/auth/refresh',
      { refreshToken },
      {
        baseURL: config.api.baseUrl,
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('Refresh token response received:', {
      status: response.status,
      data: response.data,
    });

    // Handle different response structures
    const responseData = response.data;
    
    // Normalize the response to match AuthResponse interface
    const normalizedResponse: AuthResponse = {
      accessToken: responseData.accessToken || responseData.token || responseData.access_token || '',
      refreshToken: responseData.refreshToken || responseData.refresh_token || '',
      tokenType: responseData.tokenType || responseData.token_type || 'Bearer',
      expiresIn: responseData.expiresIn || responseData.expires_in || 3600,
      scope: responseData.scope,
    };

    console.log('Normalized refresh response:', normalizedResponse);

    if (!normalizedResponse.accessToken) {
      throw new Error('Access token not found in refresh response. Response structure: ' + JSON.stringify(responseData));
    }

    // ✅ Update tokens in localStorage
    saveAccessToken(normalizedResponse.accessToken);
    saveRefreshToken(normalizedResponse.refreshToken);
    saveTokenExpiresAt(normalizedResponse.expiresIn);

    return normalizedResponse.accessToken;
  } catch (error) {
    console.error('Failed to refresh token:', error);
    
    // Refresh token is also expired, clear all tokens and redirect to login
    clearAuthTokens();
    
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    
    return null;
  }
}

/**
 * Get current user info (JWT decoded)
 * GET /users/me
 * Requires authorization header with access token
 */
export async function getCurrentUser(): Promise<CurrentUser> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }
    const response = await axios.get<CurrentUser>(
      '/users/me',
      {
        baseURL: config.api.baseUrl,
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to get current user:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Get user profile
 * GET /users/me
 * Returns full user profile with avatar, bio, etc.
 */
export async function getUserProfile(): Promise<UserProfile> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }
    const response = await axios.get<UserProfile>(
      '/users/me',
      {
        baseURL: config.api.baseUrl,
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to get user profile:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Update user profile
 * PUT /users/me
 */
export async function updateUserProfile(data: UpdateUserProfileRequest): Promise<UserProfile> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }
    const response = await axios.put<UserProfile>(
      '/users/me',
      data,
      {
        baseURL: config.api.baseUrl,
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to update user profile:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Upload avatar
 * POST /users/me/avatar
 */
export async function uploadAvatar(file: File): Promise<UserProfile> {
  try {
    const token = getAccessToken();
    if (!token) {
      throw new Error('No access token found');
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      throw new Error('File must be an image (JPEG, PNG, GIF, WEBP)');
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('File size must not exceed 5MB');
    }

    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post<UserProfile>(
      '/users/me/avatar',
      formData,
      {
        baseURL: config.api.baseUrl,
        timeout: 60000,
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('Failed to upload avatar:', axiosError.response?.data || error);
    throw error;
  }
}

/**
 * Initialize Keycloak login
 * Generates PKCE parameters and redirects to Keycloak
 */
export async function initiateKeycloakLogin(): Promise<void> {
  const keycloakAuthUrl = config.keycloak.authServerUrl;
  const realm = config.keycloak.realm;
  const clientId = config.keycloak.clientId;
  const redirectUri = config.keycloak.redirectUri;

  if (!keycloakAuthUrl || !realm || !clientId || !redirectUri) {
    throw new Error('Missing Keycloak configuration');
  }

  const { url, codeVerifier } = await generateAuthorizationUrl(
    keycloakAuthUrl,
    realm,
    clientId,
    redirectUri
  );

  // Store code verifier in sessionStorage for later exchange
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('pkce_code_verifier', codeVerifier);
  }

  // Redirect to Keycloak
  window.location.href = url;
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeCodeForToken(code: string): Promise<TokenResponse> {
  const keycloakAuthUrl = config.keycloak.authServerUrl;
  const realm = config.keycloak.realm;
  const clientId = config.keycloak.clientId;
  const redirectUri = config.keycloak.redirectUri;

  if (!keycloakAuthUrl || !realm || !clientId || !redirectUri) {
    throw new Error('Missing Keycloak configuration');
  }

  // Retrieve code verifier from sessionStorage
  const codeVerifier =
    typeof window !== 'undefined'
      ? sessionStorage.getItem('pkce_code_verifier')
      : null;

  if (!codeVerifier) {
    throw new Error('Code verifier not found. Please login again.');
  }

  const tokenUrl = `${keycloakAuthUrl}/realms/${realm}/protocol/openid-connect/token`;

  const params = new URLSearchParams({
    client_id: clientId,
    code,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });

  try {
    const response = await axios.post<TokenResponse>(tokenUrl, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    // Clear code verifier after successful exchange
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('pkce_code_verifier');
    }

    return response.data;
  } catch (error) {
    console.error('Failed to exchange code for token:', error);
    throw new Error('Authentication failed');
  }
}
