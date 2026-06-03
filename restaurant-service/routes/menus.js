const express = require('express');
const router = express.Router();
const db = require('../db');

/**
 * @swagger
 * tags:
 *   name: Menus
 *   description: API untuk manajemen menu makanan
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Menu:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         restaurant_id:
 *           type: integer
 *         name:
 *           type: string
 *           example: Nasi Goreng Spesial
 *         description:
 *           type: string
 *           example: Nasi goreng dengan telur dan ayam
 *         price:
 *           type: number
 *           example: 25000
 *         category:
 *           type: string
 *           example: Main Course
 *         is_available:
 *           type: boolean
 */

/**
 * @swagger
 * /menus:
 *   get:
 *     summary: Ambil semua menu
 *     tags: [Menus]
 *     parameters:
 *       - in: query
 *         name: restaurant_id
 *         schema:
 *           type: integer
 *         description: Filter menu berdasarkan ID restoran
 *     responses:
 *       200:
 *         description: Berhasil mengambil data menu
 */
router.get('/', async (req, res) => {
  try {
    let query = 'SELECT m.*, r.name as restaurant_name FROM menus m JOIN restaurants r ON m.restaurant_id = r.id';
    const params = [];
    if (req.query.restaurant_id) {
      query += ' WHERE m.restaurant_id = ?';
      params.push(req.query.restaurant_id);
    }
    query += ' ORDER BY m.id';
    const [rows] = await db.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /menus/{id}:
 *   get:
 *     summary: Ambil menu berdasarkan ID
 *     tags: [Menus]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Data menu ditemukan
 *       404:
 *         description: Menu tidak ditemukan
 */
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT m.*, r.name as restaurant_name FROM menus m JOIN restaurants r ON m.restaurant_id = r.id WHERE m.id = ?',
      [req.params.id]
    );
    if (rows.length === 0)
      return res.status(404).json({ success: false, message: 'Menu tidak ditemukan' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /menus:
 *   post:
 *     summary: Tambah menu baru
 *     tags: [Menus]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [restaurant_id, name, price]
 *             properties:
 *               restaurant_id:
 *                 type: integer
 *                 example: 1
 *               name:
 *                 type: string
 *                 example: Soto Ayam
 *               description:
 *                 type: string
 *                 example: Soto ayam kuah bening
 *               price:
 *                 type: number
 *                 example: 22000
 *               category:
 *                 type: string
 *                 example: Main Course
 *     responses:
 *       201:
 *         description: Menu berhasil ditambahkan
 */
router.post('/', async (req, res) => {
  const { restaurant_id, name, description, price, category } = req.body;
  if (!restaurant_id || !name || !price)
    return res.status(400).json({ success: false, message: 'restaurant_id, name, price wajib diisi' });
  try {
    const [result] = await db.query(
      'INSERT INTO menus (restaurant_id, name, description, price, category) VALUES (?, ?, ?, ?, ?)',
      [restaurant_id, name, description, price, category]
    );
    res.status(201).json({ success: true, message: 'Menu berhasil ditambahkan', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /menus/{id}:
 *   put:
 *     summary: Update data menu
 *     tags: [Menus]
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
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               category:
 *                 type: string
 *               is_available:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Menu berhasil diupdate
 */
router.put('/:id', async (req, res) => {
  const { name, description, price, category, is_available } = req.body;
  try {
    const [check] = await db.query('SELECT id FROM menus WHERE id = ?', [req.params.id]);
    if (check.length === 0)
      return res.status(404).json({ success: false, message: 'Menu tidak ditemukan' });

    await db.query(
      'UPDATE menus SET name=?, description=?, price=?, category=?, is_available=? WHERE id=?',
      [name, description, price, category, is_available, req.params.id]
    );
    res.json({ success: true, message: 'Menu berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /menus/{id}:
 *   delete:
 *     summary: Hapus menu
 *     tags: [Menus]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Menu berhasil dihapus
 */
router.delete('/:id', async (req, res) => {
  try {
    const [check] = await db.query('SELECT id FROM menus WHERE id = ?', [req.params.id]);
    if (check.length === 0)
      return res.status(404).json({ success: false, message: 'Menu tidak ditemukan' });

    await db.query('DELETE FROM menus WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Menu berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
