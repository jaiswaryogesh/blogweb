import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';

// Load environment variables
dotenv.config();

const seedAdmin = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blog-platform';
    await mongoose.connect(mongoUri);
    console.log('Database connected for seeding...');

    // Check if admin already exists
    const adminExists = await User.findOne({ role: 'admin' });

    if (adminExists) {
      console.log(`An admin account already exists: ${adminExists.email} (Username: ${adminExists.username})`);
      process.exit(0);
    }

    // Create default admin
    const adminUser = new User({
      username: 'admin',
      email: 'admin@inkflow.com',
      password: 'adminpassword123', // Will be hashed automatically by userSchema pre-save hook
      role: 'admin',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=admin',
    });

    await adminUser.save();
    console.log('--------------------------------------------------');
    console.log('Default Admin Account Created Successfully!');
    console.log('Email: admin@inkflow.com');
    console.log('Password: adminpassword123');
    console.log('Role: admin');
    console.log('--------------------------------------------------');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedAdmin();
