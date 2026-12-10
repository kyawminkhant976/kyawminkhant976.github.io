const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  customer: {
    firstName: { type: String, required: true }, lastName: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true }, phone: { type: String, default: '' },
    address: { type: String, required: true }, city: { type: String, required: true },
    state: { type: String, required: true }, zip: { type: String, required: true }
  },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, productId: Number,
    name: String, image: String, size: String, quantity: { type: Number, min: 1 }, unitPrice: { type: Number, min: 0 } }],
  subtotal: { type: Number, required: true, min: 0 }, shipping: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0 }, total: { type: Number, required: true, min: 0 },
  couponCode: { type: String, default: '' },
  status: { type: String, enum: ['pending_payment', 'processing', 'shipped', 'delivered', 'received', 'cancelled'], default: 'pending_payment' },
  paymentStatus: { type: String, enum: ['unpaid', 'submitted', 'paid', 'rejected', 'refunded'], default: 'unpaid' },
  currency: { type: String, enum: ['MMK'], default: 'MMK' },
  paymentMethod: { type: String, enum: ['kbzpay'], default: 'kbzpay' },
  paymentProof: {
    fileName: { type: String, default: '' },
    storageName: { type: String, default: '' },
    mimeType: { type: String, default: '' },
    uploadedAt: { type: Date, default: null },
    adminNote: { type: String, default: '' }
  },
  verifiedAt: { type: Date, default: null },
  receivedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
