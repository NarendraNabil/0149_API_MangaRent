const express = require('express');
const { db } = require('../config/db');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/mangas?q=...&genre_id=... (Read & Search)
router.get('/', verifyToken, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const genreId = req.query.genre_id;

    let sql = `
      SELECT m.*, g.nama_genre
      FROM mangas m
      LEFT JOIN genres g ON m.genre_id = g.id
      WHERE 1=1
    `;
    const params = [];

    if (q) {
      sql += ' AND (m.judul LIKE ? OR m.penulis LIKE ? OR g.nama_genre LIKE ?)';
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    if (genreId) {
      sql += ' AND m.genre_id = ?';
      params.push(Number(genreId));
    }

    sql += ' ORDER BY m.id DESC';
    const [rows] = await db.query(sql, params);

    return res.json({
      success: true,
      message: 'Data manga berhasil diambil.',
      data: rows,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data manga.',
      error: err.message,
    });
  }
});

// POST /api/mangas (Create - khusus Admin)
router.post('/', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { genre_id, judul, penulis, deskripsi, harga_sewa, url_sampul } = req.body;

    if (!genre_id || !judul || !judul.trim() || !penulis || !penulis.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Genre, judul, dan penulis wajib diisi.',
      });
    }

    const harga = Number(harga_sewa);
    if (Number.isNaN(harga) || harga < 0) {
      return res.status(400).json({
        success: false,
        message: 'Harga sewa harus berupa angka >= 0.',
      });
    }

    const [result] = await db.query(
      'INSERT INTO mangas (genre_id, judul, penulis, deskripsi, harga_sewa, url_sampul) VALUES (?, ?, ?, ?, ?, ?)',
      [
        Number(genre_id),
        judul.trim(),
        penulis.trim(),
        deskripsi ? deskripsi.trim() : null,
        harga,
        url_sampul ? url_sampul.trim() : null,
      ]
    );

    const [rows] = await db.query(
      'SELECT m.*, g.nama_genre FROM mangas m LEFT JOIN genres g ON m.genre_id = g.id WHERE m.id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Manga berhasil ditambahkan.',
      data: rows[0],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan manga.',
      error: err.message,
    });
  }
});

// PUT /api/mangas/:id (Update - khusus Admin)
router.put('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { genre_id, judul, penulis, deskripsi, harga_sewa, url_sampul } = req.body;

    if (!genre_id || !judul || !judul.trim() || !penulis || !penulis.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Genre, judul, dan penulis wajib diisi.',
      });
    }

    const harga = Number(harga_sewa);
    if (Number.isNaN(harga) || harga < 0) {
      return res.status(400).json({
        success: false,
        message: 'Harga sewa harus berupa angka >= 0.',
      });
    }

    const [result] = await db.query(
      'UPDATE mangas SET genre_id = ?, judul = ?, penulis = ?, deskripsi = ?, harga_sewa = ?, url_sampul = ? WHERE id = ?',
      [
        Number(genre_id),
        judul.trim(),
        penulis.trim(),
        deskripsi ? deskripsi.trim() : null,
        harga,
        url_sampul ? url_sampul.trim() : null,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Manga tidak ditemukan.',
      });
    }

    const [rows] = await db.query(
      'SELECT m.*, g.nama_genre FROM mangas m LEFT JOIN genres g ON m.genre_id = g.id WHERE m.id = ?',
      [id]
    );

    return res.json({
      success: true,
      message: 'Manga berhasil diperbarui.',
      data: rows[0],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui manga.',
      error: err.message,
    });
  }
});

// DELETE /api/mangas/:id (Delete - khusus Admin)
router.delete('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM mangas WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Manga tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: 'Manga berhasil dihapus.',
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus manga.',
      error: err.message,
    });
  }
});

module.exports = router;
