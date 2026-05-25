import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../utils/api.js';
import toast from 'react-hot-toast';
import BlogCard from '../components/BlogCard.jsx';
import { Heart, Bookmark, Clock, ArrowLeft, Edit, Trash2, Send, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toggleBookmarkInState } = useAuth();
  
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [related, setRelated] = useState([]);
  const [commentContent, setCommentContent] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);

  const isLiked = user && blog ? blog.likes?.some(l => l._id === user._id) : false;
  const isBookmarked = user && blog ? user.savedBlogs?.includes(blog._id) : false;
  const isAuthor = user && blog ? blog.author?._id === user._id : false;
  const isAdmin = user ? user.role === 'admin' : false;

  useEffect(() => {
    const fetchBlogData = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/blogs/${id}`);
        setBlog(data);
        
        // Fetch comments
        fetchComments();
        
        // Fetch related blogs
        const relatedRes = await api.get(`/blogs/${id}/related`);
        setRelated(relatedRes.data);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Blog not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogData();
  }, [id, navigate]);

  const fetchComments = async () => {
    setCommentsLoading(true);
    try {
      const { data } = await api.get(`/comments/blog/${id}`);
      setComments(data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast.error('Please log in to like posts');
      navigate('/login');
      return;
    }

    if (isLiking) return;
    setIsLiking(true);

    try {
      const { data } = await api.post(`/blogs/${id}/like`);
      // Update likes list locally in state
      if (isLiked) {
        setBlog({
          ...blog,
          likes: blog.likes.filter((l) => l._id !== user._id),
        });
      } else {
        setBlog({
          ...blog,
          likes: [...blog.likes, { _id: user._id, username: user.username, avatar: user.avatar }],
        });
      }
    } catch (error) {
      toast.error('Failed to toggle like');
    } finally {
      setIsLiking(false);
    }
  };

  const handleBookmark = async () => {
    if (!user) {
      toast.error('Please log in to bookmark posts');
      navigate('/login');
      return;
    }

    if (isBookmarking) return;
    setIsBookmarking(true);

    try {
      await api.post(`/blogs/${id}/bookmark`);
      toggleBookmarkInState(blog._id);
      toast.success(isBookmarked ? 'Removed from saved blogs' : 'Added to saved blogs');
    } catch (error) {
      toast.error('Failed to toggle bookmark');
    } finally {
      setIsBookmarking(false);
    }
  };

  const handleDeleteBlog = async () => {
    if (window.confirm('Are you absolutely sure you want to delete this blog post? This action cannot be undone.')) {
      try {
        await api.delete(`/blogs/${id}`);
        toast.success('Blog deleted successfully');
        navigate('/');
      } catch (error) {
        toast.error('Failed to delete blog');
      }
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentContent.trim()) return;

    setSubmitLoading(true);
    try {
      const { data } = await api.post(`/comments/blog/${id}`, { content: commentContent });
      setComments([data, ...comments]);
      setCommentContent('');
      toast.success('Comment added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit comment');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        await api.delete(`/comments/${commentId}`);
        setComments(comments.filter((c) => c._id !== commentId));
        toast.success('Comment deleted');
      } catch (error) {
        toast.error('Failed to delete comment');
      }
    }
  };

  // Pure Client Markdown block renderer
  const renderMarkdown = (text) => {
    if (!text) return null;
    const blocks = text.split(/\n\s*\n/);
    return blocks.map((block, index) => {
      const trimmed = block.trim();
      if (!trimmed) return null;

      if (trimmed.startsWith('### ')) {
        return <h3 key={index} className="text-xl font-bold font-display mt-6 mb-2 dark:text-slate-100">{trimmed.substring(4)}</h3>;
      }
      if (trimmed.startsWith('## ')) {
        return <h2 key={index} className="text-2xl font-bold font-display mt-8 mb-3 dark:text-slate-100">{trimmed.substring(3)}</h2>;
      }
      if (trimmed.startsWith('# ')) {
        return <h1 key={index} className="text-3xl font-extrabold font-display mt-10 mb-4 dark:text-white">{trimmed.substring(2)}</h1>;
      }
      if (trimmed.startsWith('> ')) {
        return (
          <blockquote key={index} className="border-l-4 border-violet-500 pl-4 py-1 my-6 italic text-slate-500 dark:text-slate-400 bg-violet-500/5 rounded-r-lg">
            {trimmed.substring(2)}
          </blockquote>
        );
      }
      if (trimmed.startsWith('```') && trimmed.endsWith('```')) {
        const lines = trimmed.split('\n');
        const code = lines.slice(1, -1).join('\n');
        return (
          <pre key={index} className="bg-slate-900 text-slate-100 p-4 rounded-xl overflow-x-auto my-6 font-mono text-sm leading-relaxed">
            <code>{code}</code>
          </pre>
        );
      }
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const items = trimmed.split(/\n[-*]\s+/).map((item) => item.replace(/^[-*]\s+/, ''));
        return (
          <ul key={index} className="list-disc pl-6 space-y-1.5 my-4 dark:text-slate-350">
            {items.map((item, idx) => (
              <li key={idx} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(item) }} />
            ))}
          </ul>
        );
      }

      return (
        <p
          key={index}
          className="mb-4 leading-relaxed dark:text-slate-300 text-slate-700"
          dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(trimmed) }}
        />
      );
    });
  };

  const escapeHtml = (text) => {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  const formatInlineMarkdown = (text) => {
    let html = escapeHtml(text || '');
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/`(.*?)`/g, '<code class="bg-violet-500/10 text-violet-500 dark:text-violet-400 rounded px-1 py-0.5 text-sm font-mono">$1</code>');
    return html;
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 animate-pulse space-y-8">
        <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded" />
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-2 py-1">
            <div className="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-2.5 w-16 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        </div>
        <div className="h-64 w-full bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="space-y-4">
          <div className="h-3.5 w-full bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-3.5 w-full bg-slate-200 dark:bg-slate-800 rounded" />
          <div className="h-3.5 w-5/6 bg-slate-200 dark:bg-slate-800 rounded" />
        </div>
      </div>
    );
  }

  if (!blog) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
      {/* Back button */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-850 dark:hover:text-white transition-colors mb-8"
      >
        <ArrowLeft size={16} />
        Back to articles
      </Link>

      {/* Header Info */}
      <header className="mb-8">
        <span className="px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40 rounded-lg">
          {blog.category}
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl text-slate-850 dark:text-white mt-4 mb-6 leading-tight">
          {blog.title}
        </h1>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y border-slate-100 dark:border-slate-800/80 py-4">
          {/* Author metadata */}
          <div className="flex items-center gap-3">
            {blog.author?.avatar ? (
              <img
                src={blog.author.avatar}
                alt={blog.author.username}
                className="w-11 h-11 rounded-full object-cover"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-violet-50 dark:bg-violet-950 flex items-center justify-center text-violet-600 dark:text-violet-300 font-bold">
                {blog.author?.username?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{blog.author?.username}</p>
              <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                <span>{new Date(blog.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                <span>•</span>
                <span className="flex items-center gap-0.5">
                  <Clock size={11} />
                  {blog.readTime} min read
                </span>
              </div>
            </div>
          </div>

          {/* Edit/Delete & Likes/Bookmark Controls */}
          <div className="flex items-center gap-3">
            {/* Manage posts if author/admin */}
            {(isAuthor || isAdmin) && (
              <div className="flex items-center gap-1.5 border-r border-slate-150 dark:border-slate-800 pr-3.5">
                <Link
                  to={`/edit/${blog._id}`}
                  className="p-2 text-slate-500 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  title="Edit post"
                >
                  <Edit size={16} />
                </Link>
                <button
                  onClick={handleDeleteBlog}
                  className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                  title="Delete post"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}

            {/* Like */}
            <button
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                isLiked
                  ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-500'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350'
              }`}
            >
              <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
              <span>{blog.likes?.length || 0}</span>
            </button>

            {/* Bookmark */}
            <button
              onClick={handleBookmark}
              disabled={isBookmarking}
              className={`p-2 rounded-xl transition-all ${
                isBookmarked
                  ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-500'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350'
              }`}
            >
              <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </header>

      {/* Featured Thumbnail */}
      <div className="mb-10 rounded-2xl overflow-hidden shadow-sm aspect-video max-h-[420px] bg-slate-100 dark:bg-slate-900 border border-slate-150 dark:border-slate-800">
        <img src={blog.thumbnail} alt={blog.title} className="w-full h-full object-cover" />
      </div>

      {/* Rich Post Content */}
      <article className="blog-rich-content text-slate-700 dark:text-slate-350 mb-12">
        {renderMarkdown(blog.content)}
      </article>

      {/* Tags section */}
      {blog.tags && blog.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-10 pb-8 border-b border-slate-100 dark:border-slate-800/80">
          {blog.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-xs font-semibold px-3 py-1 bg-slate-100 dark:bg-slate-800/60 rounded-lg text-slate-500 dark:text-slate-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Related Blogs Section */}
      {related.length > 0 && (
        <section className="mb-14">
          <h3 className="font-display font-extrabold text-xl text-slate-850 dark:text-white mb-6">
            Related Articles
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((post) => (
              <div key={post._id} className="text-sm bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800/60 flex flex-col hover:-translate-y-1 transition-transform">
                <Link to={`/blog/${post._id}`} className="block h-32 overflow-hidden bg-slate-100">
                  <img src={post.thumbnail} alt={post.title} className="w-full h-full object-cover" />
                </Link>
                <div className="p-4 flex-1 flex flex-col">
                  <span className="text-[10px] font-bold text-violet-500 uppercase tracking-wider block mb-1">
                    {post.category}
                  </span>
                  <Link to={`/blog/${post._id}`} className="font-bold text-slate-800 dark:text-slate-200 line-clamp-2 hover:text-violet-600 transition-colors leading-snug mb-3">
                    {post.title}
                  </Link>
                  <span className="text-[10px] text-slate-400 mt-auto">by {post.author?.username}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Comment Section */}
      <section className="bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl p-6 sm:p-8 border border-slate-100 dark:border-slate-800/80">
        <h3 className="font-display font-bold text-lg text-slate-850 dark:text-white flex items-center gap-2 mb-6">
          <MessageCircle size={18} className="text-violet-600 dark:text-violet-400" />
          Discussion ({comments.length})
        </h3>

        {/* Comment input form */}
        <form onSubmit={handleCommentSubmit} className="mb-8">
          {user ? (
            <div className="flex gap-4 items-start">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-300 font-semibold flex-shrink-0">
                  {user.username.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex-1">
                <textarea
                  rows="3"
                  placeholder="Share your thoughts on this article..."
                  required
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-sm resize-none"
                />
                <div className="flex justify-end mt-2">
                  <button
                    type="submit"
                    disabled={submitLoading || !commentContent.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-sm transition-all disabled:opacity-50"
                  >
                    {submitLoading ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <Send size={12} />
                        Post Comment
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-5 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/30">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Please{' '}
                <Link to="/login" className="font-semibold text-violet-600 dark:text-violet-400 hover:underline">
                  log in
                </Link>{' '}
                to participate in the discussion.
              </p>
            </div>
          )}
        </form>

        {/* Comments Listing */}
        {commentsLoading ? (
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="flex-1 space-y-2 py-0.5">
                  <div className="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <p className="text-center py-6 text-sm text-slate-450 dark:text-slate-500">
            No comments yet. Be the first to start the conversation!
          </p>
        ) : (
          <div className="space-y-5 divide-y divide-slate-100 dark:divide-slate-800/80">
            {comments.map((comment) => {
              const isCommentAuthor = user && comment.user?._id === user._id;
              const canDeleteComment = isCommentAuthor || isAuthor || isAdmin;

              return (
                <div key={comment._id} className="flex gap-4 pt-5 first:pt-0 group">
                  {comment.user?.avatar ? (
                    <img
                      src={comment.user.avatar}
                      alt={comment.user.username}
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-650 dark:text-slate-300 text-xs font-semibold flex-shrink-0">
                      {comment.user?.username?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {comment.user?.username || 'Deleted User'}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(comment.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>

                      {/* Delete comment action */}
                      {canDeleteComment && (
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                          title="Delete comment"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-350 mt-1.5 whitespace-pre-line leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default BlogDetail;
