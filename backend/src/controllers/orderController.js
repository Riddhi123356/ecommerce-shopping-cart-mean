const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Place an order based on items sent from the frontend cart
async function createOrder(req, res) {
  try {
    const { shippingAddress, items } = req.body;
    
    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required.' });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty. Cannot place order.' });
    }

    // Verify stock availability
    for (let item of items) {
      const dbProduct = await Product.findById(item._id);
      if (!dbProduct) {
        return res.status(400).json({ message: `Product ${item.name || 'in cart'} not found.` });
      }
      if (dbProduct.stock < item.qty) {
        return res.status(400).json({ message: `Not enough stock for ${item.name || dbProduct.name}. Only ${dbProduct.stock} left.` });
      }
    }

    let totalAmount = 0;
    const orderItems = items.map(item => {
      totalAmount += item.price * item.qty;
      return {
        product: item._id,
        quantity: item.qty,
        price: item.price
      };
    });

    const order = new Order({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress
    });

    await order.save();

    // Decrease the stock for each purchased item
    for (let item of items) {
      await Product.findByIdAndUpdate(item._id, { $inc: { stock: -item.qty } });
    }

    return res.status(201).json({ message: 'Order placed successfully!', order });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Error placing order.' });
  }
}

// Get logged-in user's orders
async function getUserOrders(req, res) {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.product')
      .sort({ createdAt: -1 }); // Newest first
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching orders.' });
  }
}

// Get all orders (for Admin Dashboard)
async function getAllOrders(req, res) {
  try {
    // Basic admin check (could use requireRole middleware if implemented)
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admins only.' });
    }

    const orders = await Order.find()
      .populate('user', 'email')
      .populate('items.product')
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching all orders.' });
  }
}

// Update order status (for Admin Dashboard)
async function updateOrderStatus(req, res) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admins only.' });
    }

    const { status } = req.body;
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status update.' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.orderId, 
      { status }, 
      { new: true }
    );
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    return res.json({ message: 'Order status updated.', order });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating order.' });
  }
}

module.exports = { createOrder, getUserOrders, getAllOrders, updateOrderStatus };
