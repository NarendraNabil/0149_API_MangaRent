const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { db, testConnection } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware dasar
app.use(cors());
app.use(express.json());

// Endpoint utama (cek server aktif)
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'MangaRent API berjalan dengan baik',
  });
});

// Endpoint health check (cek koneksi server + MySQL)
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({
      success: true,
      message: 'Server & Database MySQL terhubung',
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Database MySQL belum terhubung',
      error: err.message,
    });
  }
});

// Jalankan server
app.listen(PORT, () => {
  console.log(`🚀 Server MangaRent API berjalan di http://localhost:${PORT}`);
  testConnection();
});
