const bcrypt = require('bcryptjs');
const Cart = require('./models/Cart');
const Product = require('./models/Product');
const User = require('./models/User');
const config = require('./config');

const defaultProducts = [
  {
    name: 'Aurora Headphones',
    category: 'Electronics',
    description: 'Wireless over-ear headphones with 30-hour battery life and balanced sound.',
    price: 89,
    stock: 14,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80'
  },
  {
    name: 'Terra Running Shoes',
    category: 'Fashion',
    description: 'Everyday runners with breathable mesh, responsive foam, and strong street grip.',
    price: 64,
    stock: 22,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80'
  },
  {
    name: 'Oak Desk Lamp',
    category: 'Home',
    description: 'Warm wood desk lamp with touch dimming and a calm studio-friendly glow.',
    price: 42,
    stock: 9,
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'
  },
  {
    name: 'Nomad Backpack',
    category: 'Accessories',
    description: 'Water-resistant commuter backpack with laptop sleeve and hidden quick-access pocket.',
    price: 58,
    stock: 17,
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80'
  }
];

async function seedAdmin() {
  const existingAdmin = await User.findOne({ email: config.adminEmail.toLowerCase() });
  if (existingAdmin) return;

  const password = await bcrypt.hash(config.adminPassword, 10);
  const admin = await User.create({
    name: config.adminName,
    email: config.adminEmail,
    password,
    role: 'admin'
  });

  await Cart.create({ user: admin._id, items: [] });
}

async function seedProducts() {
  if ((await Product.countDocuments()) > 0) return;
  await Product.insertMany(defaultProducts);
}

async function runSeed() {
  await seedAdmin();
  await seedProducts();
}

module.exports = { runSeed };
