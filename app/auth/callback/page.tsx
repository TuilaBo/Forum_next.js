'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { exchangeCodeForToken } from '@/services/authService';
import { useAuth } from '@/context/AuthContext';

/**
 * Auth Callback Page (/auth/callback)
 * Handles OAuth2 callback from Keycloak
 * Exchanges authorization code for access token
 * Stores token in memory and redirects to home page
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setToken } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get('code');
        const errorParam = searchParams.get('error');

        // Check for error from Keycloak
        if (errorParam) {
          const errorDescription = searchParams.get('error_description');
          throw new Error(
            errorDescription || errorParam || 'Authentication failed'
          );
        }

        // Check for authorization code
        if (!code) {
          throw new Error('No authorization code received');
        }

        // Exchange code for token
        const tokenResponse = await exchangeCodeForToken(code);

        // Store token in Auth Context (memory only)
        setToken(tokenResponse.access_token);

        // Small delay to ensure state update
        setTimeout(() => {
          router.push('/');
        }, 100);
      } catch (err) {
        setIsProcessing(false);
        setError(err instanceof Error ? err.message : 'Authentication failed');
        console.error('Auth callback error:', err);
      }
    };

    handleCallback();
  }, [searchParams, setToken, router]);

  if (isProcessing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900">
            Processing authentication...
          </h2>
          <p className="text-gray-600 mt-2">Please wait while we complete your login.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
        <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-lg">
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            Authentication Error
          </h1>
          <p className="text-gray-700 mb-6">{error}</p>
          <button
            onClick={() => router.push('/login')}
            className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return null;
}
