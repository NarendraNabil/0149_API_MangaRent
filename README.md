# 0149_API_MangaRent

Backend REST API untuk aplikasi **MangaRent** menggunakan **Node.js, Express.js, JWT, dan MySQL (XAMPP)**.

- **Nama:** Narendra Nabil Putra Wardana
- **NIM (4 Digit Terakhir):** 0149
- **Repository API:** https://github.com/NarendraNabil/0149_API_MangaRent.git
- **Repository Mobile:** https://github.com/NarendraNabil/0149_MangaRent.git

---

## Skema Database MySQL (Sesuai ERD SRS)
Database: `mangarent_db` (6 tabel saling berelasi)
1. `users` (`id`, `nama`, `email`, `password`, `role`, `refresh_token`)
2. `genres` (`id`, `nama_genre`, `deskripsi`)
3. `mangas` (`id`, `genre_id`, `judul`, `penulis`, `deskripsi`, `harga_sewa`, `url_sampul`)
4. `volumes` (`id`, `manga_id`, `nomor_volume`, `stok`)
5. `rentals` (`id`, `user_id`, `volume_id`, `durasi_hari`, `total_harga`, `status`, `tanggal_sewa`)
6. `wishlists` (`id`, `user_id`, `manga_id`, `catatan`)

File SQL tersedia di: [`database/mangarent_schema.sql`](./database/mangarent_schema.sql)

---

## Rencana Endpoint REST API
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`
- **Genre (CRUDS):** `GET/POST /api/genres`, `PUT/DELETE /api/genres/:id`, `GET /api/genres?q=...`
- **Manga (CRUDS):** `GET/POST /api/mangas`, `PUT/DELETE /api/mangas/:id`, `GET /api/mangas?q=...`
- **Volume (CRUDS):** `GET/POST /api/volumes`, `PUT/DELETE /api/volumes/:id`, `GET /api/volumes?q=...`
- **Rental (CRUDS):** `GET/POST /api/rentals`, `PUT/DELETE /api/rentals/:id`, `GET /api/rentals?q=...`
- **Wishlist (CRUDS):** `GET/POST /api/wishlists`, `PUT/DELETE /api/wishlists/:id`, `GET /api/wishlists?q=...`

---

## Progress Report (Pertemuan 9 - 16)

| Pertemuan | Target Progress | Status | Catatan |
| :---: | :--- | :---: | :--- |
| **9** | Inisialisasi repo API, `.gitignore`, README, & perancangan file SQL 6 tabel MySQL (`mangarent_schema.sql`) sesuai ERD SRS | Selesai | Skema tabel `users`, `genres`, `mangas`, `volumes`, `rentals`, `wishlists` + data awal genre/manga/volume siap di-import ke XAMPP |
| **10** | Setup project Node.js/Express (`package.json`, `.env`, koneksi MySQL) & import database ke phpMyAdmin | Selesai | Server dasar `server.js`, pool MySQL `config/db.js`, dan endpoint `GET /api/health` siap dijalankan |
| **11** | Endpoint Auth JWT (Register, Login, Refresh Token, Logout) & middleware otorisasi role | Belum | - |
| **12** | Endpoint CRUDS Genre & Manga | Belum | - |
| **13** | Endpoint CRUDS Volume & update stok otomatis | Belum | - |
| **14** | Endpoint CRUDS Rental & Wishlist | Belum | - |
| **15** | Validasi input & pengujian seluruh endpoint | Belum | - |
| **16** | Finalisasi kode & dokumentasi lengkap cara menjalankan API | Belum | - |
