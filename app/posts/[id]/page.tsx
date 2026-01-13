'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { fetchPostById, fetchCommentsByPost, createComment, approvePost, rejectPost, Comment } from '@/services/postsService';
import { Post } from '@/services/postsService';
import { useAuth } from '@/context/AuthContext';
import Loading from '@/components/Loading';

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [commentContent, setCommentContent] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentsPage, setCommentsPage] = useState(0);
  const [commentsPageSize] = useState(10);
  const [commentsTotalPages, setCommentsTotalPages] = useState(1);
  const [commentsTotalElements, setCommentsTotalElements] = useState(0);
  const [isModerating, setIsModerating] = useState(false);

  const postId = params.id as string;
  
  const isModerator = user?.roles?.some(role => 
    role === 'ROLE_MODERATOR' || role === 'MODERATOR' || role === 'ROLE_ADMIN' || role === 'ADMIN'
  ) || false;

  useEffect(() => {
    const loadPost = async () => {
      try {
        setLoading(true);
        const data = await fetchPostById(postId);
        setPost(data);
      } catch (err) {
        console.error('Failed to load post:', err);
        setError(err instanceof Error ? err.message : 'Failed to load post');
      } finally {
        setLoading(false);
      }
    };

    if (postId) {
      loadPost();
    }
  }, [postId]);

  useEffect(() => {
    const loadComments = async () => {
      if (!postId) return;
      try {
        setCommentsLoading(true);
        const response = await fetchCommentsByPost(postId, commentsPage, commentsPageSize, 'createdAt', 'DESC');
        setComments(response.content || []);
        setCommentsTotalPages(response.totalPages || 1);
        setCommentsTotalElements(response.totalElements || 0);
      } catch (err) {
        console.error('Failed to load comments:', err);
      } finally {
        setCommentsLoading(false);
      }
    };

    if (postId) {
      loadComments();
    }
  }, [postId, commentsPage, commentsPageSize]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim() || !post) return;

    try {
      setSubmittingComment(true);
      const newComment = await createComment(Number(post.id), commentContent.trim());
      // Reload comments to get updated list with pagination
      setCommentsPage(0); // Reset to first page
      const response = await fetchCommentsByPost(postId, 0, commentsPageSize, 'createdAt', 'DESC');
      setComments(response.content || []);
      setCommentsTotalPages(response.totalPages || 1);
      setCommentsTotalElements(response.totalElements || 0);
      setCommentContent('');
    } catch (err) {
      console.error('Failed to create comment:', err);
      alert(err instanceof Error ? err.message : 'Failed to create comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleApprove = async () => {
    if (!post || !confirm('Are you sure you want to approve this post?')) return;
    
    try {
      setIsModerating(true);
      const updatedPost = await approvePost(postId);
      setPost(updatedPost);
    } catch (err) {
      console.error('Failed to approve post:', err);
      alert(err instanceof Error ? err.message : 'Failed to approve post');
    } finally {
      setIsModerating(false);
    }
  };

  const handleReject = async () => {
    if (!post || !confirm('Are you sure you want to reject this post?')) return;
    
    try {
      setIsModerating(true);
      const updatedPost = await rejectPost(postId);
      setPost(updatedPost);
    } catch (err) {
      console.error('Failed to reject post:', err);
      alert(err instanceof Error ? err.message : 'Failed to reject post');
    } finally {
      setIsModerating(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-slate-900/50 border border-red-500/30 rounded-lg p-8 text-center">
            <h1 className="text-2xl font-bold text-red-400 mb-4">Post Not Found</h1>
            <p className="text-slate-400 mb-6">{error || 'This post could not be loaded'}</p>
            <Link href="/" className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isAuthor = user?.id === post.authorId;
  const formattedDate = new Date(post.createdAt).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const statusColors: Record<string, { bg: string; text: string }> = {
    PENDING: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
    APPROVED: { bg: 'bg-green-500/20', text: 'text-green-400' },
    REJECTED: { bg: 'bg-red-500/20', text: 'text-red-400' },
  };

  const statusColor = statusColors[post.status] || statusColors.PENDING;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <Link 
          href="/" 
          className="inline-flex items-center text-blue-400 hover:text-blue-300 mb-8 transition-colors group"
        >
          <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
          Back to Posts
        </Link>

        {/* Main Post Container */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-900/50 border border-slate-800 rounded-xl shadow-2xl overflow-hidden">
          
          {/* Post Header */}
          <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-b border-slate-800 p-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <h1 className="text-3xl md:text-4xl font-bold text-slate-100 flex-1 leading-tight">
                {post.title}
              </h1>
              <span className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${statusColor.bg} ${statusColor.text}`}>
                {post.status}
              </span>
            </div>

            {/* Author Info */}
            <div className="flex items-center justify-between text-slate-400 text-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-bold">
                  {post.authorUsername.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-slate-200 font-semibold">{post.authorUsername}</p>
                  <p className="text-xs text-slate-500">{formattedDate}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Post ID</p>
                <p className="text-blue-400 font-mono">{String(post.id).slice(0, 12)}</p>
              </div>
            </div>
          </div>

          {/* Post Content */}
          <div className="p-8">
            {/* Images */}
            {post.imageUrls && post.imageUrls.length > 0 && post.imageUrls[0] !== 'string' && (
              <div className="mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {post.imageUrls.map((url, index) => (
                    <div key={index} className="rounded-lg overflow-hidden bg-slate-800">
                      <img 
                        src={url} 
                        alt={`Post image ${index + 1}`}
                        className="w-full h-64 object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Text Content */}
            <div className="prose prose-invert max-w-none mb-8">
              <p className="text-slate-300 text-lg leading-relaxed whitespace-pre-wrap break-words">
                {post.content}
              </p>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-8 border-t border-slate-800">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Created</p>
                <p className="text-slate-300 text-sm mt-1">
                  {new Date(post.createdAt).toLocaleDateString('vi-VN')}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Updated</p>
                <p className="text-slate-300 text-sm mt-1">
                  {new Date(post.updatedAt).toLocaleDateString('vi-VN')}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Status</p>
                <p className={`text-sm mt-1 font-semibold ${statusColor.text}`}>
                  {post.status}
                </p>
              </div>
            </div>
          </div>

          {/* Author Actions */}
          {isAuthenticated && isAuthor && (
            <div className="bg-slate-800/50 border-t border-slate-800 p-8 flex gap-4">
              <Link 
                href={`/posts/${postId}/edit`}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition-colors text-center"
              >
                Edit Post
              </Link>
              <button 
                className="flex-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 hover:text-red-300 py-3 rounded-lg font-semibold transition-colors"
              >
                Delete Post
              </button>
            </div>
          )}

          {/* Moderator Actions */}
          {isAuthenticated && isModerator && post.status === 'PENDING' && (
            <div className="bg-gradient-to-r from-yellow-900/20 to-orange-900/20 border-t border-yellow-700/30 p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                <p className="text-yellow-400 font-semibold">Moderator Actions</p>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={handleApprove}
                  disabled={isModerating}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-3 rounded-lg font-semibold transition-all duration-200 shadow-lg hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isModerating ? (
                    <>
                      <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                      Processing...
                    </>
                  ) : (
                    <>
                      ✓ Approve Post
                    </>
                  )}
                </button>
                <button
                  onClick={handleReject}
                  disabled={isModerating}
                  className="flex-1 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white py-3 rounded-lg font-semibold transition-all duration-200 shadow-lg hover:shadow-red-500/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isModerating ? (
                    <>
                      <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                      Processing...
                    </>
                  ) : (
                    <>
                      ✗ Reject Post
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Comments Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-slate-100 mb-6">
            Comments ({commentsTotalElements})
          </h2>

          {/* Comment Form */}
          {isAuthenticated && (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-6">
              <form onSubmit={handleSubmitComment} className="space-y-4">
                <textarea
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  placeholder="Write your comment..."
                  rows={4}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  required
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingComment || !commentContent.trim()}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
                  >
                    {submittingComment ? 'Posting...' : 'Post Comment'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Comments List */}
          {commentsLoading ? (
            <div className="text-center py-8 text-slate-400">Loading comments...</div>
          ) : comments.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center text-slate-400">
              <p>No comments yet. Be the first to comment!</p>
            </div>
          ) : (
            <>
              <div className="space-y-4 mb-6">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="bg-slate-900/50 border border-slate-800 rounded-xl p-6"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-bold text-sm">
                          {(comment.authorUsername || comment.author || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-slate-200 font-semibold text-sm">
                            {comment.authorUsername || comment.author || 'Unknown'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(comment.createdAt).toLocaleDateString('vi-VN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                    <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {comment.content}
                    </p>
                  </div>
                ))}
              </div>

              {/* Comments Pagination */}
              {commentsTotalPages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-800">
                  <button
                    onClick={() => setCommentsPage(prev => Math.max(0, prev - 1))}
                    disabled={commentsPage === 0}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors text-sm"
                  >
                    ← Previous
                  </button>

                  <div className="flex items-center gap-2">
                    {Array.from({ length: commentsTotalPages }).map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCommentsPage(idx)}
                        className={`w-8 h-8 rounded-lg font-semibold transition-colors text-sm ${
                          commentsPage === idx
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setCommentsPage(prev => Math.min(commentsTotalPages - 1, prev + 1))}
                    disabled={commentsPage === commentsTotalPages - 1}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors text-sm"
                  >
                    Next →
                  </button>
                </div>
              )}

              {/* Comments Info */}
              <div className="mt-4 text-center text-sm text-slate-500">
                Showing {comments.length} of {commentsTotalElements} comments
                {commentsTotalPages > 1 && ` (Page ${commentsPage + 1} of ${commentsTotalPages})`}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
