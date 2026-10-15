
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';

const app = express();
const port = Number(process.env.PORT || 5000);

const productService =
  process.env.PRODUCT_SERVICE_URL || 'http://localhost:5001';

const orderService =
  process.env.ORDER_SERVICE_URL || 'http://localhost:5002';

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  })
);

// Gateway health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'api-gateway',
    status: 'ok',
    routes: {
      products: productService,
      orders: orderService,
    },
  });
});

// Forward product requests to Product Service
app.use(
  createProxyMiddleware({
    pathFilter: '/api/products',
    target: productService,
    changeOrigin: true,
    pathRewrite: {
      '^/api': '',
    },
  })
);

// Forward order requests to Order Service
app.use(
  createProxyMiddleware({
    pathFilter: '/api/orders',
    target: orderService,
    changeOrigin: true,
    pathRewrite: {
      '^/api': '',
    },
  })
);

// Handle unknown routes
app.use((_req, res) => {
  res.status(404).json({
    error: 'API route not found.',
  });
});

app.listen(port, () => {
  console.log(`API Gateway running at http://localhost:${port}`);
});
