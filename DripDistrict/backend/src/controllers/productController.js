const Product = require('../models/Product');

async function listProducts(req, res, next) {
  try {
    const filter = { active: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
    const products = await Product.find(filter).sort({ popularity: -1 }).lean();
    res.json({ count: products.length, products: products.map(({ _id, productId, ...p }) => ({ id: productId, ...p })) });
  } catch (error) { next(error); }
}

async function getProduct(req, res, next) {
  try {
    const product = await Product.findOne({ productId: Number(req.params.id), active: true }).lean();
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    const { _id, productId, ...data } = product;
    res.json({ product: { id: productId, ...data } });
  } catch (error) { next(error); }
}

module.exports = { listProducts, getProduct };
