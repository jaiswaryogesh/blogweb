import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Bookmark, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../utils/api.js';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const BlogCard = ({ blog, onActionSuccess }) => {
  const { user, toggleBookmarkInState } = useAuth();
  const navigate = useNavigate();
  const [likes, setLikes] = useState(blog.likes || []);
  const [isLiking, setIsLiking] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);

  const isLiked = user ? likes.includes(user._id) : false;
  const isBookmarked = user ? user.savedBlogs?.includes(blog._id) : false;

  const handleLike = async (e) => {
    e.preventDefault(); // Stop navigation to detail page
    e.stopPropagation();

    if (!user) {
      toast.error('Please log in to like posts');
      navigate('/login');
      return;
    }

    if (isLiking) return;
    setIsLiking(true);

    try {
      const { data } = await api.post(`/blogs/${blog._id}/like`);
      setLikes(data.likes);
      if (onActionSuccess) onActionSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to toggle like');
    } finally {
      setIsLiking(false);
    }
  };

  const handleBookmark = async (e) => {
    e.preventDefault(); // Stop navigation
    e.stopPropagation();

    if (!user) {
      toast.error('Please log in to bookmark posts');
      navigate('/login');
      return;
    }

    if (isBookmarking) return;
    setIsBookmarking(true);

    try {
      await api.post(`/blogs/${blog._id}/bookmark`);
      toggleBookmarkInState(blog._id);
      toast.success(isBookmarked ? 'Removed from saved blogs' : 'Added to saved blogs');
      if (onActionSuccess) onActionSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to toggle bookmark');
    } finally {
      setIsBookmarking(false);
    }
  };

  // Helper to format date
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Extract plain text snippet from blog content (removing simple markdown symbols)
  const getExcerpt = (text, maxLength = 100) => {
    const plainText = text
      .replace(/[#*`_\[\]()\-]/g, '') // remove common markdown syntax
      .trim();
    if (plainText.length <= maxLength) return plainText;
    return plainText.substring(0, maxLength) + '...';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all duration-300"
    >
      {/* Category Tag on top of image */}
      <span className="absolute top-3 left-3 z-10 px-2.5 py-1 text-xs font-semibold rounded-lg bg-violet-600/90 text-white shadow-sm backdrop-blur-md">
        {blog.category}
      </span>

      {/* Image Thumbnail */}
      <Link to={`/blog/${blog._id}`} className="block overflow-hidden h-48 bg-slate-100 dark:bg-slate-800">
        <img
          src={blog.thumbnail}
          alt={blog.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
      </Link>

      {/* Card Content */}
      <div className="flex flex-col flex-1 p-5">
        {/* Meta (Read time & Date) */}
        <div className="flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500 mb-2.5">
          <span className="flex items-center gap-1">
            <Clock size={13} />
            {blog.readTime} min read
          </span>
          <span>•</span>
          <span>{formatDate(blog.createdAt)}</span>
        </div>

        {/* Title */}
        <Link to={`/blog/${blog._id}`} className="block mb-2 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 line-clamp-2 leading-snug">
            {blog.title}
          </h3>
        </Link>

        {/* Excerpt */}
        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed flex-1">
          {getExcerpt(blog.content)}
        </p>

        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {blog.tags.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Divider */}
        <div className="w-full h-[1px] bg-slate-100 dark:bg-slate-800 mb-4" />

        {/* Footer (Author, Likes, Bookmarks) */}
        <div className="flex items-center justify-between mt-auto">
          {/* Author info */}
          <div className="flex items-center gap-2">
            {blog.author?.avatar ? (
              <img
                src={blog.author.avatar}
                alt={blog.author.username}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 text-xs font-semibold">
                {blog.author?.username?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate max-w-[80px]">
              {blog.author?.username || 'Unknown'}
            </span>
          </div>

          {/* Engagement buttons */}
          <div className="flex items-center gap-1.5">
            {/* Like */}
            <button
              onClick={handleLike}
              disabled={isLiking}
              className={`p-1.5 rounded-lg flex items-center gap-1 transition-all ${
                isLiked
                  ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-500'
                  : 'text-slate-400 hover:text-rose-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
              <span className="text-xs font-semibold">{likes.length}</span>
            </button>

            {/* Bookmark */}
            <button
              onClick={handleBookmark}
              disabled={isBookmarking}
              className={`p-1.5 rounded-lg transition-all ${
                isBookmarked
                  ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-500'
                  : 'text-slate-400 hover:text-amber-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BlogCard;
