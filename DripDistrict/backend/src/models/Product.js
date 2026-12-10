const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productId: { type: Number, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ['men', 'boys', 'kids'] },
  brand: { type: String, default: 'Drip District' },
  price: { type: Number, required: true, min: 0 },
  oldPrice: { type: Number, default: null },
  color: { type: String, default: '' },
  sizes: [{ type: String }],
  date: { type: String, default: '' },
  popularity: { type: Number, default: 0 },
  badge: { type: String, default: '' },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  image2: { type: String, default: '' },
  type: { type: String, default: '' },
  active: { type: Boolean, default: true },
  stock: { type: Number, default: 20, min: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
