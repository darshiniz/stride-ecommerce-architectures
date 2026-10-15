import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
const port = Number(process.env.PORT || 5000);
const frontendOrigin =
  process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: frontendOrigin }));
app.use(express.json({ limit: '32kb' }));

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'stride_user',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'stride_store',
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true,
});

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Health check database error:', error.message);
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.get('/api/products', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, category, price, old_price AS oldPrice, tag, color, image, bg, stock
       FROM products WHERE active = TRUE ORDER BY id`
    );
    res.json(rows.map(row => ({ ...row, tag: row.tag || '', oldPrice: row.oldPrice ?? null })));
  } catch (error) {
    console.error('Products query failed:', error.message);
    res.status(500).json({ error: 'Could not load products from the database.' });
  }
});

const requiredText = (value, max = 255) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;

app.post('/api/orders', async (req, res) => {
  const { customer, items, paymentMethod } = req.body || {};
  if (!customer || !Array.isArray(items) || items.length === 0 || items.length > 30) {
    return res.status(400).json({ error: 'Add at least one product before placing your order.' });
  }
  const fields = ['email','phone','firstName','lastName','address','city','state','pin','country'];
  if (!fields.every(field => requiredText(customer[field], field === 'address' ? 255 : 254))) {
    return res.status(400).json({ error: 'Please complete all delivery and contact details.' });
  }
  if (
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) ||
  !/^\d{10}$/.test(customer.phone) ||
  !/^\d{6}$/.test(customer.pin)
) {
    return res.status(400).json({ error: 'Enter a valid email, 10-digit phone number, and 6-digit PIN code.' });
  }
  if (paymentMethod !== 'cod') {
    return res.status(400).json({ error: 'Online payment is not available yet. Please choose Cash on Delivery.' });
  }
  const quantities = new Map();
  for (const item of items) {
    const id = Number(item?.productId);
    const quantity = Number(item?.quantity);
    if (!Number.isInteger(id) || id < 1 || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return res.status(400).json({ error: 'One of the product quantities is invalid. Each item limit is 10.' });
    }
    quantities.set(id, (quantities.get(id) || 0) + quantity);
  }
  if ([...quantities.values()].some(qty => qty > 10)) {
    return res.status(400).json({ error: 'The maximum quantity per product is 10.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const orderProducts = [];
    let subtotal = 0;
    for (const [productId, quantity] of quantities.entries()) {
      const [rows] = await connection.query(
        'SELECT id, name, price, stock FROM products WHERE id = ? AND active = TRUE FOR UPDATE',
        [productId]
      );
      if (!rows.length) throw Object.assign(new Error(`Product ${productId} is no longer available.`), { status: 400 });
      const product = rows[0];
      if (product.stock < quantity) throw Object.assign(new Error(`${product.name} has only ${product.stock} left in stock.`), { status: 409 });
      const lineTotal = Number((product.price * quantity).toFixed(2));
      subtotal = Number((subtotal + lineTotal).toFixed(2));
      orderProducts.push({ ...product, quantity, lineTotal });
    }
    const shipping = subtotal >= 2999 ? 0 : 99;
    const total = Number((subtotal + shipping).toFixed(2));
    const [insert] = await connection.query(
      `INSERT INTO orders (email, phone, first_name, last_name, address, city, state, pin, country, payment_method, subtotal, shipping, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'cod', ?, ?, ?)`,
      [customer.email.trim(), customer.phone.trim(), customer.firstName.trim(), customer.lastName.trim(), customer.address.trim(), customer.city.trim(), customer.state.trim(), customer.pin.trim(), customer.country.trim(), subtotal, shipping, total]
    );
    const orderNumber = `ST-${String(insert.insertId).padStart(6, '0')}`;
    await connection.query('UPDATE orders SET order_number = ? WHERE id = ?', [orderNumber, insert.insertId]);
    for (const product of orderProducts) {
      await connection.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [insert.insertId, product.id, product.name, product.price, product.quantity, product.lineTotal]
      );
      await connection.query('UPDATE products SET stock = stock - ? WHERE id = ?', [product.quantity, product.id]);
    }
    await connection.commit();
    res.status(201).json({ orderNumber, subtotal, shipping, total, status: 'placed' });
  } catch (error) {
    await connection.rollback();
    if (error.status) return res.status(error.status).json({ error: error.message });
    console.error('Order creation failed:', error.message);
    return res.status(500).json({ error: 'Could not save your order. Please try again.' });
  } finally {
    connection.release();
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) return res.status(400).json({ error: 'Request body must be valid JSON.' });
  console.error(error);
  return res.status(500).json({ error: 'Unexpected server error.' });
});

app.listen(port, () => console.log(`Stride API running at http://localhost:${port}`));
