require('dotenv').config();
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const RESTAURANT_SERVICE = process.env.RESTAURANT_SERVICE_URL || 'http://localhost:3001';
const ORDER_SERVICE      = process.env.ORDER_SERVICE_URL      || 'http://localhost:3002';

// ── Request logger ───────────────────────────────────────────────────────────
app.use((req, res, next) => {
  console.log(`[GATEWAY] ${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// ── Info endpoint ────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    service: 'API Gateway - Food Delivery System',
    status: 'running',
    port: process.env.PORT || 3000,
    routes: {
      '/api/restaurants/**': `proxied to ${RESTAURANT_SERVICE}`,
      '/api/menus/**':       `proxied to ${RESTAURANT_SERVICE}`,
      '/api/orders/**':      `proxied to ${ORDER_SERVICE}`,
    },
    swagger_docs: {
      restaurant_service: `${RESTAURANT_SERVICE}/api-docs`,
      order_service:      `${ORDER_SERVICE}/api-docs`,
    }
  });
});

// ── Proxy routes ─────────────────────────────────────────────────────────────
app.use('/api/restaurants', createProxyMiddleware({
  target: RESTAURANT_SERVICE,
  changeOrigin: true,
  pathRewrite: { '^/api/restaurants': '/restaurants' },
  on: { error: (err, req, res) => res.status(503).json({ error: 'Restaurant Service tidak tersedia' }) }
}));

app.use('/api/menus', createProxyMiddleware({
  target: RESTAURANT_SERVICE,
  changeOrigin: true,
  pathRewrite: { '^/api/menus': '/menus' },
  on: { error: (err, req, res) => res.status(503).json({ error: 'Restaurant Service tidak tersedia' }) }
}));

app.use('/api/orders', createProxyMiddleware({
  target: ORDER_SERVICE,
  changeOrigin: true,
  pathRewrite: { '^/api/orders': '/orders' },
  on: { error: (err, req, res) => res.status(503).json({ error: 'Order Service tidak tersedia' }) }
}));

// ── 404 handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route tidak ditemukan', available_routes: ['/api/restaurants', '/api/menus', '/api/orders'] });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
  console.log(`Routing: /api/restaurants → ${RESTAURANT_SERVICE}`);
  console.log(`Routing: /api/menus       → ${RESTAURANT_SERVICE}`);
  console.log(`Routing: /api/orders      → ${ORDER_SERVICE}`);
});
