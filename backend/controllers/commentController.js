import Comment from '../models/Comment.js';
import Blog from '../models/Blog.js';

// @desc    Get all comments for a blog
// @route   GET /api/blogs/:id/comments
// @access  Public
export const getCommentsByBlog = async (req, res, next) => {
  try {
    const comments = await Comment.find({ blog: req.params.id })
      .populate('user', 'username avatar')
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a comment
// @route   POST /api/blogs/:id/comments
// @access  Private
export const createComment = async (req, res, next) => {
  const { content } = req.body;

  try {
    if (!content) {
      res.status(400);
      throw new Error('Comment content cannot be empty');
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    const comment = await Comment.create({
      content,
      user: req.user._id,
      blog: blog._id,
    });

    // Populate user details for immediate display in frontend
    const populatedComment = await Comment.findById(comment._id).populate(
      'user',
      'username avatar'
    );

    res.status(201).json(populatedComment);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:commentId
// @access  Private
export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId).populate('blog');

    if (!comment) {
      res.status(404);
      throw new Error('Comment not found');
    }

    // Check authorization:
    // 1. Comment author
    // 2. Blog owner
    // 3. Admin
    const isCommentAuthor = comment.user.toString() === req.user._id.toString();
    const isBlogOwner = comment.blog.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCommentAuthor && !isBlogOwner && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to delete this comment');
    }

    await comment.deleteOne();
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    next(error);
  }
};
