const bcrypt = require('bcryptjs');
const Cart = require('../models/Cart');
const User = require('../models/User');
const { signToken } = require('../utils/token');

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    address: user.address
  };
}

async function register(req, res) {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: passwordHash });
  await Cart.create({ user: user._id, items: [] });

  return res.status(201).json({ token: signToken(user), user: sanitizeUser(user) });
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  return res.json({ token: signToken(user), user: sanitizeUser(user) });
}

function me(req, res) {
  return res.json({ user: sanitizeUser(req.user) });
}

async function updateProfile(req, res) {
  try {
    const { name, address } = req.body;
    
    // Only update allowed fields
    if (name) req.user.name = name;
    if (address !== undefined) req.user.address = address;

    await req.user.save();
    return res.json({ message: 'Profile updated successfully', user: sanitizeUser(req.user) });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating profile' });
  }
}

module.exports = { register, login, me, updateProfile };
