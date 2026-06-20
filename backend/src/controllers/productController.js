const Product = require('../models/Product');

function buildFilter(query) {
  const filter = {};

  if (query.q) {
    filter.$or = [
      { name: { $regex: query.q, $options: 'i' } },
      { category: { $regex: query.q, $options: 'i' } }
    ];
  }

  if (query.category) {
    filter.category = { $regex: `^${query.category}$`, $options: 'i' };
  }

  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }

  return filter;
}

async function getProducts(req, res) {
  const sort =
    req.query.sort === 'price_desc' ? { price: -1 } :
      req.query.sort === 'price_asc' ? { price: 1 } :
        req.query.sort === 'latest' ? { createdAt: -1 } :
          { name: 1 };

  const [products, categories] = await Promise.all([
    Product.find(buildFilter(req.query)).sort(sort),
    Product.distinct('category')
  ]);

  return res.json({ products, categories });
}

async function getProduct(req, res) {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  return res.json(product);
}

async function createProduct(req, res) {
  const { name, category, description, price, stock, imageUrl } = req.body;

  if (!name || !category || !description || price === undefined || stock === undefined) {
    return res.status(400).json({ message: 'All product fields are required.' });
  }

  const product = await Product.create({
    name,
    category,
    description,
    price: Number(price),
    stock: Number(stock),
    imageUrl: imageUrl || ''
  });

  return res.status(201).json(product);
}

async function updateProduct(req, res) {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  const { name, category, description, price, stock, imageUrl } = req.body;
  product.name = name ?? product.name;
  product.category = category ?? product.category;
  product.description = description ?? product.description;
  product.price = price !== undefined ? Number(price) : product.price;
  product.stock = stock !== undefined ? Number(stock) : product.stock;
  product.imageUrl = imageUrl ?? product.imageUrl;

  await product.save();
  return res.json(product);
}

async function deleteProduct(req, res) {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: 'Product not found.' });
  }

  await product.deleteOne();
  return res.json({ message: 'Product deleted successfully.' });
}

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct };
