const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Blog = require('../src/models/Blog');
const slugify = require('../src/utils/slugify');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for seeding...');

    await User.deleteMany();
    await Category.deleteMany();
    await Blog.deleteMany();

    const adminUser = await User.create({
      name: 'Admin Author',
      email: 'admin@blogsphere.com',
      password: 'password123',
      role: 'admin',
      bio: 'Full-stack developer and tech writer.',
    });

    const catNames = ['Web Development', 'JavaScript', 'React & Frontend', 'Node.js & Backend', 'Career & Interviews'];
    const categories = await Category.insertMany(
      catNames.map((name) => ({
        name,
        slug: slugify(name),
        description: `Articles and tutorials about ${name}`,
      }))
    );

    const blogs = [];
    for (let i = 1; i <= 10; i++) {
      const title = `Mastering Modern Web Development Part ${i}`;
      blogs.push({
        title,
        slug: slugify(title),
        excerpt: `A complete practical guide on building scalable web applications - Part ${i}.`,
        content: `Here is the detailed content for ${title}. Practice consistently and build real projects!`,
        author: adminUser._id,
        category: categories[i % categories.length]._id,
        tags: ['mern', 'javascript', i % 2 === 0 ? 'backend' : 'frontend'],
        status: 'published',
        isFeatured: i <= 3,
        viewsCount: i * 15,
      });
    }

    await Blog.insertMany(blogs);
    console.log('Seeded 1 user, 5 categories, and 10 blogs successfully!');
    process.exit();
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();