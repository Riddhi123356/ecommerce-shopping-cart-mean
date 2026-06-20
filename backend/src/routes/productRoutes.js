const express = require('express');
const {
  createProduct,
  deleteProduct,
  getProduct,
  getProducts,
  updateProduct
} = require('../controllers/productController');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', auth, requireRole('admin'), createProduct);
router.put('/:id', auth, requireRole('admin'), updateProduct);
router.delete('/:id', auth, requireRole('admin'), deleteProduct);

module.exports = router;
