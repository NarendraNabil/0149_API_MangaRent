const express = require('express');
const { db } = require('../config/db');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/rentals?q=... (Read & Search)
router.get('/', verifyToken, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    let sql = `
      SELECT r.*, u.nama AS nama_user, m.judul AS judul_manga, v.nomor_volume
      FROM rentals r
      JOIN users u ON r.user_id = u.id
      JOIN volumes v ON r.volume_id = v.id
      JOIN mangas m ON v.manga_id = m.id
      WHERE 1=1
    `;
    const params = [];

    // Member hanya melihat transaksi miliknya sendiri
    if (req.user.role === 'member') {
      sql += ' AND r.user_id = ?';
      params.push(req.user.id);
    }

    if (q) {
      sql += ' AND (m.judul LIKE ? OR u.nama LIKE ? OR r.status LIKE ?)';
      params.push(`%${q}%`, `%${q}%`, `%${q}%`);
    }

    sql += ' ORDER BY r.tanggal_sewa DESC';
    const [rows] = await db.query(sql, params);

    return res.json({
      success: true,
      message: 'Data transaksi sewa berhasil diambil.',
      data: rows,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil data transaksi sewa.',
      error: err.message,
    });
  }
});

// POST /api/rentals (Create - buat transaksi sewa baru)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { volume_id, durasi_hari } = req.body;
    const volId = Number(volume_id);
    const durasi = Number(durasi_hari);

    if (!volId || Number.isNaN(durasi) || durasi < 1) {
      return res.status(400).json({
        success: false,
        message: 'volume_id wajib diisi dan durasi_hari minimal 1 hari.',
      });
    }

    const [volRows] = await db.query(
      `SELECT v.id, v.stok, m.harga_sewa
       FROM volumes v
       JOIN mangas m ON v.manga_id = m.id
       WHERE v.id = ?`,
      [volId]
    );

    if (volRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Volume tidak ditemukan.',
      });
    }

    const volume = volRows[0];
    if (volume.stok <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Stok volume habis',
      });
    }

    const totalHarga = Number(volume.harga_sewa) * durasi;

    // Kurangi stok volume & simpan transaksi
    await db.query('UPDATE volumes SET stok = stok - 1 WHERE id = ?', [volId]);
    const [result] = await db.query(
      `INSERT INTO rentals (user_id, volume_id, durasi_hari, total_harga, status)
       VALUES (?, ?, ?, ?, 'Dipinjam')`,
      [req.user.id, volId, durasi, totalHarga]
    );

    const [created] = await db.query(
      `SELECT r.*, u.nama AS nama_user, m.judul AS judul_manga, v.nomor_volume
       FROM rentals r
       JOIN users u ON r.user_id = u.id
       JOIN volumes v ON r.volume_id = v.id
       JOIN mangas m ON v.manga_id = m.id
       WHERE r.id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Transaksi sewa berhasil dibuat.',
      data: created[0],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal membuat transaksi sewa.',
      error: err.message,
    });
  }
});

// PUT /api/rentals/:id (Update status - khusus Admin)
router.put('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (status !== 'Dipinjam' && status !== 'Dikembalikan') {
      return res.status(400).json({
        success: false,
        message: "Status harus 'Dipinjam' atau 'Dikembalikan'.",
      });
    }

    const [existingRows] = await db.query('SELECT * FROM rentals WHERE id = ?', [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi sewa tidak ditemukan.',
      });
    }

    const rental = existingRows[0];

    // Sesuaikan stok saat status berubah
    if (rental.status === 'Dipinjam' && status === 'Dikembalikan') {
      await db.query('UPDATE volumes SET stok = stok + 1 WHERE id = ?', [rental.volume_id]);
    } else if (rental.status === 'Dikembalikan' && status === 'Dipinjam') {
      const [volRows] = await db.query('SELECT stok FROM volumes WHERE id = ?', [rental.volume_id]);
      if (volRows.length === 0 || volRows[0].stok <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Stok volume habis, tidak dapat mengubah status menjadi Dipinjam.',
        });
      }
      await db.query('UPDATE volumes SET stok = stok - 1 WHERE id = ?', [rental.volume_id]);
    }

    await db.query('UPDATE rentals SET status = ? WHERE id = ?', [status, id]);

    const [updated] = await db.query(
      `SELECT r.*, u.nama AS nama_user, m.judul AS judul_manga, v.nomor_volume
       FROM rentals r
       JOIN users u ON r.user_id = u.id
       JOIN volumes v ON r.volume_id = v.id
       JOIN mangas m ON v.manga_id = m.id
       WHERE r.id = ?`,
      [id]
    );

    return res.json({
      success: true,
      message: 'Status transaksi sewa berhasil diperbarui.',
      data: updated[0],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui status transaksi sewa.',
      error: err.message,
    });
  }
});

// DELETE /api/rentals/:id (Delete - khusus Admin)
router.delete('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const [existingRows] = await db.query('SELECT * FROM rentals WHERE id = ?', [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi sewa tidak ditemukan.',
      });
    }

    const rental = existingRows[0];
    if (rental.status === 'Dipinjam') {
      await db.query('UPDATE volumes SET stok = stok + 1 WHERE id = ?', [rental.volume_id]);
    }

    await db.query('DELETE FROM rentals WHERE id = ?', [id]);

    return res.json({
      success: true,
      message: 'Transaksi sewa berhasil dihapus.',
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus transaksi sewa.',
      error: err.message,
    });
  }
});

module.exports = router;
