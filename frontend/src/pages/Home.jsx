import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../utils/api.js';
import BlogCard from '../components/BlogCard.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';
import { Search, SlidersHorizontal, TrendingUp, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const CATEGORIES = ['All', 'Technology', 'Design', 'Lifestyle', 'Business', 'Travel', 'Health'];

const Home = () => {
  const [blogs, setBlogs] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trendingLoading, setTrendingLoading] = useState(true);
  
  // Search & Filters state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('latest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBlogs, setTotalBlogs] = useState(0);

  // Debounced search trigger or instant search on Enter
  const [activeSearch, setActiveSearch] = useState('');

  // Fetch blogs when filters change
  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/blogs', {
          params: {
            page,
            limit: 6,
            search: activeSearch,
            category,
            sort,
          },
        });
        setBlogs(data.blogs);
        setTotalPages(data.pages);
        setTotalBlogs(data.total);
      } catch (error) {
        toast.error('Failed to load blog posts');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, [page, activeSearch, category, sort]);

  // Fetch trending posts on mount
  useEffect(() => {
    const fetchTrending = async () => {
      setTrendingLoading(true);
      try {
        const { data } = await api.get('/blogs/trending');
        setTrending(data);
      } catch (error) {
        console.error('Error fetching trending posts:', error);
      } finally {
        setTrendingLoading(false);
      }
    };

    fetchTrending();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setActiveSearch(search);
  };

  const handleCategorySelect = (cat) => {
    setCategory(cat);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSort(e.target.value);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setActiveSearch('');
    setCategory('All');
    setSort('latest');
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      window.scrollTo({ top: 400, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Hero Section */}
      <section className="text-center py-16 px-4 md:py-24 rounded-3xl bg-gradient-to-tr from-violet-600/10 via-indigo-600/5 to-transparent border border-violet-500/5 mb-16 relative overflow-hidden">
        {/* Abstract background shapes */}
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />

        <div className="max-w-3xl mx-auto relative z-10">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="px-3.5 py-1.5 text-xs font-semibold tracking-wider text-violet-600 dark:text-violet-400 bg-violet-100 dark:bg-violet-950/40 rounded-full uppercase"
          >
            Express Yourself
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl tracking-tight text-slate-850 dark:text-white mt-6 mb-6 leading-[1.1]"
          >
            Create, Read, and Share on{' '}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400 bg-clip-text text-transparent">
              InkFlow
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="text-lg text-slate-600 dark:text-slate-400 mb-10 leading-relaxed font-sans max-w-2xl mx-auto"
          >
            A minimal, modern platform for writers and readers. Explore trending stories, leave feedback, and bookmark your favorites.
          </motion.p>

          {/* Search Box */}
          <motion.form
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-md max-w-xl mx-auto focus-within:ring-2 focus-within:ring-violet-500/20 focus-within:border-violet-500 transition-all"
          >
            <div className="flex-1 flex items-center pl-3 gap-2">
              <Search size={20} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search blogs by title, keywords, or tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-slate-850 dark:text-slate-100 placeholder-slate-400 focus:outline-none text-sm py-2"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-sm transition-all"
            >
              Search
            </button>
          </motion.form>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Side: Blogs & Filters */}
        <main className="lg:col-span-8 space-y-8">
          
          {/* Controls Bar (Category list & Sorting) */}
          <div className="flex flex-col gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-6">
            
            {/* Category horizontal scrolling container */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategorySelect(cat)}
                  className={`px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    category === cat
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-600 hover:text-slate-800 dark:text-slate-450 dark:hover:text-slate-200 border border-slate-200/50 dark:border-slate-800/50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sorting and result count */}
            <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 mt-2">
              <span className="font-semibold text-xs text-slate-400 uppercase tracking-wider">
                {totalBlogs} {totalBlogs === 1 ? 'article' : 'articles'} found
              </span>
              
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal size={15} className="text-slate-400" />
                <select
                  value={sort}
                  onChange={handleSortChange}
                  className="bg-transparent text-slate-650 dark:text-slate-300 font-semibold focus:outline-none border-none cursor-pointer"
                >
                  <option value="latest" className="dark:bg-slate-900">Latest First</option>
                  <option value="popular" className="dark:bg-slate-900">Most Liked</option>
                  <option value="oldest" className="dark:bg-slate-900">Oldest First</option>
                </select>
              </div>
            </div>
          </div>

          {/* Blogs Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(6)].map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-16 glass-panel rounded-2xl border border-slate-100 dark:border-slate-800/80">
              <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 dark:text-slate-500">
                <RefreshCw size={24} className="animate-spin" style={{ animationDuration: '4s' }} />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-850 dark:text-white mb-2">
                No articles match your search
              </h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6 text-sm">
                Try adjusting your search keywords, switching categories, or resetting the filters.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-violet-950/20 dark:hover:text-violet-400 transition-all text-slate-700 dark:text-slate-350"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {blogs.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              {/* Prev Button */}
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 disabled:opacity-50 transition-colors"
                aria-label="Previous Page"
              >
                <ChevronLeft size={18} />
              </button>

              {/* Page numbers */}
              {[...Array(totalPages)].map((_, index) => {
                const pageNumber = index + 1;
                return (
                  <button
                    key={pageNumber}
                    onClick={() => handlePageChange(pageNumber)}
                    className={`w-9 h-9 rounded-lg font-semibold text-sm transition-all ${
                      page === pageNumber
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              {/* Next Button */}
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 disabled:opacity-50 transition-colors"
                aria-label="Next Page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </main>

        {/* Right Side: Sidebar Widgets (Trending Blogs, Categories, stats) */}
        <aside className="lg:col-span-4 space-y-8">
          
          {/* Trending Posts Widget */}
          <div className="glass-panel border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm">
            <h3 className="font-display font-extrabold text-slate-850 dark:text-white flex items-center gap-2 mb-6 pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <TrendingUp size={18} className="text-violet-600 dark:text-violet-400" />
              Trending Posts
            </h3>

            {trendingLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex gap-3 animate-pulse">
                    <div className="w-16 h-12 bg-slate-200 dark:bg-slate-800 rounded-lg flex-shrink-0" />
                    <div className="flex-1 space-y-2 py-0.5">
                      <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                      <div className="h-2 w-1/2 bg-slate-200 dark:bg-slate-800 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : trending.length === 0 ? (
              <p className="text-slate-450 dark:text-slate-500 text-sm text-center py-4">
                No popular posts found.
              </p>
            ) : (
              <div className="space-y-5">
                {trending.map((post, idx) => (
                  <motion.div
                    whileHover={{ x: 2 }}
                    key={post._id}
                    className="flex gap-3 items-start group"
                  >
                    {/* Index marker */}
                    <span className="font-display font-extrabold text-2xl text-slate-200 dark:text-slate-800 group-hover:text-violet-400 transition-colors py-0.5 leading-none w-6 flex-shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-bold text-violet-500 uppercase tracking-wider block mb-0.5">
                        {post.category}
                      </span>
                      <Link
                        to={`/blog/${post._id}`}
                        className="font-semibold text-sm text-slate-850 dark:text-slate-200 hover:text-violet-600 dark:hover:text-violet-400 transition-colors line-clamp-2 leading-snug"
                      >
                        {post.title}
                      </Link>
                      
                      <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 dark:text-slate-500">
                        <span className="truncate">by {post.author?.username}</span>
                        <span>•</span>
                        <span>{new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Info / Platform Rules Card */}
          <div className="bg-gradient-to-tr from-violet-600 to-indigo-700 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
            {/* Background blur circle */}
            <div className="absolute -top-12 -right-12 w-28 h-28 bg-white/10 rounded-full blur-xl" />
            <h3 className="font-display font-bold text-lg mb-3 relative z-10">Start Writing Today</h3>
            <p className="text-white/80 text-sm mb-6 leading-relaxed relative z-10">
              Join our growing writing community! Share your unique thoughts, insights, and stories with readers all over the world.
            </p>
            <Link
              to="/create"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-violet-700 hover:bg-slate-50 text-xs font-bold rounded-lg shadow-sm hover:shadow-md transition-all relative z-10"
            >
              Get Started
              <ChevronRight size={14} />
            </Link>
          </div>
        </aside>

      </div>
    </div>
  );
};

export default Home;
