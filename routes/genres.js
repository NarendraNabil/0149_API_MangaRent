const express = require('express');
const { db } = require('../config/db');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/genres?q=... (Read & Search)
router.get('/', verifyToken, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    let sql = 'SELECT id, nama_genre, deskripsi FROM genres';
    const params = [];

    if (q) {
      sql += ' WHERE nama_genre LIKE ? OR deskripsi LIKE ?';
      params.push(`%${q}%`, `%${q}%`);
    }

    sql += ' ORDER BY nama_genre ASC';
    const [rows] = await db.query(sql, params);

    return res.json({
      success: true,
      message: 'Data genre berhasil diambil.',
      data: rows,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data genre.',
      error: err.message,
    });
  }
});

// POST /api/genres (Create - khusus Admin)
router.post('/', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { nama_genre, deskripsi } = req.body;
    if (!nama_genre || !nama_genre.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nama genre wajib diisi.',
      });
    }

    const [result] = await db.query(
      'INSERT INTO genres (nama_genre, deskripsi) VALUES (?, ?)',
      [nama_genre.trim(), deskripsi ? deskripsi.trim() : null]
    );

    return res.status(201).json({
      success: true,
      message: 'Genre berhasil ditambahkan.',
      data: {
        id: result.insertId,
        nama_genre: nama_genre.trim(),
        deskripsi: deskripsi ? deskripsi.trim() : null,
      },
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Nama genre sudah ada.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan genre.',
      error: err.message,
    });
  }
});

// PUT /api/genres/:id (Update - khusus Admin)
router.put('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_genre, deskripsi } = req.body;

    if (!nama_genre || !nama_genre.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Nama genre wajib diisi.',
      });
    }

    const [result] = await db.query(
      'UPDATE genres SET nama_genre = ?, deskripsi = ? WHERE id = ?',
      [nama_genre.trim(), deskripsi ? deskripsi.trim() : null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Genre tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: 'Genre berhasil diperbarui.',
      data: {
        id: Number(id),
        nama_genre: nama_genre.trim(),
        deskripsi: deskripsi ? deskripsi.trim() : null,
      },
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Nama genre sudah ada.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui genre.',
      error: err.message,
    });
  }
});

// DELETE /api/genres/:id (Delete - khusus Admin)
router.delete('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM genres WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Genre tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: 'Genre berhasil dihapus.',
    });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        success: false,
        message: 'Genre tidak dapat dihapus karena masih digunakan oleh manga',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus genre.',
      error: err.message,
    });
  }
});

module.exports = router;
