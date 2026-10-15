
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
const port = Number(process.env.PORT || 5001);

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
}));
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'stride_user',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'stride_store',
  waitForConnections: true,
  connectionLimit: 5,
  decimalNumbers: true,
});

// Check service and database connectivity
app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      service: 'product-service',
      status: 'ok',
      database: 'connected',
    });
  } catch (error) {
    console.error('Product service health check failed:', error.message);
    res.status(503).json({
      service: 'product-service',
      status: 'error',
      database: 'disconnected',
    });
  }
});

// Return active products from MySQL
app.get('/products', async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        id,
        name,
        category,
        price,
        old_price AS oldPrice,
        tag,
        color,
        image,
        bg,
        stock
      FROM products
      WHERE active = TRUE
      ORDER BY id
    `);

    res.json(
      rows.map((row) => ({
        ...row,
        tag: row.tag || '',
        oldPrice: row.oldPrice ?? null,
      }))
    );
  } catch (error) {
    console.error('Failed to load products:', error.message);
    res.status(500).json({
      error: 'Could not load products from the database.',
    });
  }
});

app.listen(port, () => {
  console.log(`Product Service running at http://localhost:${port}`);
});
