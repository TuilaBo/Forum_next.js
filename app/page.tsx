'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { fetchPosts, Post } from '@/services/postsService';
import { initializeApiClient } from '@/lib/apiClient';
import { config } from '@/lib/config';
import { getUserProfile, UserProfile } from '@/services/authService';

function HomePageContent() {
  const router = useRouter();
  const { user, logout, isLoading, accessToken, isAuthenticated } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (accessToken) {
      initializeApiClient(
        () => accessToken,
        logout
      );
    }
  }, [accessToken, logout]);

  useEffect(() => {
    const loadUserProfile = async () => {
      if (!accessToken || !isAuthenticated) return;
      
      try {
        const profile = await getUserProfile();
        setUserProfile(profile);
      } catch (error) {
        console.error('Failed to load user profile:', error);
      }
    };

    loadUserProfile();
  }, [accessToken, isAuthenticated]);

  useEffect(() => {
    const loadPosts = async () => {
      if (!accessToken) return;

      try {
        setPostsLoading(true);
        setPostsError(null);
        const response = await fetchPosts(currentPage, pageSize, 'createdAt', 'DESC');
        // response.content contains the posts array
        setPosts(response.content || []);
        setFilteredPosts(response.content || []);
        setTotalPages(response.totalPages || 1);
      } catch (error) {
        console.error('Failed to load posts:', error);
        setPostsError(
          error instanceof Error ? error.message : 'Failed to load posts'
        );
      } finally {
        setPostsLoading(false);
      }
    };

    loadPosts();
  }, [accessToken, currentPage, pageSize]);

  // Filter posts based on search term (client-side filtering for current page)
  useEffect(() => {
    const filtered = posts.filter(post =>
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.authorUsername.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPosts(filtered);
  }, [searchTerm, posts]);

  // Allow all authenticated users to create posts
  const canCreatePost = isAuthenticated;

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-slate-300 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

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
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
      </div>

      {/* Header */}
      <header className="relative border-b border-slate-700/50 backdrop-blur-md bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
                <div className="relative px-4 py-2 bg-slate-900 rounded-lg">
                  <span className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    {'{}'} Java Forum
                  </span>
                </div>
              </div>
              <p className="text-slate-400 text-sm hidden sm:block">Code. Learn. Share.</p>
            </div>

            {/* User Info & Logout */}
            <div className="flex items-center gap-4">
              {user && (
                <Link 
                  href="/profile"
                  className="flex items-center gap-3 bg-slate-800/50 backdrop-blur-md border border-slate-700/50 rounded-lg px-4 py-2 hover:bg-slate-800/70 transition-colors cursor-pointer"
                >
                  {userProfile?.avatarUrl ? (
                    <img
                      src={userProfile.avatarUrl}
                      alt={user.username}
                      className="w-10 h-10 rounded-full object-cover border-2 border-slate-600"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-bold text-slate-100">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="text-left hidden sm:block">
                    <p className="text-sm font-semibold text-slate-200">
                      {user.username}
                    </p>
                    <p className="text-xs text-blue-400">
                      {user.roles.filter(r => r.startsWith('ROLE_')).map(r => r.replace('ROLE_', '')).join(', ') || user.roles[0]}
                    </p>
                  </div>
                </Link>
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
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Create Post Section */}
        {canCreatePost && (
          <div className="mb-12 transform transition hover:scale-102">
            <Link
              href="/posts/new"
              className="group relative inline-block"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-lg blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative px-8 py-4 bg-slate-900 rounded-lg flex items-center gap-2 font-semibold text-white hover:text-blue-300 transition-colors">
                <span className="text-xl">+</span> Create New Discussion
              </div>
            </Link>
          </div>
        )}

        {/* Search and Stats */}
        <div className="mb-8">
          <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 rounded-lg p-6 mb-6">
            <input
              type="text"
              placeholder="Search discussions by title, content, or author..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            <div className="mt-4 flex gap-4 text-sm text-slate-400">
              <span>📊 Showing: <span className="text-slate-200 font-semibold">{posts.length}</span> posts</span>
              {searchTerm && (
                <span>🔍 Filtered: <span className="text-slate-200 font-semibold">{filteredPosts.length}</span></span>
              )}
            </div>
          </div>
        </div>

        {/* Posts Section */}
        <div>
          <h2 className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text mb-8">
            Latest Discussions
          </h2>

          {postsLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                <p className="text-slate-400">Loading discussions...</p>
              </div>
            </div>
          ) : postsError ? (
            <div className="p-8 bg-red-900/20 border border-red-700/50 rounded-lg backdrop-blur-md">
              <p className="text-red-400 font-semibold text-lg">⚠️ Error loading discussions</p>
              <p className="text-red-300 text-sm mt-2">{postsError}</p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="p-16 text-center bg-slate-800/30 backdrop-blur-md border border-slate-700/50 rounded-lg">
              <p className="text-slate-400 text-xl mb-2">
                {searchTerm ? '🔍 No discussions found' : '📝 No discussions yet'}
              </p>
              <p className="text-slate-500 text-sm">
                {searchTerm 
                  ? 'Try adjusting your search terms' 
                  : 'Be the first to start a discussion!'}
              </p>
            </div>
          ) : (
            <div className="grid gap-6">
              {filteredPosts.map((post, index) => (
                <article
                  key={post.id}
                  className="group relative bg-slate-800/40 backdrop-blur-md border border-slate-700/50 rounded-lg p-6 hover:border-blue-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/10 transform hover:-translate-y-1"
                  style={{
                    animation: `slideUp 0.5s ease-out ${index * 0.05}s both`
                  }}
                >
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 to-purple-600/0 group-hover:from-blue-600/10 group-hover:to-purple-600/10 rounded-lg transition-all duration-300 pointer-events-none"></div>
                  
                  <div className="relative z-10">
                    {/* Post Header */}
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-xl font-bold text-slate-100 group-hover:text-blue-300 transition-colors flex-1 line-clamp-2">
                        {post.title}
                      </h3>
                      <span className="text-xs bg-blue-600/30 text-blue-300 px-3 py-1 rounded-full ml-3 whitespace-nowrap">
                        #{String(post.id).slice(0, 8)}
                      </span>
                    </div>

                    {/* Post Content */}
                    <p className="text-slate-300 mb-4 line-clamp-3 leading-relaxed">
                      {post.content}
                    </p>

                    {/* Post Footer */}
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-4 text-slate-400">
                        <div className="flex items-center gap-1">
                          <span>👤</span>
                          <span className="font-semibold text-slate-300">{post.author}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>📅</span>
                          <span>{new Date(post.createdAt).toLocaleDateString('vi-VN')}</span>
                        </div>
                      </div>
                      <Link
                        href={`/posts/${post.id}`}
                        className="text-blue-400 hover:text-blue-300 font-semibold group/link inline-flex items-center gap-1 transition-colors"
                      >
                        Read more <span className="group-hover/link:translate-x-1 transition-transform">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {posts.length > 0 && totalPages > 1 && (
          <div className="mt-12 flex items-center justify-between">
            <button
              onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
              disabled={currentPage === 0}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
            >
              ← Previous
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx)}
                  className={`w-10 h-10 rounded-lg font-semibold transition-colors ${
                    currentPage === idx
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
              disabled={currentPage === totalPages - 1}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
            >
              Next →
            </button>
          </div>
        )}

        {/* Stats Footer */}
        {posts.length > 0 && (
          <div className="mt-16 pt-8 border-t border-slate-700/50 text-center">
            <p className="text-slate-400 text-sm">
              💡 <span className="text-slate-300">Join our Java developers</span> in our learning community
            </p>
          </div>
        )}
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
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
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

export default function HomePage() {
  return (
    <ProtectedRoute>
      <HomePageContent />
    </ProtectedRoute>
  );
}
