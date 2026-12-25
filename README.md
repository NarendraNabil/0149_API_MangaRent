# 0149_API_MangaRent

Backend REST API untuk aplikasi **MangaRent** menggunakan **Node.js, Express.js, JWT, dan MySQL (XAMPP)**.

- **Nama:** Narendra Nabil Putra Wardana
- **NIM (4 Digit Terakhir):** 0149
- **Repository API:** https://github.com/NarendraNabil/0149_API_MangaRent.git
- **Repository Mobile:** https://github.com/NarendraNabil/0149_MangaRent.git

---

## Cara Menjalankan Backend
1. Jalankan **Apache** dan **MySQL** di **XAMPP Control Panel**.
2. Buka `http://localhost/phpmyadmin`, lalu import file [`database/mangarent_schema.sql`](./database/mangarent_schema.sql).
3. Salin `.env.example` menjadi `.env` (sesuaikan kredensial MySQL jika berbeda).
4. Jalankan perintah berikut di terminal:
   ```bash
   npm install
   npm start
   ```
5. Cek `http://localhost:3000/api/health` di browser untuk memastikan server & database terhubung.

---

## Skema Database MySQL (`mangarent_db`)
1. `users` (`id`, `nama`, `email`, `password`, `role`, `refresh_token`)
2. `genres` (`id`, `nama_genre`, `deskripsi`)
3. `mangas` (`id`, `genre_id`, `judul`, `penulis`, `deskripsi`, `harga_sewa`, `url_sampul`)
4. `volumes` (`id`, `manga_id`, `nomor_volume`, `stok`)
5. `rentals` (`id`, `user_id`, `volume_id`, `durasi_hari`, `total_harga`, `status`, `tanggal_sewa`)
6. `wishlists` (`id`, `user_id`, `manga_id`, `catatan`)

---

## Daftar Endpoint REST API

Format respons standar: `{ success, message, data? }`.  
Endpoint terproteksi menggunakan header `Authorization: Bearer <accessToken>`.

### Health Check
- `GET /` — Cek server aktif
- `GET /api/health` — Cek koneksi server & MySQL

### Auth (JWT)
- `POST /api/auth/register` — Registrasi akun (`nama`, `email`, `password`, `role`)
- `POST /api/auth/login` — Login & mendapatkan `accessToken`, `refreshToken`, serta `user`
- `POST /api/auth/refresh` — Memperbarui `accessToken` menggunakan `refreshToken`
- `POST /api/auth/logout` — Menghapus `refresh_token` sesi di database

### Genres (CRUDS)
- `GET /api/genres?q=...` — Lihat & cari genre
- `POST /api/genres` *(Admin)* — Tambah genre
- `PUT /api/genres/:id` *(Admin)* — Ubah genre
- `DELETE /api/genres/:id` *(Admin)* — Hapus genre

### Mangas (CRUDS)
- `GET /api/mangas?q=...&genre_id=...` — Lihat, filter, & cari manga
- `POST /api/mangas` *(Admin)* — Tambah manga
- `PUT /api/mangas/:id` *(Admin)* — Ubah manga
- `DELETE /api/mangas/:id` *(Admin)* — Hapus manga

### Volumes (CRUDS)
- `GET /api/volumes?manga_id=...&q=...` — Lihat & cari volume
- `POST /api/volumes` *(Admin)* — Tambah volume
- `PUT /api/volumes/:id` *(Admin)* — Ubah volume
- `DELETE /api/volumes/:id` *(Admin)* — Hapus volume

### Rentals (CRUDS)
- `GET /api/rentals?q=...` — Lihat & cari transaksi sewa (Member: milik sendiri, Admin: semua)
- `POST /api/rentals` — Buat transaksi sewa (stok otomatis berkurang)
- `PUT /api/rentals/:id` *(Admin)* — Ubah status `Dipinjam` / `Dikembalikan` (stok otomatis menyesuaikan)
- `DELETE /api/rentals/:id` *(Admin)* — Hapus transaksi (stok kembali jika status masih `Dipinjam`)

### Wishlists (CRUDS)
- `GET /api/wishlists?q=...` — Lihat & cari wishlist milik user yang login
- `POST /api/wishlists` — Tambah manga ke wishlist
- `PUT /api/wishlists/:id` — Ubah catatan wishlist
- `DELETE /api/wishlists/:id` — Hapus item dari wishlist
