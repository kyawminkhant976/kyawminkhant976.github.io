# Drip District Backend (Node.js + Express + MongoDB)

This is the REST API starter for the existing Drip District HTML/CSS/JavaScript website. It adds a real database-backed API without replacing the original frontend.

## Included features

- Customer registration and login (bcrypt password hashing + JWT)
- Protected profile read/update endpoints
- Product catalogue, category filter and product detail endpoints
- Order creation with server-side product prices, shipping and DRIP10 coupon calculation
- Logged-in customer order history and public order tracking
- Contact form message storage
- Basic security headers, CORS allow-list, JSON size limit and rate limits

## Requirements

- Node.js 20 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas database

## Setup on macOS / VS Code

1. Open the `DripDistrict` folder in VS Code.
2. Open the terminal and enter:

   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```

3. Open `backend/.env`. Set `MONGODB_URI` to your local MongoDB connection or Atlas connection. Change `JWT_SECRET` to a long random secret. Set `CLIENT_ORIGIN` to the exact Live Server origin shown in your browser (commonly `http://127.0.0.1:5500` or `http://localhost:5500`).
4. Start MongoDB.
5. Import the sample catalogue:

   ```bash
   npm run seed
   ```

6. Start the API:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:5000/api/health`. You should see `{ "status": "ok", "service": "Drip District API" }`.

## API endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API health check |
| POST | `/auth/register` | Public | Create account |
| POST | `/auth/login` | Public | Log in |
| GET | `/auth/me` | Bearer token | Get current account |
| PATCH | `/auth/me` | Bearer token | Update first/last name |
| GET | `/products` | Public | List products; optional `?category=men` or `?search=hoodie` |
| GET | `/products/:id` | Public | Get product by existing numeric ID |
| POST | `/orders` | Public / optional token | Create an unpaid order |
| GET | `/orders/mine` | Bearer token | Current user's orders |
| GET | `/orders/track/:orderNumber` | Public | Track order status |
| POST | `/contact` | Public | Save a contact message |

### Example registration body

```json
{
  "firstName": "Alex",
  "lastName": "Smith",
  "email": "alex@example.com",
  "password": "UseARealPassword123"
}
```

### Example login body

```json
{
  "email": "alex@example.com",
  "password": "UseARealPassword123"
}
```

The response contains a `token` and a public `user` object. Send the token on protected requests:

```http
Authorization: Bearer YOUR_TOKEN
```

### Example order body

```json
{
  "customer": {
    "firstName": "Alex",
    "lastName": "Smith",
    "email": "alex@example.com",
    "phone": "",
    "address": "123 Example Street",
    "city": "San Jose",
    "state": "CA",
    "zip": "95112"
  },
  "items": [
    { "productId": 1, "quantity": 2, "size": "M" }
  ],
  "shippingMethod": "standard",
  "couponCode": "DRIP10"
}
```

## Important: payment and frontend connection

- This API intentionally does **not** collect card numbers or process payments. Orders are saved as `pending_payment` / `unpaid`. A real payment provider (for example Stripe) must be integrated before accepting real payments.
- Do not enter real card details into the current demo checkout form. Do not store card numbers or CVC values in MongoDB.
- The existing frontend still uses its demo browser-storage login/cart flow. This backend is supplied as a separate API layer; the login/signup/checkout pages must be connected to these endpoints in a next integration step. Running the API alone does not automatically switch the website to database accounts.
- The current contact API saves messages in MongoDB; it does not send email notifications.
- Add admin authorization, production HTTPS, stronger validation, email verification, password reset email, payment webhooks, stock reservation and privacy/legal policies before public launch.

## Project structure

```text
backend/
  .env.example
  package.json
  README.md
  scripts/seed-products.js
  src/
    config/db.js
    controllers/
    middleware/
    models/
    routes/
    utils/token.js
    server.js
```
