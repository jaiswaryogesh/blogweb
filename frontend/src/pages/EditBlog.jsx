import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../utils/api.js';
import toast from 'react-hot-toast';
import { Image, Upload, FileText, Save, Heading, BookOpen, List } from 'lucide-react';
import { motion } from 'framer-motion';

const CATEGORIES = ['Technology', 'Design', 'Lifestyle', 'Business', 'Travel', 'Health'];

const EditBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [tags, setTags] = useState('');
  const [content, setContent] = useState('');
  
  // Image states
  const [imageType, setImageType] = useState('upload'); // 'upload' or 'url'
  const [thumbnail, setThumbnail] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showMarkdownGuide, setShowMarkdownGuide] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const { data } = await api.get(`/blogs/${id}`);
        
        // Authorization check: Must be author or admin
        const isAuthor = user && data.author?._id === user._id;
        const isAdmin = user && user.role === 'admin';
        
        if (!isAuthor && !isAdmin) {
          toast.error('You are not authorized to edit this post');
          navigate('/');
          return;
        }

        setTitle(data.title);
        setCategory(data.category);
        setTags(data.tags?.join(', ') || '');
        setContent(data.content);
        
        // Check if thumbnail is a url or base64 (usually base64 starts with data:)
        if (data.thumbnail?.startsWith('http') || data.thumbnail?.startsWith('https')) {
          setImageType('url');
          setImageUrlInput(data.thumbnail);
        } else {
          setImageType('upload');
          setThumbnail(data.thumbnail);
        }
      } catch (error) {
        toast.error('Failed to load blog data');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchBlog();
    }
  }, [id, user, navigate]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image size must be less than 2MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnail(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let finalThumbnail = thumbnail;
    if (imageType === 'url') {
      if (!imageUrlInput.trim()) {
        toast.error('Please enter a thumbnail image URL');
        return;
      }
      finalThumbnail = imageUrlInput;
    } else {
      if (!thumbnail) {
        toast.error('Please upload a thumbnail image or provide a URL');
        return;
      }
    }

    if (!title.trim() || !content.trim() || !category) {
      toast.error('Please fill in all required fields (title, content, category)');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.put(`/blogs/${id}`, {
        title,
        content,
        category,
        tags,
        thumbnail: finalThumbnail,
      });

      toast.success('Blog post updated successfully!');
      navigate(`/blog/${id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update blog post');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500">Loading blog details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Title */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-slate-850 dark:text-white">
            Edit Blog Post
          </h1>
          <p className="text-sm text-slate-500 mt-1">Make adjustments to your published story.</p>
        </div>

        <button
          type="button"
          onClick={() => setShowMarkdownGuide(!showMarkdownGuide)}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-350 transition-colors"
        >
          {showMarkdownGuide ? 'Hide Editing Tips' : 'Show Editing Tips'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Main Form Area */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-2">
              Blog Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 10 Web Development Trends in 2026"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-semibold"
            />
          </div>

          {/* Category & Tags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-2">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-2">
                Tags (Comma separated)
              </label>
              <input
                type="text"
                placeholder="e.g. javascript, coding, react"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
              />
            </div>
          </div>

          {/* Cover Image Selector */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350">
              Cover Image / Thumbnail *
            </label>
            
            {/* Cover Toggle Switches */}
            <div className="flex border border-slate-200 dark:border-slate-800 rounded-xl p-1 w-fit bg-slate-100 dark:bg-slate-900/50">
              <button
                type="button"
                onClick={() => setImageType('upload')}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  imageType === 'upload'
                    ? 'bg-white dark:bg-slate-800 text-violet-650 dark:text-violet-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-750'
                }`}
              >
                <Upload size={13} />
                Upload Image File
              </button>
              <button
                type="button"
                onClick={() => setImageType('url')}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  imageType === 'url'
                    ? 'bg-white dark:bg-slate-800 text-violet-650 dark:text-violet-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-750'
                }`}
              >
                <Image size={13} />
                Paste Image URL
              </button>
            </div>

            {/* Upload File Panel */}
            {imageType === 'upload' ? (
              <div className="flex items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-slate-50/50 dark:bg-slate-900/20 transition-all hover:bg-slate-100/30">
                {thumbnail ? (
                  <div className="relative group w-full aspect-video rounded-xl overflow-hidden shadow-sm max-h-[220px]">
                    <img src={thumbnail} alt="Cover preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setThumbnail('')}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity"
                    >
                      Change Cover Image
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center cursor-pointer py-6 space-y-2 text-center w-full">
                    <div className="w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600">
                      <Upload size={18} />
                    </div>
                    <div className="text-sm">
                      <span className="font-semibold text-violet-600">Click to upload</span> or drag and drop
                    </div>
                    <div className="text-xs text-slate-400">PNG, JPG, or WEBP (Max 2MB)</div>
                    <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  </label>
                )}
              </div>
            ) : (
              /* Paste URL Panel */
              <div className="space-y-3">
                <input
                  type="url"
                  placeholder="Paste a link from Unsplash, Imgur, or direct web images..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-sm"
                />
                {imageUrlInput && (
                  <div className="rounded-xl overflow-hidden shadow-sm aspect-video max-h-[180px] bg-slate-100 dark:bg-slate-900 border border-slate-150 dark:border-slate-800">
                    <img src={imageUrlInput} alt="Preview" className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://placehold.co/600x400?text=Invalid+Image+URL' }} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Content (Markdown text area) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350">
                Article Body *
              </label>
              <span className="text-[11px] text-slate-400 font-medium">Supports basic markdown syntax</span>
            </div>
            <textarea
              required
              rows="12"
              placeholder="Start drafting your article here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="block w-full px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-sm leading-relaxed font-sans resize-y"
            />
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-fit inline-flex justify-center items-center gap-2 py-3 px-6 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 disabled:opacity-75 transition-all duration-300"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>

        {/* Sidebar Markdown Guide Panel */}
        {showMarkdownGuide && (
          <aside className="lg:col-span-4 glass-panel border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-6 sticky top-20">
            <h3 className="font-display font-extrabold text-sm text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-1.5 pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <BookOpen size={16} className="text-violet-650" />
              Markdown Cheat Sheet
            </h3>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-400">
              <div className="space-y-2">
                <span className="font-bold flex items-center gap-1 text-slate-750 dark:text-slate-300">
                  <Heading size={12} />
                  Headers
                </span>
                <code className="block bg-slate-100 dark:bg-slate-800 p-2 rounded leading-normal">
                  # Header 1<br />
                  ## Header 2<br />
                  ### Header 3
                </code>
              </div>

              <div className="space-y-2">
                <span className="font-bold flex items-center gap-1 text-slate-750 dark:text-slate-300">
                  <FileText size={12} />
                  Emphasis
                </span>
                <code className="block bg-slate-100 dark:bg-slate-800 p-2 rounded leading-normal">
                  **bold text**<br />
                  *italic text*<br />
                  `inline code`
                </code>
              </div>

              <div className="space-y-2">
                <span className="font-bold flex items-center gap-1 text-slate-750 dark:text-slate-300">
                  <List size={12} />
                  Lists
                </span>
                <code className="block bg-slate-100 dark:bg-slate-800 p-2 rounded leading-normal">
                  - Item one<br />
                  - Item two
                </code>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-slate-750 dark:text-slate-300">Blockquotes</span>
                <code className="block bg-slate-100 dark:bg-slate-800 p-2 rounded leading-normal">
                  &gt; This is a blockquote.<br />
                  &gt; Useful for quotes.
                </code>
              </div>
            </div>
          </aside>
        )}

      </div>
    </div>
  );
};

export default EditBlog;
