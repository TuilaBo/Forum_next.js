'use client';

import React from 'react';
import { LoginForm } from '@/components/LoginForm';

/**
 * Login Page (/login)
 * Custom login form (not Keycloak redirect)
 * Sends credentials directly to API gateway
 */
export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Java Forum
          </h1>
          <p className="text-gray-600">Learning platform for Java developers</p>
        </div>

        <LoginForm />

        <div className="mt-6 pt-6 border-t border-gray-200 text-center text-sm text-gray-600">
          <p>Secure authentication via API Gateway</p>
        </div>
      </div>
    </div>
  );
}
