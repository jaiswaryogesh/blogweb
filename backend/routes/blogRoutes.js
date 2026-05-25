import express from 'express';
import {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  likeBlog,
  bookmarkBlog,
  getTrendingBlogs,
  getRelatedBlogs,
} from '../controllers/blogController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(getBlogs).post(protect, createBlog);
router.get('/trending', getTrendingBlogs);
router.route('/:id').get(getBlogById).put(protect, updateBlog).delete(protect, deleteBlog);
router.post('/:id/like', protect, likeBlog);
router.post('/:id/bookmark', protect, bookmarkBlog);
router.get('/:id/related', getRelatedBlogs);

export default router;
