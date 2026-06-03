require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// ─── Swagger Config ─────────────────────────────────────────────────────────
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Restaurant Service API',
      version: '1.0.0',
      description: 'API untuk mengelola data restoran dan menu makanan',
    },
    servers: [{ url: 'http://localhost:3001', description: 'Restaurant Service' }],
  },
  apis: ['./routes/*.js'],
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

// ─── Routes ──────────────────────────────────────────────────────────────────
const restaurantRoutes = require('./routes/restaurants');
const menuRoutes = require('./routes/menus');

app.use('/restaurants', restaurantRoutes);
app.use('/menus', menuRoutes);

app.get('/', (req, res) => {
  res.json({ service: 'Restaurant Service', status: 'running', port: 3001 });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Restaurant Service running on port ${PORT}`);
  console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
});
