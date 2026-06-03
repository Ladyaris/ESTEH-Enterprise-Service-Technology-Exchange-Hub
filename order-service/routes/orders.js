const express = require('express');
const router = express.Router();
const axios = require('axios');
const db = require('../db');

const RESTAURANT_SERVICE_URL = process.env.RESTAURANT_SERVICE_URL || 'http://localhost:3001';

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: API manajemen pesanan (memanggil Restaurant Service untuk validasi)
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     OrderItem:
 *       type: object
 *       properties:
 *         menu_id:
 *           type: integer
 *           example: 1
 *         quantity:
 *           type: integer
 *           example: 2
 *     CreateOrder:
 *       type: object
 *       required: [customer_name, customer_phone, customer_address, restaurant_id, items]
 *       properties:
 *         customer_name:
 *           type: string
 *           example: Budi Santoso
 *         customer_phone:
 *           type: string
 *           example: "08123456789"
 *         customer_address:
 *           type: string
 *           example: Jl. Kebon Jeruk No. 5, Jakarta
 *         restaurant_id:
 *           type: integer
 *           example: 1
 *         items:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/OrderItem'
 */

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Ambil semua pesanan
 *     tags: [Orders]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, preparing, delivered, cancelled]
 *         description: Filter berdasarkan status
 *     responses:
 *       200:
 *         description: Berhasil mengambil data pesanan
 */
router.get('/', async (req, res) => {
  try {
    let query = 'SELECT o.*, GROUP_CONCAT(CONCAT(oi.menu_name, " x", oi.quantity) SEPARATOR ", ") as items_summary FROM orders o LEFT JOIN order_items oi ON o.id = oi.order_id';
    const params = [];
    if (req.query.status) {
      query += ' WHERE o.status = ?';
      params.push(req.query.status);
    }
    query += ' GROUP BY o.id ORDER BY o.created_at DESC';
    const [rows] = await db.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: Ambil pesanan berdasarkan ID (beserta detail item)
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Data pesanan ditemukan
 *       404:
 *         description: Pesanan tidak ditemukan
 */
router.get('/:id', async (req, res) => {
  try {
    const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (orders.length === 0)
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    const [items] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [req.params.id]);
    res.json({ success: true, data: { ...orders[0], items } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Buat pesanan baru (validasi menu & restoran ke Restaurant Service)
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrder'
 *     responses:
 *       201:
 *         description: Pesanan berhasil dibuat
 *       400:
 *         description: Data tidak valid
 *       503:
 *         description: Restaurant Service tidak tersedia
 */
router.post('/', async (req, res) => {
  const { customer_name, customer_phone, customer_address, restaurant_id, items } = req.body;

  if (!customer_name || !customer_phone || !customer_address || !restaurant_id || !items?.length)
    return res.status(400).json({ success: false, message: 'Semua field wajib diisi dan items tidak boleh kosong' });

  try {
    // ── Validasi restoran ke Restaurant Service ───────────────────────────
    let restaurantData;
    try {
      const restaurantRes = await axios.get(`${RESTAURANT_SERVICE_URL}/restaurants/${restaurant_id}`);
      restaurantData = restaurantRes.data.data;
      if (!restaurantData.is_open)
        return res.status(400).json({ success: false, message: 'Restoran sedang tutup' });
    } catch (axiosErr) {
      if (axiosErr.response?.status === 404)
        return res.status(404).json({ success: false, message: 'Restoran tidak ditemukan' });
      return res.status(503).json({ success: false, message: 'Restaurant Service tidak tersedia' });
    }

    // ── Validasi & hitung harga setiap menu ──────────────────────────────
    let totalPrice = 0;
    const validatedItems = [];

    for (const item of items) {
      try {
        const menuRes = await axios.get(`${RESTAURANT_SERVICE_URL}/menus/${item.menu_id}`);
        const menu = menuRes.data.data;

        if (menu.restaurant_id !== restaurant_id)
          return res.status(400).json({ success: false, message: `Menu "${menu.name}" bukan dari restoran ini` });
        if (!menu.is_available)
          return res.status(400).json({ success: false, message: `Menu "${menu.name}" tidak tersedia` });

        const subtotal = menu.price * item.quantity;
        totalPrice += subtotal;
        validatedItems.push({ menu_id: item.menu_id, menu_name: menu.name, price: menu.price, quantity: item.quantity, subtotal });
      } catch (axiosErr) {
        if (axiosErr.response?.status === 404)
          return res.status(404).json({ success: false, message: `Menu ID ${item.menu_id} tidak ditemukan` });
        return res.status(503).json({ success: false, message: 'Restaurant Service tidak tersedia' });
      }
    }

    // ── Simpan order ke database ──────────────────────────────────────────
    const [orderResult] = await db.query(
      'INSERT INTO orders (customer_name, customer_phone, customer_address, restaurant_id, restaurant_name, total_price) VALUES (?, ?, ?, ?, ?, ?)',
      [customer_name, customer_phone, customer_address, restaurant_id, restaurantData.name, totalPrice]
    );
    const orderId = orderResult.insertId;

    for (const item of validatedItems) {
      await db.query(
        'INSERT INTO order_items (order_id, menu_id, menu_name, price, quantity, subtotal) VALUES (?, ?, ?, ?, ?, ?)',
        [orderId, item.menu_id, item.menu_name, item.price, item.quantity, item.subtotal]
      );
    }

    res.status(201).json({
      success: true,
      message: 'Pesanan berhasil dibuat',
      data: { order_id: orderId, restaurant: restaurantData.name, total_price: totalPrice, items: validatedItems }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /orders/{id}/status:
 *   patch:
 *     summary: Update status pesanan
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, preparing, delivered, cancelled]
 *                 example: confirmed
 *     responses:
 *       200:
 *         description: Status pesanan berhasil diupdate
 */
router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'preparing', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status))
    return res.status(400).json({ success: false, message: 'Status tidak valid' });

  try {
    const [check] = await db.query('SELECT id FROM orders WHERE id = ?', [req.params.id]);
    if (check.length === 0)
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: `Status pesanan diupdate menjadi "${status}"` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /orders/{id}:
 *   delete:
 *     summary: Batalkan / hapus pesanan
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Pesanan berhasil dihapus
 */
router.delete('/:id', async (req, res) => {
  try {
    const [check] = await db.query('SELECT id FROM orders WHERE id = ?', [req.params.id]);
    if (check.length === 0)
      return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    await db.query('DELETE FROM orders WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Pesanan berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
