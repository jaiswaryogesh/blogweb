import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Please add content'],
    },
    thumbnail: {
      type: String,
      required: [true, 'Please add a thumbnail image'],
    },
    category: {
      type: String,
      required: [true, 'Please add a category'],
      trim: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    readTime: {
      type: Number,
      default: 5,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Add text indexes for title, content, tags, and category search
blogSchema.index({
  title: 'text',
  content: 'text',
  category: 'text',
  tags: 'text'
});

const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
