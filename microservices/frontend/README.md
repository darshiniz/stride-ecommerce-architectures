# Stride — Full-stack React + Express + MySQL shoe store

A responsive mini e-commerce app. React/Vite loads products from an Express API backed by MySQL. Checkout creates database order and order-item rows, validates stock and server-side prices, and updates inventory in a transaction.

## Requirements
- Node.js (LTS recommended)
- MySQL Server and MySQL Workbench
- VS Code

## 1. Create the database
1. Start MySQL Server and open MySQL Workbench.
2. Open `backend/schema.sql` and execute the whole script. It creates the `stride_store` database, tables, and six sample products.
3. Create a dedicated database user (choose your own password):

```sql
CREATE USER 'stride_user'@'localhost' IDENTIFIED BY 'choose_a_strong_password';
GRANT SELECT, INSERT, UPDATE ON stride_store.* TO 'stride_user'@'localhost';
FLUSH PRIVILEGES;
```

If the user already exists, use `ALTER USER` instead of `CREATE USER`.

## 2. Configure and run the backend
In a VS Code terminal:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and set `DB_PASSWORD` to the password you chose. Then run:

```powershell
npm run dev
```

Expected message: `Stride API running at http://localhost:5000`.
Open `http://localhost:5000/api/health`; expect `status: "ok"` and `database: "connected"`.

## 3. Run the React frontend
Open a **second terminal** in the project root (the folder containing the main `package.json`):

```powershell
npm install
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`. Product data is now loaded from MySQL through the API. The cart remains in browser localStorage.

If Vite uses another port, update `FRONTEND_ORIGIN` in `backend/.env` to the exact origin and restart the backend.

## API endpoints
- `GET /api/health` — API/database connectivity check
- `GET /api/products` — active products from MySQL
- `POST /api/orders` — validates customer details and quantities, reads authoritative prices, checks stock, inserts an order and its items, decrements stock, and commits the transaction

## Test an order
1. Add products to the cart and proceed to checkout.
2. Fill in contact and delivery details; choose Cash on Delivery.
3. Place the order and note the confirmation number.
4. Check saved data in MySQL Workbench:

```sql
USE stride_store;
SELECT * FROM orders ORDER BY id DESC;
SELECT * FROM order_items ORDER BY id DESC;
SELECT id, name, stock FROM products ORDER BY id;
```

## Limitations
- Cash on Delivery only. Online payment is disabled; no card data is collected.
- No login, admin dashboard, cancellation/refund flow, email, tax calculation, or shipping integration yet.
- Before production, add authentication/authorization, rate limiting, stronger validation, secure deployment, privacy disclosures, monitoring, and a real payment provider with server-side verification.
- Never commit `backend/.env` or share its database password.
