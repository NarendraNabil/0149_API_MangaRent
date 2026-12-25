const express = require('express');
const { db } = require('../config/db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/wishlists?q=... (Read & Search milik user yang login)
router.get('/', verifyToken, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    let sql = `
      SELECT w.*, m.judul AS judul_manga, m.penulis, m.harga_sewa, m.url_sampul
      FROM wishlists w
      JOIN mangas m ON w.manga_id = m.id
      WHERE w.user_id = ?
    `;
    const params = [req.user.id];

    if (q) {
      sql += ' AND (m.judul LIKE ? OR m.penulis LIKE ? OR w.catatan LIKE ?)';
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    sql += ' ORDER BY w.id DESC';
    const [rows] = await db.query(sql, params);

    return res.json({
      success: true,
      message: 'Data wishlist berhasil diambil.',
      data: rows,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data wishlist.',
      error: err.message,
    });
  }
});

// POST /api/wishlists (Create)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { manga_id, catatan } = req.body;
    const mId = Number(manga_id);

    if (!mId) {
      return res.status(400).json({
        success: false,
        message: 'manga_id wajib diisi.',
      });
    }

    const [existing] = await db.query(
      'SELECT id FROM wishlists WHERE user_id = ? AND manga_id = ?',
      [req.user.id, mId]
    );
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Manga sudah ada di wishlist',
      });
    }

    const [result] = await db.query(
      'INSERT INTO wishlists (user_id, manga_id, catatan) VALUES (?, ?, ?)',
      [req.user.id, mId, catatan ? catatan.trim() : null]
    );

    const [created] = await db.query(
      `SELECT w.*, m.judul AS judul_manga, m.penulis, m.harga_sewa, m.url_sampul
       FROM wishlists w
       JOIN mangas m ON w.manga_id = m.id
       WHERE w.id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Manga berhasil ditambahkan ke wishlist.',
      data: created[0],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan wishlist.',
      error: err.message,
    });
  }
});

// PUT /api/wishlists/:id (Update catatan)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { catatan } = req.body;

    const [result] = await db.query(
      'UPDATE wishlists SET catatan = ? WHERE id = ? AND user_id = ?',
      [catatan ? catatan.trim() : null, id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Item wishlist tidak ditemukan.',
      });
    }

    const [updated] = await db.query(
      `SELECT w.*, m.judul AS judul_manga, m.penulis, m.harga_sewa, m.url_sampul
       FROM wishlists w
       JOIN mangas m ON w.manga_id = m.id
       WHERE w.id = ?`,
      [id]
    );

    return res.json({
      success: true,
      message: 'Catatan wishlist berhasil diperbarui.',
      data: updated[0],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui wishlist.',
      error: err.message,
    });
  }
});

// DELETE /api/wishlists/:id (Delete)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM wishlists WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Item wishlist tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: 'Item berhasil dihapus dari wishlist.',
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus wishlist.',
      error: err.message,
    });
  }
});

module.exports = router;
