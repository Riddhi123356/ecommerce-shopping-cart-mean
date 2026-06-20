const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { formatCart } = require('../utils/cart');

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');

  if (!cart) {
    await Cart.create({ user: userId, items: [] });
    cart = await Cart.findOne({ user: userId }).populate('items.product');
  }

  return cart;
}

async function getCart(req, res) {
  const cart = await getOrCreateCart(req.user._id);
  return res.json(formatCart(cart));
}

async function addToCart(req, res) {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  if (product.stock < Number(quantity)) {
    return res.status(400).json({ message: 'Requested quantity exceeds stock.' });
  }

  const cart = await getOrCreateCart(req.user._id);
  const existingItem = cart.items.find((item) => item.product._id.toString() === productId);

  if (existingItem) {
    const updatedQuantity = existingItem.quantity + Number(quantity);
    if (product.stock < updatedQuantity) {
      return res.status(400).json({ message: 'Requested quantity exceeds stock.' });
    }
    existingItem.quantity = updatedQuantity;
  } else {
    cart.items.push({ product: product._id, quantity: Number(quantity) });
  }

  await cart.save();
  await cart.populate('items.product');

  return res.status(201).json(formatCart(cart));
}

async function updateCartItem(req, res) {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((entry) => entry.product._id.toString() === req.params.productId);

  if (!item) {
    return res.status(404).json({ message: 'Cart item not found.' });
  }

  if (Number(quantity) <= 0) {
    cart.items = cart.items.filter((entry) => entry.product._id.toString() !== req.params.productId);
  } else {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    if (product.stock < Number(quantity)) {
      return res.status(400).json({ message: 'Requested quantity exceeds stock.' });
    }
    item.quantity = Number(quantity);
  }

  await cart.save();
  await cart.populate('items.product');

  return res.json(formatCart(cart));
}

async function removeCartItem(req, res) {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((entry) => entry.product._id.toString() !== req.params.productId);
  await cart.save();
  await cart.populate('items.product');

  return res.json(formatCart(cart));
}

module.exports = { getCart, addToCart, updateCartItem, removeCartItem };
