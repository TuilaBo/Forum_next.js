'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { fetchMyPosts, Post, PaginationResponse } from '@/services/postsService';
import { initializeApiClient } from '@/lib/apiClient';

function MyPostsContent() {
  const router = useRouter();
  const { user, logout, isLoading, accessToken, isAuthenticated } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  useEffect(() => {
    if (accessToken) {
      initializeApiClient(
        () => accessToken,
        logout
      );
    }
  }, [accessToken, logout]);

  useEffect(() => {
    const loadMyPosts = async () => {
      if (!accessToken || !isAuthenticated) return;

      try {
        setPostsLoading(true);
        setPostsError(null);
        const response: PaginationResponse<Post> = await fetchMyPosts(
          currentPage,
          pageSize,
          'createdAt',
          'DESC'
        );
        setPosts(response.content || []);
        setTotalPages(response.totalPages || 1);
        setTotalElements(response.totalElements || 0);
      } catch (error) {
        console.error('Failed to load my posts:', error);
        setPostsError(
          error instanceof Error ? error.message : 'Failed to load my posts'
        );
      } finally {
        setPostsLoading(false);
      }
    };

    loadMyPosts();
  }, [accessToken, isAuthenticated, currentPage, pageSize]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="text-center text-slate-300">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Posts</h1>
            <p className="text-slate-400 text-sm">
              {user?.username && `@${user.username}`} &middot;{' '}
              {totalElements} posts
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/"
              className="px-4 py-2 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors text-sm"
            >
              Back to Home
            </Link>
            <Link
              href="/posts/new"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-sm font-semibold transition-colors"
            >
              Create Post
            </Link>
          </div>
        </header>

        {/* Content */}
        {postsLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center text-slate-400">Loading my posts...</div>
          </div>
        ) : postsError ? (
          <div className="p-8 bg-red-900/20 border border-red-700/50 rounded-lg">
            <p className="text-red-400 font-semibold mb-2">Error loading posts</p>
            <p className="text-red-300 text-sm">{postsError}</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="p-12 text-center bg-slate-900/50 border border-slate-800 rounded-lg">
            <p className="text-slate-300 text-lg mb-2">You have no posts yet.</p>
            <p className="text-slate-500 text-sm mb-6">
              Create your first post to share with the community.
            </p>
            <Link
              href="/posts/new"
              className="inline-flex items-center px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-sm font-semibold transition-colors"
            >
              Create Post
            </Link>
          </div>
        ) : (
          <>
            <div className="grid gap-4 mb-8">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 hover:border-blue-500/60 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h2 className="text-lg font-semibold text-slate-50 line-clamp-2">
                      {post.title}
                    </h2>
                    <span className="text-xs px-3 py-1 rounded-full bg-slate-800 text-slate-300">
                      #{String(post.id).slice(0, 8)}
                    </span>
                  </div>
                  <p className="text-slate-300 text-sm mb-3 line-clamp-2">
                    {post.content}
                  </p>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      <span>
                        {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                      <span className="uppercase tracking-wide font-semibold">
                        {post.status}
                      </span>
                    </div>
                    <Link
                      href={`/posts/${post.id}`}
                      className="text-blue-400 hover:text-blue-300 font-semibold"
                    >
                      View
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
                  disabled={currentPage === 0}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  ← Previous
                </button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentPage(idx)}
                      className={`w-8 h-8 rounded-lg text-sm font-semibold transition-colors ${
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
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))
                  }
                  disabled={currentPage === totalPages - 1}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function MyPostsPage() {
  return (
    <ProtectedRoute>
      <MyPostsContent />
    </ProtectedRoute>
  );
}

