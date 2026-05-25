import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../utils/api.js';
import BlogCard from '../components/BlogCard.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';
import toast from 'react-hot-toast';
import { User, BookMarked, UserCheck, Key, Shield, Image, Upload, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('my-blogs'); // 'my-blogs', 'saved-blogs', 'profile'
  
  // Blogs state
  const [myBlogs, setMyBlogs] = useState([]);
  const [savedBlogs, setSavedBlogs] = useState([]);
  const [myBlogsLoading, setMyBlogsLoading] = useState(true);
  const [savedBlogsLoading, setSavedBlogsLoading] = useState(true);

  // Profile Edit state
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState('');
  const [avatarType, setAvatarType] = useState('upload'); // 'upload' or 'url'
  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileSubmitting, setProfileSubmitting] = useState(false);

  // Sync profile details when user is loaded
  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setEmail(user.email || '');
      if (user.avatar?.startsWith('http') || user.avatar?.startsWith('https')) {
        setAvatarType('url');
        setAvatarUrlInput(user.avatar);
      } else {
        setAvatarType('upload');
        setAvatar(user.avatar || '');
      }
    }
  }, [user]);

  // Fetch user's blogs
  const fetchMyBlogs = async () => {
    if (!user) return;
    setMyBlogsLoading(true);
    try {
      const { data } = await api.get('/blogs', {
        params: { author: user._id, limit: 50 },
      });
      setMyBlogs(data.blogs);
    } catch (error) {
      toast.error('Failed to load your articles');
    } finally {
      setMyBlogsLoading(false);
    }
  };

  // Fetch saved/bookmarked blogs
  const fetchSavedBlogs = async () => {
    if (!user) return;
    setSavedBlogsLoading(true);
    try {
      const { data } = await api.get('/blogs', {
        params: { savedBy: user._id, limit: 50 },
      });
      setSavedBlogs(data.blogs);
    } catch (error) {
      toast.error('Failed to load bookmarked articles');
    } finally {
      setSavedBlogsLoading(false);
    }
  };

  // Refetch lists on tab change
  useEffect(() => {
    if (activeTab === 'my-blogs') {
      fetchMyBlogs();
    } else if (activeTab === 'saved-blogs') {
      fetchSavedBlogs();
    }
  }, [activeTab, user]);

  const handleAvatarFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1 * 1024 * 1024) {
        toast.error('Avatar size must be less than 1MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    if (password && password.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    let finalAvatar = avatar;
    if (avatarType === 'url') {
      finalAvatar = avatarUrlInput;
    }

    setProfileSubmitting(true);
    const result = await updateProfile({
      username,
      email,
      avatar: finalAvatar,
      password: password || undefined,
    });
    setProfileSubmitting(false);

    if (result.success) {
      toast.success('Profile updated successfully!');
      setPassword('');
      setConfirmPassword('');
    } else {
      toast.error(result.message);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Profile summary header */}
      <section className="glass-panel border border-slate-100 dark:border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 shadow-sm mb-10 relative overflow-hidden">
        {/* Abstract blur background */}
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-violet-500/5 rounded-full blur-2xl" />

        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.username}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover ring-4 ring-violet-500/10 shadow-md"
          />
        ) : (
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-violet-100 dark:bg-violet-950 flex items-center justify-center text-violet-600 dark:text-violet-300 text-4xl font-extrabold ring-4 ring-violet-500/10 shadow-md">
            {user.username.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="text-center sm:text-left space-y-1.5 flex-1 min-w-0">
          <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2">
            <h2 className="font-display font-extrabold text-2xl text-slate-850 dark:text-white">
              {user.username}
            </h2>
            {user.role === 'admin' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold tracking-wider rounded bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-400 uppercase">
                <Shield size={10} />
                Admin
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
          <div className="flex items-center justify-center sm:justify-start gap-3 mt-4 text-xs font-semibold text-slate-400">
            <span>Joined: {new Date(user.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </section>

      {/* Main Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column Tabs Side Menu */}
        <aside className="lg:col-span-3 glass-panel border border-slate-100 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-1">
          <button
            onClick={() => setActiveTab('my-blogs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'my-blogs'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-650 hover:bg-slate-55 dark:text-slate-400 dark:hover:bg-slate-800/50'
            }`}
          >
            <FileText size={16} />
            My Articles
          </button>

          <button
            onClick={() => setActiveTab('saved-blogs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'saved-blogs'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-650 hover:bg-slate-55 dark:text-slate-400 dark:hover:bg-slate-800/50'
            }`}
          >
            <BookMarked size={16} />
            Saved Blogs
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-650 hover:bg-slate-55 dark:text-slate-400 dark:hover:bg-slate-800/50'
            }`}
          >
            <User size={16} />
            Edit Profile
          </button>
        </aside>

        {/* Right Column Tabs Panel Details */}
        <main className="lg:col-span-9">
          
          {/* Tab 1: My Blogs */}
          {activeTab === 'my-blogs' && (
            <div className="space-y-6">
              <h3 className="font-display font-extrabold text-xl text-slate-850 dark:text-white">
                My Articles ({myBlogs.length})
              </h3>
              {myBlogsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[...Array(2)].map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : myBlogs.length === 0 ? (
                <div className="text-center py-14 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900/30">
                  <p className="text-slate-500 mb-4 text-sm">You haven't written any articles yet.</p>
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-violet-650 hover:bg-violet-600 text-white transition-colors"
                  >
                    Draft your first post
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {myBlogs.map((blog) => (
                    <BlogCard key={blog._id} blog={blog} onActionSuccess={fetchMyBlogs} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Saved Blogs */}
          {activeTab === 'saved-blogs' && (
            <div className="space-y-6">
              <h3 className="font-display font-extrabold text-xl text-slate-850 dark:text-white">
                Saved Blogs ({savedBlogs.length})
              </h3>
              {savedBlogsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[...Array(2)].map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              ) : savedBlogs.length === 0 ? (
                <div className="text-center py-14 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900/30">
                  <p className="text-slate-500 text-sm">No bookmarked articles yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {savedBlogs.map((blog) => (
                    <BlogCard key={blog._id} blog={blog} onActionSuccess={fetchSavedBlogs} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Edit Profile */}
          {activeTab === 'profile' && (
            <div className="glass-panel border border-slate-100 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm">
              <h3 className="font-display font-extrabold text-xl text-slate-850 dark:text-white mb-6 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                Update Account Settings
              </h3>

              <form onSubmit={handleProfileSubmit} className="space-y-6">
                
                {/* Username & Email inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-2">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="block w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-sm"
                    />
                  </div>
                </div>

                {/* Avatar uploader */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350">
                    Profile Avatar / Picture
                  </label>
                  
                  <div className="flex border border-slate-200 dark:border-slate-800 rounded-xl p-1 w-fit bg-slate-100 dark:bg-slate-900/50 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setAvatarType('upload')}
                      className={`px-3 py-1 font-bold rounded-md transition-all flex items-center gap-1 ${
                        avatarType === 'upload'
                          ? 'bg-white dark:bg-slate-800 text-violet-650 dark:text-violet-400 shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <Upload size={11} />
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setAvatarType('url')}
                      className={`px-3 py-1 font-bold rounded-md transition-all flex items-center gap-1 ${
                        avatarType === 'url'
                          ? 'bg-white dark:bg-slate-800 text-violet-650 dark:text-violet-400 shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <Image size={11} />
                      Paste URL
                    </button>
                  </div>

                  {avatarType === 'upload' ? (
                    <div className="flex items-center gap-4">
                      {avatar && (
                        <img src={avatar} alt="Avatar Preview" className="w-16 h-16 rounded-xl object-cover ring-2 ring-violet-500/10 shadow-inner" />
                      )}
                      <label className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 text-xs font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                        <Upload size={14} className="text-slate-400" />
                        Choose Avatar Image
                        <input type="file" accept="image/*" className="hidden" onChange={handleAvatarFile} />
                      </label>
                    </div>
                  ) : (
                    <input
                      type="url"
                      placeholder="Paste link to avatar (e.g. Dicebear seed link)..."
                      value={avatarUrlInput}
                      onChange={(e) => setAvatarUrlInput(e.target.value)}
                      className="block w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-sm"
                    />
                  )}
                </div>

                {/* Password modification fields */}
                <div className="border-t border-slate-100 dark:border-slate-800/80 pt-6 space-y-4">
                  <h4 className="font-display font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Key size={14} className="text-slate-455" />
                    Change Password (leave empty to keep current)
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="block w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-350 mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="block w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={profileSubmitting}
                    className="inline-flex justify-center items-center gap-2 py-2.5 px-5 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-sm transition-all"
                  >
                    {profileSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <UserCheck size={18} />
                        Update Profile
                      </>
                    )}
                  </button>
                </div>

              </form>
            </div>
          )}

        </main>

      </div>
    </div>
  );
};

export default Dashboard;
