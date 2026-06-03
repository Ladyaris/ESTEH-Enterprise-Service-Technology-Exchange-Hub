const express = require('express');
const router = express.Router();
const db = require('../db');

/**
 * @swagger
 * tags:
 *   name: Restaurants
 *   description: API untuk manajemen restoran
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Restaurant:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         name:
 *           type: string
 *           example: Warung Pak Budi
 *         address:
 *           type: string
 *           example: Jl. Sudirman No. 10, Jakarta
 *         phone:
 *           type: string
 *           example: "08111111111"
 *         category:
 *           type: string
 *           example: Indonesian
 *         is_open:
 *           type: boolean
 *           example: true
 */

/**
 * @swagger
 * /restaurants:
 *   get:
 *     summary: Ambil semua data restoran
 *     tags: [Restaurants]
 *     responses:
 *       200:
 *         description: Berhasil mengambil data restoran
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Restaurant'
 */
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM restaurants ORDER BY id');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /restaurants/{id}:
 *   get:
 *     summary: Ambil restoran berdasarkan ID
 *     tags: [Restaurants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID restoran
 *     responses:
 *       200:
 *         description: Data restoran ditemukan
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Restaurant'
 *       404:
 *         description: Restoran tidak ditemukan
 */
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM restaurants WHERE id = ?', [req.params.id]);
    if (rows.length === 0)
      return res.status(404).json({ success: false, message: 'Restoran tidak ditemukan' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /restaurants:
 *   post:
 *     summary: Tambah restoran baru
 *     tags: [Restaurants]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, address]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ayam Geprek Juara
 *               address:
 *                 type: string
 *                 example: Jl. Merdeka No. 1
 *               phone:
 *                 type: string
 *                 example: "08512345678"
 *               category:
 *                 type: string
 *                 example: Indonesian
 *     responses:
 *       201:
 *         description: Restoran berhasil ditambahkan
 *       400:
 *         description: Data tidak lengkap
 */
router.post('/', async (req, res) => {
  const { name, address, phone, category } = req.body;
  if (!name || !address)
    return res.status(400).json({ success: false, message: 'Name dan address wajib diisi' });
  try {
    const [result] = await db.query(
      'INSERT INTO restaurants (name, address, phone, category) VALUES (?, ?, ?, ?)',
      [name, address, phone, category]
    );
    res.status(201).json({ success: true, message: 'Restoran berhasil ditambahkan', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /restaurants/{id}:
 *   put:
 *     summary: Update data restoran
 *     tags: [Restaurants]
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
 *               address:
 *                 type: string
 *               phone:
 *                 type: string
 *               category:
 *                 type: string
 *               is_open:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Restoran berhasil diupdate
 *       404:
 *         description: Restoran tidak ditemukan
 */
router.put('/:id', async (req, res) => {
  const { name, address, phone, category, is_open } = req.body;
  try {
    const [check] = await db.query('SELECT id FROM restaurants WHERE id = ?', [req.params.id]);
    if (check.length === 0)
      return res.status(404).json({ success: false, message: 'Restoran tidak ditemukan' });

    await db.query(
      'UPDATE restaurants SET name=?, address=?, phone=?, category=?, is_open=? WHERE id=?',
      [name, address, phone, category, is_open, req.params.id]
    );
    res.json({ success: true, message: 'Restoran berhasil diupdate' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @swagger
 * /restaurants/{id}:
 *   delete:
 *     summary: Hapus restoran
 *     tags: [Restaurants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Restoran berhasil dihapus
 *       404:
 *         description: Restoran tidak ditemukan
 */
router.delete('/:id', async (req, res) => {
  try {
    const [check] = await db.query('SELECT id FROM restaurants WHERE id = ?', [req.params.id]);
    if (check.length === 0)
      return res.status(404).json({ success: false, message: 'Restoran tidak ditemukan' });

    await db.query('DELETE FROM restaurants WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Restoran berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
