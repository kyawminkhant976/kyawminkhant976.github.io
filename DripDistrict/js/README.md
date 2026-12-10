# Drip District JavaScript

Place all five JavaScript files in the project's `js/` directory.

## Script order

Every HTML page should load these files in this order, after jQuery and Bootstrap's bundle:

1. `products.js`
2. `cart.js`
3. `main.js`
4. `navbar.js`
5. `animations.js`

The HTML files in this project already reference that order.

## Demo behavior

- Cart, wishlist, demo profile, coupon and newsletter signups are stored in browser `localStorage`.
- Coupon code: `DRIP10` (10% off).
- Currency conversion uses sample fixed rates and is not a live exchange-rate service.
- Checkout is a front-end demonstration only. It does not process payments or create a real order with a store server. Never enter real payment card details.
- Demo order tracking works in the same browser where the demo order was placed.

## Product images

The catalogue expects `assets/images/products/p01-1.jpg` through `p12-1.jpg`, plus the corresponding `-2.jpg` alternate images. Add your own licensed product photos using those filenames or update the paths in `products.js`.
