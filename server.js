const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { db, testConnection } = require('./config/db');
const authRoutes = require('./routes/auth');
const genreRoutes = require('./routes/genres');
const mangaRoutes = require('./routes/mangas');
const volumeRoutes = require('./routes/volumes');
const rentalRoutes = require('./routes/rentals');
const wishlistRoutes = require('./routes/wishlists');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware dasar
app.use(cors());
app.use(express.json());
app.use('/covers', express.static(path.join(__dirname, 'public', 'covers')));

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

// Routes utama
app.use('/api/auth', authRoutes);
app.use('/api/genres', genreRoutes);
app.use('/api/mangas', mangaRoutes);
app.use('/api/volumes', volumeRoutes);
app.use('/api/rentals', rentalRoutes);
app.use('/api/wishlists', wishlistRoutes);

// Jalankan server
app.listen(PORT, () => {
  console.log(`🚀 Server MangaRent API berjalan di http://localhost:${PORT}`);
  testConnection();
});
