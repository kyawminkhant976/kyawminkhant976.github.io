# Drip District — Frontend/API connection

The frontend now requests the product catalogue from the Express API at `http://localhost:5001/api/products`.

## Run locally

1. Keep the backend running in one terminal:
   ```bash
   cd backend
   npm run dev
   ```
2. In VS Code, open the project root (`DripDistrict`) and start the homepage with the Live Server extension.
3. Use the exact frontend address `http://127.0.0.1:5500` (recommended). The backend `.env` should contain:
   ```env
   CLIENT_ORIGIN=http://127.0.0.1:5500,http://localhost:5500
   ```
   If you change the `.env`, stop and restart the backend with Control+C, then `npm run dev`.
4. Open `shop.html`. The products should load from MongoDB through the API. The browser Network tab should show a successful `GET http://localhost:5001/api/products` request.

## Notes

- The existing HTML layout, CSS, images, product cards, and local cart/wishlist behavior are retained.
- If the API is unavailable, the frontend falls back to its existing local sample product catalogue so the pages remain usable.
- Signup, login, and account profile requests already use the API. Checkout/order persistence, contact message persistence, password-reset email, and real payment processing are not included in this frontend-products connection step.
- Never put the real backend `.env` file or database credentials into a public ZIP or Git repository.
