
# MMK pricing, KBZPay and Admin Dashboard

This version uses Myanmar Kyat throughout. Existing USD catalogue prices were multiplied by 4,500. The original price points were retained as MMK sale/list prices. Standard shipping is Ks 26,955, express shipping is Ks 54,000, and free shipping starts at Ks 225,000. The backend recalculates totals from MongoDB product prices; do not rely on browser totals for payment.

## Setup after extracting
1. Keep your own `backend/.env` file private. This ZIP contains only `.env.example`; copy values into your local `.env` and use your own MongoDB URI and a fresh JWT secret.
2. In `backend`, run `npm install` (Multer was added for private payment-proof uploads).
3. Run `npm run seed` to update the 12 MongoDB product prices to MMK. This updates the product records, not old order history.
4. Start the API with `npm run dev`.
5. Start the frontend using Live Server at `http://127.0.0.1:5500`.

## Customer payment flow
Customers must log in, create an order, pay the exact amount shown using the KBZPay QR image, then upload a JPG/PNG/WebP transaction screenshot (maximum 5 MB). The uploaded file is stored in `backend/private-uploads` and is not served publicly. The order remains awaiting review until the store owner verifies the actual payment in KBZPay.

## Enable the store-owner admin account
1. Register a normal customer account on the website and log in once.
2. In the backend terminal, run: `npm run make-admin -- your-login-email@example.com`
3. Log out and log back in so the browser session reflects the admin role.
4. Open `http://127.0.0.1:5500/admin.html`.

Only users with the database role `admin` can access the admin order APIs. Never expose the admin role promotion command or database credentials to customers.

## Important
- A transaction screenshot is not proof that money arrived. Check the payment in your KBZPay merchant/account history before clicking Confirm payment.
- This is manual payment verification, not a KBZPay API integration. No payment is collected automatically.
- Payment screenshots and personal delivery details are sensitive. Restrict access to your server and back up the private uploads directory securely.
- Orders created before the MMK update keep their historical amounts; newly created orders use MMK.
