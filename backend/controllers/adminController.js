import User from '../models/User.js';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';

// @desc    Get admin statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBlogs = await Blog.countDocuments();
    const totalComments = await Comment.countDocuments();
    const totalBanned = await User.countDocuments({ isBanned: true });

    // Grab recent 5 blogs with author info
    const recentBlogs = await Blog.find()
      .populate('author', 'username email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalUsers,
      totalBlogs,
      totalComments,
      totalBanned,
      recentBlogs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (for user management)
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Ban or Unban a user
// @route   PUT /api/admin/users/:id/ban
// @access  Private/Admin
export const toggleUserBan = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Prevent admin from banning themselves
    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot ban your own administrative account');
    }

    user.isBanned = !user.isBanned;
    await user.save();

    res.json({
      message: `User has been successfully ${user.isBanned ? 'banned' : 'unbanned'}`,
      user: {
        _id: user._id,
        username: user.username,
        isBanned: user.isBanned,
      },
    });
  } catch (error) {
    next(error);
  }
};
