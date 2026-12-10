require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../src/models/Product');

const products = [
  { productId: 1, name: 'Oversized Drip Tee', category: 'men', brand: 'Drip District', price: 130500, color: 'black', sizes: ['S','M','L','XL'], date: '2026-12-01', popularity: 80, badge: 'new', description: 'A relaxed oversized tee made for everyday streetwear.', image: 'assets/images/products/p01-1.jpg', image2: 'assets/images/products/p01-2.jpg', type: 't-shirts' },
  { productId: 2, name: 'Street Cargo Joggers', category: 'men', brand: 'Street Core', price: 243000, oldPrice: 310500, color: 'grey', sizes: ['S','M','L','XL'], date: '2026-10-12', popularity: 95, badge: 'sale', description: 'Utility-inspired cargo joggers with a comfortable everyday fit.', image: 'assets/images/products/p02-1.jpg', image2: 'assets/images/products/p02-2.jpg', type: 'joggers' },
  { productId: 3, name: 'Orange Panel Hoodie', category: 'men', brand: 'Drip District', price: 279000, color: 'orange', sizes: ['M','L','XL','XXL'], date: '2026-11-20', popularity: 150, badge: 'best', description: 'A bold hoodie with a statement orange panel and soft fleece feel.', image: 'assets/images/products/p03-1.jpg', image2: 'assets/images/products/p03-2.jpg', type: 'hoodies' },
  { productId: 4, name: 'Washed Denim Jacket', category: 'men', brand: 'Street Core', price: 400500, color: 'navy', sizes: ['S','M','L','XL'], date: '2026-09-02', popularity: 60, badge: '', description: 'A versatile denim layer for a clean streetwear look.', image: 'assets/images/products/p04-1.jpg', image2: 'assets/images/products/p04-2.jpg', type: 'jackets' },
  { productId: 5, name: 'Boys Graphic Tee', category: 'boys', brand: 'Mini Fits', price: 99000, color: 'cream', sizes: ['8','10','12','14'], date: '2026-10-30', popularity: 70, badge: '', description: 'A comfortable graphic tee for everyday adventures.', image: 'assets/images/products/p05-1.jpg', image2: 'assets/images/products/p05-2.jpg', type: 't-shirts' },
  { productId: 6, name: 'Boys Fleece Hoodie', category: 'boys', brand: 'Mini Fits', price: 171000, oldPrice: 216000, color: 'black', sizes: ['8','10','12','14'], date: '2026-10-05', popularity: 110, badge: 'sale', description: 'A warm fleece hoodie built for comfort and play.', image: 'assets/images/products/p06-1.jpg', image2: 'assets/images/products/p06-2.jpg', type: 'hoodies' },
  { productId: 7, name: 'Boys Track Pants', category: 'boys', brand: 'Street Core', price: 135000, color: 'navy', sizes: ['8','10','12','14'], date: '2026-08-18', popularity: 45, badge: '', description: 'Easy-fit track pants for school, sport and weekends.', image: 'assets/images/products/p07-1.jpg', image2: 'assets/images/products/p07-2.jpg', type: 'joggers' },
  { productId: 8, name: 'Boys Bomber Jacket', category: 'boys', brand: 'Drip District', price: 252000, color: 'black', sizes: ['10','12','14'], date: '2026-12-03', popularity: 55, badge: 'new', description: 'A lightweight bomber jacket with a classic streetwear shape.', image: 'assets/images/products/p08-1.jpg', image2: 'assets/images/products/p08-2.jpg', type: 'jackets' },
  { productId: 9, name: 'Kids Dino Tee', category: 'kids', brand: 'Mini Fits', price: 81000, color: 'orange', sizes: ['2','3','4','5','6'], date: '2026-11-02', popularity: 65, badge: '', description: 'A playful everyday tee made for little explorers.', image: 'assets/images/products/p09-1.jpg', image2: 'assets/images/products/p09-2.jpg', type: 't-shirts' },
  { productId: 10, name: 'Kids Zip Hoodie', category: 'kids', brand: 'Mini Fits', price: 153000, color: 'grey', sizes: ['3','4','5','6'], date: '2026-10-22', popularity: 120, badge: 'best', description: 'A soft zip hoodie that is easy to layer.', image: 'assets/images/products/p10-1.jpg', image2: 'assets/images/products/p10-2.jpg', type: 'hoodies' },
  { productId: 11, name: 'Kids Jogger Set', category: 'kids', brand: 'Mini Fits', price: 180000, oldPrice: 225000, color: 'cream', sizes: ['2','3','4','5','6'], date: '2026-09-15', popularity: 90, badge: 'sale', description: 'A matching jogger set for comfortable all-day movement.', image: 'assets/images/products/p11-1.jpg', image2: 'assets/images/products/p11-2.jpg', type: 'sets' },
  { productId: 12, name: 'Kids Rain Jacket', category: 'kids', brand: 'Drip District', price: 162000, color: 'orange', sizes: ['3','4','5','6'], date: '2026-12-05', popularity: 40, badge: 'new', description: 'A bright lightweight layer for rainy-day adventures.', image: 'assets/images/products/p12-1.jpg', image2: 'assets/images/products/p12-2.jpg', type: 'jackets' }
];

(async () => {
  try {
    if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in .env first.');
    await mongoose.connect(process.env.MONGODB_URI);
    for (const product of products) await Product.findOneAndUpdate({ productId: product.productId }, product, { upsert: true, new: true, setDefaultsOnInsert: true });
    console.log(`Seeded/updated ${products.length} Drip District products.`);
    await mongoose.disconnect();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
})();
