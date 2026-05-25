import express from 'express';
import {
  createComment,
  getCommentsByBlog,
  deleteComment,
} from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// DELETE comment by commentId
router.delete('/:commentId', protect, deleteComment);

// GET comments for a blog and POST new comment
router.route('/blog/:id')
  .get(getCommentsByBlog)
  .post(protect, createComment);

export default router;
