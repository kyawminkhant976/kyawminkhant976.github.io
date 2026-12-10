const Order = require('../models/Order');
const Product = require('../models/Product');

async function createOrder(req, res, next) {
  try {
    const { customer, items, shippingMethod, couponCode } = req.body;
    const required = ['firstName', 'lastName', 'email', 'address', 'city', 'state', 'zip'];
    if (!customer || required.some(key => !String(customer[key] || '').trim())) return res.status(400).json({ message: 'Please provide complete delivery information.' });
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Your cart is empty.' });

    const ids = [...new Set(items.map(item => Number(item.productId)))];
    const products = await Product.find({ productId: { $in: ids }, active: true });
    const productMap = new Map(products.map(product => [product.productId, product]));
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = productMap.get(Number(item.productId));
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) return res.status(400).json({ message: 'One of your cart items is invalid.' });
      if (product.stock < quantity) return res.status(400).json({ message: `${product.name} does not have enough stock.` });
      if (item.size && product.sizes.length && !product.sizes.includes(item.size)) return res.status(400).json({ message: `Size ${item.size} is not available for ${product.name}.` });
      subtotal += product.price * quantity;
      orderItems.push({ product: product._id, productId: product.productId, name: product.name, image: product.image, size: item.size || '', quantity, unitPrice: product.price });
    }

    const shipping = shippingMethod === 'express' ? 54000 : (subtotal >= 225000 ? 0 : 26955);
    const discount = String(couponCode || '').toUpperCase() === 'DRIP10' ? subtotal * 0.10 : 0;
    const order = await Order.create({
      orderNumber: `DD-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 90 + 10)}`,
      user: req.user ? req.user._id : null, customer, items: orderItems,
      subtotal: Number(subtotal.toFixed(2)), shipping, discount: Number(discount.toFixed(2)),
      total: Number((subtotal + shipping - discount).toFixed(2)), couponCode: couponCode || '',
      status: 'pending_payment', paymentStatus: 'unpaid'
    });
    res.status(201).json({ message: 'Order created. Payment has not been collected.', order: { orderNumber: order.orderNumber, total: order.total, currency: 'MMK', status: order.status, paymentStatus: order.paymentStatus } });
  } catch (error) { next(error); }
}

async function myOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).select('-customer.address');
    res.json({ count: orders.length, orders });
  } catch (error) { next(error); }
}


async function confirmReceived(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (String(order.user || '') !== String(req.user._id)) return res.status(403).json({ message: 'You can only confirm receipt of your own order.' });
    if (order.status !== 'delivered') return res.status(409).json({ message: 'You can confirm receipt after the shop marks the order as delivered.' });
    order.status = 'received';
    order.receivedAt = new Date();
    await order.save();
    res.json({ message: 'Thank you for confirming that you received your order.', order });
  } catch (error) { next(error); }
}

async function trackOrder(req, res, next) {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber }).select('orderNumber status paymentStatus createdAt items total');
    if (!order) return res.status(404).json({ message: 'We could not find that order.' });
    res.json({ order });
  } catch (error) { next(error); }
}


async function uploadPaymentProof(req, res, next) {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber });
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (String(order.user || '') !== String(req.user._id) && order.customer.email !== req.user.email) {
      return res.status(403).json({ message: 'You can only upload proof for your own order.' });
    }
    if (!req.file) return res.status(400).json({ message: 'Please select a payment screenshot.' });
    if (order.paymentStatus === 'paid') return res.status(409).json({ message: 'This order is already marked as paid.' });
    if (order.paymentProof.storageName) {
      const fs = require('fs'); const path = require('path');
      fs.unlink(path.join(__dirname, '../../private-uploads', order.paymentProof.storageName), () => {});
    }
    order.paymentProof = { fileName: req.file.originalname, storageName: req.file.filename, mimeType: req.file.mimetype, uploadedAt: new Date(), adminNote: '' };
    order.paymentStatus = 'submitted';
    order.status = 'pending_payment';
    await order.save();
    res.json({ message: 'Payment proof uploaded. Awaiting store verification.', paymentStatus: order.paymentStatus });
  } catch (error) { next(error); }
}

async function adminOrders(req, res, next) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).select('-paymentProof.storageName');
    res.json({ count: orders.length, orders });
  } catch (error) { next(error); }
}

async function adminPaymentProof(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order || !order.paymentProof.storageName) return res.status(404).json({ message: 'Payment proof not found.' });
    const path = require('path');
    res.type(order.paymentProof.mimeType || 'application/octet-stream');
    res.sendFile(path.resolve(__dirname, '../../private-uploads', order.paymentProof.storageName));
  } catch (error) { next(error); }
}

async function adminUpdateOrder(req, res, next) {
  try {
    const { status, paymentStatus, adminNote } = req.body;
    const allowedStatus = ['pending_payment', 'processing', 'shipped', 'delivered', 'cancelled'];
    const allowedPayment = ['submitted', 'paid', 'rejected', 'refunded'];
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (status && !allowedStatus.includes(status)) return res.status(400).json({ message: 'Invalid order status.' });
    if (paymentStatus && !allowedPayment.includes(paymentStatus)) return res.status(400).json({ message: 'Invalid payment status.' });
    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
      if (paymentStatus === 'paid') { order.verifiedAt = new Date(); order.status = 'processing'; }
      if (paymentStatus === 'rejected') { order.status = 'pending_payment'; }
    }
    if (status && ['processing', 'shipped', 'delivered'].includes(status) && order.paymentStatus !== 'paid' && paymentStatus !== 'paid') {
      return res.status(409).json({ message: 'Verify the KBZPay payment before moving this order to fulfilment.' });
    }
    if (status) order.status = status;
    if (typeof adminNote === 'string') order.paymentProof.adminNote = adminNote.slice(0, 500);
    await order.save();
    res.json({ message: 'Order updated.', order });
  } catch (error) { next(error); }
}

module.exports = { createOrder, myOrders, trackOrder, confirmReceived, uploadPaymentProof, adminOrders, adminPaymentProof, adminUpdateOrder };
