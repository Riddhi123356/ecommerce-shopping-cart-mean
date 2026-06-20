const express = require('express');
const {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// All order routes require authentication
router.use(auth);

// User endpoints
router.post('/', createOrder);
router.get('/', getUserOrders);

// Admin endpoints
router.get('/admin', getAllOrders);
router.put('/:orderId/status', updateOrderStatus);

module.exports = router;
