'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { createPostWithImages } from '@/services/postsService';
import { initializeApiClient } from '@/lib/apiClient';

/**
 * Create Post Page (/posts/new)
 * Protected route - form to create a new forum post
 * Accessible only to users with STUDENT or ADMIN roles
 */
function CreatePostContent() {
  const router = useRouter();
  const { user, logout, accessToken } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };
  const [formData, setFormData] = useState({
    title: '',
    content: '',
  });
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize API client
  React.useEffect(() => {
    if (accessToken) {
      initializeApiClient(
        () => accessToken,
        logout
      );
    }
  }, [accessToken, logout]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Validate file types
    const validFiles = files.filter(file => {
      const isValid = file.type.startsWith('image/');
      if (!isValid) {
        setError(`${file.name} is not a valid image file`);
      }
      return isValid;
    });

    if (validFiles.length + selectedFiles.length > 5) {
      setError('Maximum 5 images allowed');
      return;
    }

    setSelectedFiles(prev => [...prev, ...validFiles]);

    // Create preview URLs
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrls(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.title.trim()) {
      setError('Please enter a title');
      return;
    }

    if (!formData.content.trim()) {
      setError('Please enter content');
      return;
    }

    if (formData.title.length < 5) {
      setError('Title must be at least 5 characters');
      return;
    }

    if (formData.content.length < 20) {
      setError('Content must be at least 20 characters');
      return;
    }

    setIsSubmitting(true);

    try {
      await createPostWithImages(
        {
          title: formData.title.trim(),
          content: formData.content.trim(),
        },
        selectedFiles.length > 0 ? selectedFiles : undefined
      );

      // Success - redirect to home
      router.push('/');
    } catch (err) {
      console.error('Failed to create post:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to create post'
      );
      setIsSubmitting(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-black">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
        
        {/* Code-like pattern */}
        <div className="absolute inset-0 opacity-5">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-create" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-create)" />
          </svg>
        </div>
      </div>

      {/* Header */}
      <header className="relative border-b border-slate-700/50 backdrop-blur-md bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
                  <div className="relative px-4 py-2 bg-slate-900 rounded-lg">
                    <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                      {'{}'} Java Forum
                    </span>
                  </div>
                </div>
                <p className="text-slate-400 text-sm hidden sm:block">Code. Learn. Share.</p>
              </Link>
            </div>

            {/* User Info & Logout */}
            <div className="flex items-center gap-4">
              {user && (
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-semibold text-slate-200">
                    @{user.username}
                  </p>
                  <p className="text-xs text-blue-400">
                    {user.roles.join(', ')}
                  </p>
                </div>
              )}
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-all duration-300 text-sm font-semibold shadow-lg hover:shadow-red-500/50"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back Button */}
        <Link 
          href="/" 
          className="inline-flex items-center text-blue-400 hover:text-blue-300 mb-8 transition-colors group"
        >
          <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
          Back to Home
        </Link>

        {/* Form Container */}
        <div className="bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-xl p-8 shadow-2xl">
          <h2 className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text mb-8">
            Create New Discussion
          </h2>

          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-700/50 rounded-lg backdrop-blur-md">
              <p className="text-red-400 font-semibold text-lg">⚠️ Error</p>
              <p className="text-red-300 text-sm mt-2">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title Field */}
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-semibold text-slate-200 mb-2"
              >
                Title <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter post title (minimum 5 characters)"
                disabled={isSubmitting}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-slate-800 disabled:cursor-not-allowed"
                required
              />
              <p className="text-xs text-slate-400 mt-1">
                {formData.title.length} characters
              </p>
            </div>

            {/* Content Field */}
            <div>
              <label
                htmlFor="content"
                className="block text-sm font-semibold text-slate-200 mb-2"
              >
                Content <span className="text-red-400">*</span>
              </label>
              <textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={handleChange}
                placeholder="Enter post content (minimum 20 characters)"
                rows={10}
                disabled={isSubmitting}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none disabled:bg-slate-800 disabled:cursor-not-allowed"
                required
              />
              <p className="text-xs text-slate-400 mt-1">
                {formData.content.length} characters
              </p>
            </div>

            {/* Images Upload Field */}
            <div>
              <label
                htmlFor="images"
                className="block text-sm font-semibold text-slate-200 mb-2"
              >
                Images <span className="text-slate-400">(Optional, max 5)</span>
              </label>
              <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer bg-slate-900/50">
                <input
                  type="file"
                  id="images"
                  name="images"
                  multiple
                  accept="image/*"
                  onChange={handleFileSelect}
                  disabled={isSubmitting || selectedFiles.length >= 5}
                  className="hidden"
                />
                <label htmlFor="images" className="cursor-pointer block">
                  <div className="text-5xl mb-3">🖼️</div>
                  <p className="text-slate-200 font-semibold">Click to select images</p>
                  <p className="text-slate-400 text-sm mt-1">or drag and drop</p>
                  <p className="text-slate-500 text-xs mt-2">
                    Supported: JPG, PNG, GIF, WebP (Max 5 images)
                  </p>
                </label>
              </div>

              {/* Image Previews */}
              {previewUrls.length > 0 && (
                <div className="mt-6">
                  <p className="text-sm font-semibold text-slate-200 mb-4">
                    Selected Images ({previewUrls.length}/5)
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {previewUrls.map((url, index) => (
                      <div
                        key={index}
                        className="relative group rounded-lg overflow-hidden bg-slate-900 border border-slate-700 hover:border-blue-500 transition-all"
                      >
                        <img
                          src={url}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                          title="Remove image"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex gap-4 pt-8 border-t border-slate-700">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex-1 py-3 px-6 rounded-lg font-semibold text-white transition-all duration-200 shadow-lg ${
                  isSubmitting
                    ? 'bg-slate-700 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 active:scale-95'
                }`}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></span>
                    Creating...
                  </span>
                ) : (
                  'Create Post'
                )}
              </button>
              <button
                type="button"
                onClick={() => router.push('/')}
                disabled={isSubmitting}
                className="flex-1 py-3 px-6 rounded-lg font-semibold text-slate-300 border border-slate-600 hover:bg-slate-700 hover:text-white transition-colors disabled:bg-slate-800 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>

      <style jsx>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}

/**
 * Wrap with ProtectedRoute to ensure authentication
 * All authenticated users can create posts
 */
export default function CreatePostPage() {
  return (
    <ProtectedRoute>
      <CreatePostContent />
    </ProtectedRoute>
  );
}
