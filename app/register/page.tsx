'use client';

import React from 'react';
import { RegisterForm } from '@/components/RegisterForm';

/**
 * Register Page (/register)
 * Custom registration form
 * Sends registration data directly to API gateway
 */
export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Create Account
          </h1>
          <p className="text-gray-600">Join the Java Forum community</p>
        </div>

        <RegisterForm />

        <div className="mt-6 pt-6 border-t border-gray-200 text-center text-sm text-gray-600">
          <p>Secure registration via API Gateway</p>
        </div>
      </div>
    </div>
  );
}
