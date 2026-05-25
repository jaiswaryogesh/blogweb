import Blog from '../models/Blog.js';
import User from '../models/User.js';
import Comment from '../models/Comment.js';

// @desc    Get all blogs (filters, search, sorting, pagination)
// @route   GET /api/blogs
// @access  Public
export const getBlogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;

    // Sanitize parameters to prevent NoSQL object injection
    const searchParam = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const categoryParam = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const authorParam = typeof req.query.author === 'string' ? req.query.author.trim() : '';
    const savedByParam = typeof req.query.savedBy === 'string' ? req.query.savedBy.trim() : '';
    const sortParam = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'latest';

    let query = {};

    // Search query
    if (searchParam) {
      const searchRegex = new RegExp(searchParam, 'i');
      query.$or = [
        { title: searchRegex },
        { content: searchRegex },
        { category: searchRegex },
        { tags: { $in: [searchRegex] } },
      ];
    }

    // Category filter
    if (categoryParam && categoryParam !== 'All') {
      query.category = { $regex: `^${categoryParam}$`, $options: 'i' };
    }

    // Author filter (dashboard)
    if (authorParam) {
      query.author = authorParam;
    }

    // Saved blogs filter
    if (savedByParam) {
      const user = await User.findById(savedByParam);
      if (user) {
        query._id = { $in: user.savedBlogs };
      } else {
        return res.json({ blogs: [], page, pages: 0, total: 0 });
      }
    }

    // Sort options
    let sortQuery = { createdAt: -1 };
    if (sortParam === 'popular' || sortParam === 'trending') {
      const count = await Blog.countDocuments(query);
      const blogs = await Blog.aggregate([
        { $match: query },
        { $addFields: { likesCount: { $size: '$likes' } } },
        { $sort: { likesCount: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: 'users',
            localField: 'author',
            foreignField: '_id',
            as: 'authorInfo',
          },
        },
        { $unwind: '$authorInfo' },
        {
          $project: {
            title: 1,
            content: 1,
            thumbnail: 1,
            category: 1,
            tags: 1,
            readTime: 1,
            likes: 1,
            createdAt: 1,
            updatedAt: 1,
            'author._id': '$authorInfo._id',
            'author.username': '$authorInfo.username',
            'author.avatar': '$authorInfo.avatar',
          },
        },
      ]);

      return res.json({
        blogs,
        page,
        pages: Math.ceil(count / limit),
        total: count,
      });
    }

    if (sortParam === 'oldest') {
      sortQuery = { createdAt: 1 };
    }

    const count = await Blog.countDocuments(query);
    const blogs = await Blog.find(query)
      .populate('author', 'username avatar')
      .sort(sortQuery)
      .skip(skip)
      .limit(limit);

    res.json({
      blogs,
      page,
      pages: Math.ceil(count / limit),
      total: count,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single blog details
// @route   GET /api/blogs/:id
// @access  Public
export const getBlogById = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('author', 'username avatar')
      .populate('likes', 'username avatar');

    if (!blog) {
      res.status(404);
      throw new Error('Blog post not found');
    }

    res.json(blog);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a blog post
// @route   POST /api/blogs
// @access  Private
export const createBlog = async (req, res, next) => {
  const { title, content, thumbnail, category, tags } = req.body;

  try {
    if (!title || !content || !thumbnail || !category) {
      res.status(400);
      throw new Error('Please fill in all required fields (title, content, thumbnail, category)');
    }

    // Auto-calculate read time: ~200 words per minute
    const wordCount = content.trim().split(/\s+/).length;
    const readTime = Math.ceil(wordCount / 200) || 1;

    // Process tags
    const parsedTags = Array.isArray(tags)
      ? tags
      : tags
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    const blog = await Blog.create({
      title,
      content,
      thumbnail,
      category,
      tags: parsedTags,
      readTime,
      author: req.user._id,
    });

    res.status(201).json(blog);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a blog post
// @route   PUT /api/blogs/:id
// @access  Private
export const updateBlog = async (req, res, next) => {
  const { title, content, thumbnail, category, tags } = req.body;

  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    // Check ownership
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to update this blog');
    }

    // Auto-calculate read time
    let readTime = blog.readTime;
    if (content) {
      const wordCount = content.trim().split(/\s+/).length;
      readTime = Math.ceil(wordCount / 200) || 1;
    }

    // Process tags if provided
    let parsedTags = blog.tags;
    if (tags !== undefined) {
      parsedTags = Array.isArray(tags)
        ? tags
        : tags.split(',').map((t) => t.trim()).filter(Boolean);
    }

    blog.title = title || blog.title;
    blog.content = content || blog.content;
    blog.thumbnail = thumbnail || blog.thumbnail;
    blog.category = category || blog.category;
    blog.tags = parsedTags;
    blog.readTime = readTime;

    const updatedBlog = await blog.save();
    res.json(updatedBlog);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a blog post
// @route   DELETE /api/blogs/:id
// @access  Private
export const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    // Check ownership or admin
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to delete this blog');
    }

    // Delete comments under the blog
    await Comment.deleteMany({ blog: blog._id });

    // Remove blog reference from all users' savedBlogs list
    await User.updateMany(
      { savedBlogs: blog._id },
      { $pull: { savedBlogs: blog._id } }
    );

    // Delete the blog
    await blog.deleteOne();

    res.json({ message: 'Blog and associated comments deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Like / Unlike a blog post
// @route   POST /api/blogs/:id/like
// @access  Private
export const likeBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    const userId = req.user._id;
    const isLiked = blog.likes.includes(userId);

    if (isLiked) {
      // Unlike
      blog.likes = blog.likes.filter((id) => id.toString() !== userId.toString());
    } else {
      // Like
      blog.likes.push(userId);
    }

    await blog.save();
    res.json({
      likes: blog.likes,
      likesCount: blog.likes.length,
      isLiked: !isLiked,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Bookmark / Unbookmark a blog post
// @route   POST /api/blogs/:id/bookmark
// @access  Private
export const bookmarkBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    const user = await User.findById(req.user._id);
    const isBookmarked = user.savedBlogs.includes(blog._id);

    if (isBookmarked) {
      // Remove bookmark
      user.savedBlogs = user.savedBlogs.filter(
        (id) => id.toString() !== blog._id.toString()
      );
    } else {
      // Add bookmark
      user.savedBlogs.push(blog._id);
    }

    await user.save();
    res.json({
      savedBlogs: user.savedBlogs,
      isBookmarked: !isBookmarked,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get trending blogs
// @route   GET /api/blogs/trending
// @access  Public
export const getTrendingBlogs = async (req, res, next) => {
  try {
    // Aggregation to sort by size of likes array
    const blogs = await Blog.aggregate([
      { $addFields: { likesCount: { $size: '$likes' } } },
      { $sort: { likesCount: -1, createdAt: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'authorInfo',
        },
      },
      { $unwind: '$authorInfo' },
      {
        $project: {
          title: 1,
          thumbnail: 1,
          category: 1,
          likes: 1,
          createdAt: 1,
          'author._id': '$authorInfo._id',
          'author.username': '$authorInfo.username',
          'author.avatar': '$authorInfo.avatar',
        },
      },
    ]);

    res.json(blogs);
  } catch (error) {
    next(error);
  }
};

// @desc    Get related blogs (same category, excluding current)
// @route   GET /api/blogs/:id/related
// @access  Public
export const getRelatedBlogs = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      res.status(404);
      throw new Error('Blog not found');
    }

    const related = await Blog.find({
      category: blog.category,
      _id: { $ne: blog._id },
    })
      .populate('author', 'username avatar')
      .limit(3);

    res.json(related);
  } catch (error) {
    next(error);
  }
};
