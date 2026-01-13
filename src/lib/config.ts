/**
 * Application Configuration
 * Centralized configuration for API endpoints and Keycloak
 * Change URLs here to update all API calls throughout the app
 */

export const config = {
  // Keycloak OAuth Configuration
  keycloak: {
    authServerUrl: process.env.NEXT_PUBLIC_KEYCLOAK_AUTH_SERVER_URL || 'http://localhost:8080',
    realm: process.env.NEXT_PUBLIC_KEYCLOAK_REALM || 'school-forum',
    clientId: process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID || 'forum-frontend',
    redirectUri: process.env.NEXT_PUBLIC_KEYCLOAK_REDIRECT_URI || 'http://localhost:3000/auth/callback',
  },

  // API Gateway Configuration - ✅ All calls go through this gateway
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:8088',
    timeout: 10000, // 10 seconds
  },

  // Application Configuration
  app: {
    name: process.env.NEXT_PUBLIC_APP_NAME || 'Java Forum',
    environment: process.env.NODE_ENV || 'development',
  },
} as const;

/**
 * API Endpoints - Convenience functions for building URLs
 * ✅ All endpoints go through gateway: http://localhost:8088
 */
export const apiEndpoints = {
  // ✅ Auth endpoints
  auth: {
    login: () => `${config.api.baseUrl}/auth/login`,
    register: () => `${config.api.baseUrl}/auth/register`,
    refresh: () => `${config.api.baseUrl}/auth/refresh`,
    me: () => `${config.api.baseUrl}/users/me`,
  },

  // ✅ User endpoints
  users: {
    me: () => `${config.api.baseUrl}/users/me`,
    updateMe: () => `${config.api.baseUrl}/users/me`,
    uploadAvatar: () => `${config.api.baseUrl}/users/me/avatar`,
  },

  // ✅ Posts endpoints
  posts: {
    list: () => `${config.api.baseUrl}/posts`,
    create: () => `${config.api.baseUrl}/posts`,
    createWithImages: () => `${config.api.baseUrl}/posts/with-images`,
    uploadImages: () => `${config.api.baseUrl}/posts/upload-images`,
    getById: (id: string) => `${config.api.baseUrl}/posts/${id}`,
    update: (id: string) => `${config.api.baseUrl}/posts/${id}`,
    delete: (id: string) => `${config.api.baseUrl}/posts/${id}`,
    myPosts: () => `${config.api.baseUrl}/posts/my-posts`,
    approve: (id: string) => `${config.api.baseUrl}/posts/${id}/approve`,
    reject: (id: string) => `${config.api.baseUrl}/posts/${id}/reject`,
  },

  // ✅ Comments endpoints
  comments: {
    create: () => `${config.api.baseUrl}/comments`,
    getByPost: (postId: string) => `${config.api.baseUrl}/comments/post/${postId}`,
  },

  // ✅ Notifications endpoints
  notifications: {
    list: () => `${config.api.baseUrl}/notifications`,
  },
} as const;
