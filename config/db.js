const mysql = require('mysql2/promise');
require('dotenv').config();

// Koneksi pool ke database MySQL (XAMPP)
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'mangarent_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Fungsi sederhana untuk mengecek koneksi saat server dijalankan
async function testConnection() {
  try {
    const conn = await db.getConnection();
    console.log('✅ Berhasil terhubung ke database MySQL:', process.env.DB_NAME || 'mangarent_db');
    conn.release();
  } catch (err) {
    console.error('❌ Gagal terhubung ke MySQL:', err.message);
  }
}

module.exports = { db, testConnection };
