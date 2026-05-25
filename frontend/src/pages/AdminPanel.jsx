import React, { useState, useEffect } from 'react';
import api from '../utils/api.js';
import toast from 'react-hot-toast';
import { Users, FileText, MessageSquare, Ban, ShieldAlert, Trash2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const AdminPanel = () => {
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [blogsList, setBlogsList] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [blogsLoading, setBlogsLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState('users'); // 'users', 'blogs'

  // Fetch admin platform statistics
  const fetchStats = async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data);
    } catch (error) {
      toast.error('Failed to load administrator statistics');
    } finally {
      setLoading(false);
    }
  };

  // Fetch all users list
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsersList(data);
    } catch (error) {
      toast.error('Failed to load users database');
    } finally {
      setUsersLoading(false);
    }
  };

  // Fetch all blogs list for moderation
  const fetchBlogs = async () => {
    setBlogsLoading(true);
    try {
      // Fetch limit 100 to get comprehensive listing
      const { data } = await api.get('/blogs', { params: { limit: 100 } });
      setBlogsList(data.blogs);
    } catch (error) {
      toast.error('Failed to load articles listing');
    } finally {
      setBlogsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchUsers();
    fetchBlogs();
  }, []);

  const handleBanToggle = async (userId, currentBanStatus, username) => {
    const actionText = currentBanStatus ? 'unban' : 'ban';
    if (window.confirm(`Are you sure you want to ${actionText} user: "${username}"?`)) {
      try {
        const { data } = await api.put(`/admin/users/${userId}/ban`);
        toast.success(data.message);
        
        // Update user state locally
        setUsersList(usersList.map(u => u._id === userId ? { ...u, isBanned: !currentBanStatus } : u));
        // Refetch stats to update counter
        fetchStats();
      } catch (error) {
        toast.error(error.response?.data?.message || `Failed to ${actionText} user`);
      }
    }
  };

  const handleDeleteBlog = async (blogId, title) => {
    if (window.confirm(`Are you sure you want to moderate and DELETE blog post: "${title}"?`)) {
      try {
        await api.delete(`/blogs/${blogId}`);
        toast.success('Blog post moderated and deleted successfully');
        setBlogsList(blogsList.filter(b => b._id !== blogId));
        fetchStats();
      } catch (error) {
        toast.error('Failed to delete blog post');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500">Loading admin parameters...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title */}
      <div className="mb-10">
        <h1 className="font-display font-extrabold text-3xl text-slate-850 dark:text-white">
          Admin Dashboard
        </h1>
        <p className="text-sm text-slate-500 mt-1">Platform moderation and statistics oversight.</p>
      </div>

      {/* Stats Cards Widget Row */}
      {stats && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Total Users */}
          <div className="glass-panel border border-slate-100 dark:border-slate-850/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 flex-shrink-0">
              <Users size={22} />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Users</span>
              <span className="font-display font-extrabold text-2xl text-slate-850 dark:text-white">{stats.totalUsers}</span>
            </div>
          </div>

          {/* Banned Users */}
          <div className="glass-panel border border-slate-100 dark:border-slate-855/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950/40 flex items-center justify-center text-red-600 dark:text-red-400 flex-shrink-0">
              <Ban size={22} />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Banned Users</span>
              <span className="font-display font-extrabold text-2xl text-slate-850 dark:text-white">{stats.totalBanned}</span>
            </div>
          </div>

          {/* Total Blogs */}
          <div className="glass-panel border border-slate-100 dark:border-slate-850/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0">
              <FileText size={22} />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Blogs</span>
              <span className="font-display font-extrabold text-2xl text-slate-850 dark:text-white">{stats.totalBlogs}</span>
            </div>
          </div>

          {/* Total Comments */}
          <div className="glass-panel border border-slate-100 dark:border-slate-850/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center text-amber-600 dark:text-amber-400 flex-shrink-0">
              <MessageSquare size={22} />
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Comments</span>
              <span className="font-display font-extrabold text-2xl text-slate-850 dark:text-white">{stats.totalComments}</span>
            </div>
          </div>
        </section>
      )}

      {/* Inner tabs selector for listing moderation */}
      <div className="border-b border-slate-100 dark:border-slate-800/80 mb-6 flex gap-4">
        <button
          onClick={() => setActiveSubTab('users')}
          className={`pb-3 font-semibold text-sm transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'users'
              ? 'border-violet-650 text-violet-600 dark:text-violet-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
          }`}
        >
          Manage Users
        </button>
        <button
          onClick={() => setActiveSubTab('blogs')}
          className={`pb-3 font-semibold text-sm transition-all border-b-2 cursor-pointer ${
            activeSubTab === 'blogs'
              ? 'border-violet-650 text-violet-600 dark:text-violet-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
          }`}
        >
          Manage Articles
        </button>
      </div>

      {/* Users table grid */}
      {activeSubTab === 'users' && (
        <div className="glass-panel border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          {usersLoading ? (
            <div className="p-10 text-center animate-pulse space-y-4">
              <div className="h-6 w-full bg-slate-100 dark:bg-slate-800 rounded" />
              <div className="h-6 w-full bg-slate-100 dark:bg-slate-800 rounded" />
              <div className="h-6 w-full bg-slate-100 dark:bg-slate-800 rounded" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800/80">
                <thead className="bg-slate-50/50 dark:bg-slate-900/40">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 bg-white dark:bg-slate-900/10 text-sm">
                  {usersList.map((usr) => (
                    <tr key={usr._id} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap flex items-center gap-3">
                        {usr.avatar ? (
                          <img src={usr.avatar} alt={usr.username} className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 font-semibold text-xs">
                            {usr.username.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{usr.username}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-500 dark:text-slate-400">{usr.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${
                          usr.role === 'admin'
                            ? 'bg-violet-100 dark:bg-violet-950/60 text-violet-750 dark:text-violet-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        }`}>
                          {usr.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${
                          usr.isBanned
                            ? 'bg-red-100 dark:bg-red-950/40 text-red-750 dark:text-red-400'
                            : 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-755 dark:text-emerald-400'
                        }`}>
                          {usr.isBanned ? 'Banned' : 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                        <button
                          onClick={() => handleBanToggle(usr._id, usr.isBanned, usr.username)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-bold rounded-lg transition-colors cursor-pointer ${
                            usr.isBanned
                              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 hover:bg-emerald-100'
                              : 'bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 hover:bg-red-100'
                          }`}
                        >
                          <Ban size={12} />
                          {usr.isBanned ? 'Unban User' : 'Ban User'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Blogs list table */}
      {activeSubTab === 'blogs' && (
        <div className="glass-panel border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          {blogsLoading ? (
            <div className="p-10 text-center animate-pulse space-y-4">
              <div className="h-6 w-full bg-slate-100 dark:bg-slate-800 rounded" />
              <div className="h-6 w-full bg-slate-100 dark:bg-slate-800 rounded" />
            </div>
          ) : blogsList.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-sm">
              No blog posts found on this platform.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800/80">
                <thead className="bg-slate-50/50 dark:bg-slate-900/40">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Cover & Title</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Author</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Likes count</th>
                    <th className="px-6 py-3.5 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 bg-white dark:bg-slate-900/10 text-sm">
                  {blogsList.map((bg) => (
                    <tr key={bg._id} className="hover:bg-slate-50/30 dark:hover:bg-slate-900/30 transition-colors">
                      <td className="px-6 py-4 flex gap-3 items-center min-w-[300px]">
                        <img src={bg.thumbnail} alt={bg.title} className="w-12 h-8 rounded object-cover flex-shrink-0 bg-slate-100" />
                        <div className="truncate">
                          <Link to={`/blog/${bg._id}`} className="font-semibold text-slate-850 dark:text-slate-200 hover:text-violet-650 flex items-center gap-1">
                            <span className="truncate">{bg.title}</span>
                            <ExternalLink size={12} className="text-slate-400" />
                          </Link>
                          <span className="text-[10px] text-slate-400">{new Date(bg.createdAt).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-600 dark:text-slate-350">{bg.author?.username || 'Unknown'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400">
                          {bg.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-550 dark:text-slate-300 font-semibold">{bg.likes?.length || 0} Likes</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                        <button
                          onClick={() => handleDeleteBlog(bg._id, bg.title)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 hover:bg-red-100 font-bold rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 size={12} />
                          Delete Blog
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default AdminPanel;
