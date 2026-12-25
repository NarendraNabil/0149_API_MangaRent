const express = require('express');
const { db } = require('../config/db');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/volumes?manga_id=...&q=... (Read & Search)
router.get('/', verifyToken, async (req, res) => {
  try {
    const mangaId = req.query.manga_id;
    const q = (req.query.q || '').trim();

    let sql = `
      SELECT v.*, m.judul AS judul_manga, m.harga_sewa
      FROM volumes v
      JOIN mangas m ON v.manga_id = m.id
      WHERE 1=1
    `;
    const params = [];

    if (mangaId) {
      sql += ' AND v.manga_id = ?';
      params.push(Number(mangaId));
    }

    if (q) {
      sql += ' AND (m.judul LIKE ? OR CAST(v.nomor_volume AS CHAR) LIKE ?)';
      params.push(`%${q}%`, `%${q}%`);
    }

    sql += ' ORDER BY m.judul ASC, v.nomor_volume ASC';
    const [rows] = await db.query(sql, params);

    return res.json({
      success: true,
      message: 'Data volume berhasil diambil.',
      data: rows,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data volume.',
      error: err.message,
    });
  }
});

// POST /api/volumes (Create - khusus Admin)
router.post('/', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { manga_id, nomor_volume, stok } = req.body;
    const mId = Number(manga_id);
    const noVol = Number(nomor_volume);
    const qty = Number(stok);

    if (!mId || Number.isNaN(noVol) || noVol < 1 || Number.isNaN(qty) || qty < 0) {
      return res.status(400).json({
        success: false,
        message: 'manga_id wajib diisi, nomor_volume >= 1, dan stok >= 0.',
      });
    }

    const [dup] = await db.query(
      'SELECT id FROM volumes WHERE manga_id = ? AND nomor_volume = ?',
      [mId, noVol]
    );
    if (dup.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Volume ${noVol} untuk manga ini sudah ada.`,
      });
    }

    const [result] = await db.query(
      'INSERT INTO volumes (manga_id, nomor_volume, stok) VALUES (?, ?, ?)',
      [mId, noVol, qty]
    );

    const [rows] = await db.query(
      'SELECT v.*, m.judul AS judul_manga, m.harga_sewa FROM volumes v JOIN mangas m ON v.manga_id = m.id WHERE v.id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Volume berhasil ditambahkan.',
      data: rows[0],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan volume.',
      error: err.message,
    });
  }
});

// PUT /api/volumes/:id (Update - khusus Admin)
router.put('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { manga_id, nomor_volume, stok } = req.body;
    const mId = Number(manga_id);
    const noVol = Number(nomor_volume);
    const qty = Number(stok);

    if (!mId || Number.isNaN(noVol) || noVol < 1 || Number.isNaN(qty) || qty < 0) {
      return res.status(400).json({
        success: false,
        message: 'manga_id wajib diisi, nomor_volume >= 1, dan stok >= 0.',
      });
    }

    const [dup] = await db.query(
      'SELECT id FROM volumes WHERE manga_id = ? AND nomor_volume = ? AND id != ?',
      [mId, noVol, id]
    );
    if (dup.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Volume ${noVol} untuk manga ini sudah ada.`,
      });
    }

    const [result] = await db.query(
      'UPDATE volumes SET manga_id = ?, nomor_volume = ?, stok = ? WHERE id = ?',
      [mId, noVol, qty, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Volume tidak ditemukan.',
      });
    }

    const [rows] = await db.query(
      'SELECT v.*, m.judul AS judul_manga, m.harga_sewa FROM volumes v JOIN mangas m ON v.manga_id = m.id WHERE v.id = ?',
      [id]
    );

    return res.json({
      success: true,
      message: 'Volume berhasil diperbarui.',
      data: rows[0],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui volume.',
      error: err.message,
    });
  }
});

// DELETE /api/volumes/:id (Delete - khusus Admin)
router.delete('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM volumes WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Volume tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: 'Volume berhasil dihapus.',
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus volume.',
      error: err.message,
    });
  }
});

module.exports = router;
