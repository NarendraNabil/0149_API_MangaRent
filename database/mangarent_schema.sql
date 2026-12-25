-- ==========================================================
-- Database: mangarent_db
-- Proyek  : 0149_MangaRent (Sesuai ERD pada Lampiran B SRS)
-- Cara pakai: Import file ini melalui phpMyAdmin (XAMPP)
-- ==========================================================

CREATE DATABASE IF NOT EXISTS mangarent_db;
USE mangarent_db;

-- 1. Tabel users (Entitas Inti)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'member') NOT NULL DEFAULT 'member',
    refresh_token TEXT NULL
) ENGINE=InnoDB;

-- 2. Tabel genres (Entitas Pendukung)
CREATE TABLE IF NOT EXISTS genres (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_genre VARCHAR(50) NOT NULL UNIQUE,
    deskripsi TEXT NULL
) ENGINE=InnoDB;

-- 3. Tabel mangas (Entitas Inti)
CREATE TABLE IF NOT EXISTS mangas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    genre_id INT NOT NULL,
    judul VARCHAR(150) NOT NULL,
    penulis VARCHAR(100) NOT NULL,
    deskripsi TEXT NULL,
    harga_sewa DECIMAL(10, 2) NOT NULL DEFAULT 5000.00,
    url_sampul VARCHAR(255) NULL,
    CONSTRAINT fk_mangas_genre
        FOREIGN KEY (genre_id) REFERENCES genres(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 4. Tabel volumes (Entitas Inti)
CREATE TABLE IF NOT EXISTS volumes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    manga_id INT NOT NULL,
    nomor_volume INT NOT NULL,
    stok INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_volumes_manga
        FOREIGN KEY (manga_id) REFERENCES mangas(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 5. Tabel rentals (Entitas Inti)
CREATE TABLE IF NOT EXISTS rentals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    volume_id INT NOT NULL,
    durasi_hari INT NOT NULL DEFAULT 1,
    total_harga DECIMAL(10, 2) NOT NULL,
    status ENUM('Dipinjam', 'Dikembalikan') NOT NULL DEFAULT 'Dipinjam',
    tanggal_sewa DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rentals_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_rentals_volume
        FOREIGN KEY (volume_id) REFERENCES volumes(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 6. Tabel wishlists (Entitas Pendukung)
CREATE TABLE IF NOT EXISTS wishlists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    manga_id INT NOT NULL,
    catatan TEXT NULL,
    CONSTRAINT fk_wishlists_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_wishlists_manga
        FOREIGN KEY (manga_id) REFERENCES mangas(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ==========================================================
-- Data Awal (Seed Data) Sederhana
-- Catatan: Akun Admin & Member akan dibuat lewat endpoint
-- POST /api/auth/register (password di-hash dengan bcrypt)
-- ==========================================================

INSERT INTO genres (nama_genre, deskripsi) VALUES
('Action', 'Komik dengan adegan pertarungan, petualangan, dan ketegangan tinggi.'),
('Fantasy', 'Komik berlatar dunia sihir, monster, dan petualangan imajinatif.'),
('Slice of Life', 'Komik bertema kehidupan sehari-hari yang ringan dan hangat.'),
('Mystery', 'Komik bertema teka-teki, penyelidikan, dan pemecahan kasus.');

INSERT INTO mangas (genre_id, judul, penulis, deskripsi, harga_sewa, url_sampul) VALUES
(1, 'One Piece', 'Eiichiro Oda', 'Petualangan Monkey D. Luffy dan kru Topi Jerami mencari harta karun One Piece.', 5000.00, 'https://placehold.co/300x420/png?text=One+Piece'),
(2, 'Frieren: Beyond Journey''s End', 'Kanehito Yamada', 'Perjalanan elf penyihir Frieren setelah kelompok pahlawan mengalahkan Raja Iblis.', 6000.00, 'https://placehold.co/300x420/png?text=Frieren'),
(3, 'Spy x Family', 'Tatsuya Endo', 'Keluarga palsu yang terdiri dari mata-mata, pembunuh bayaran, dan telepati.', 5000.00, 'https://placehold.co/300x420/png?text=Spy+x+Family'),
(4, 'Detective Conan', 'Gosho Aoyama', 'Detektif SMA yang tubuhnya mengecil memecahkan berbagai kasus misteri.', 4500.00, 'https://placehold.co/300x420/png?text=Detective+Conan');

INSERT INTO volumes (manga_id, nomor_volume, stok) VALUES
(1, 1, 5),
(1, 2, 4),
(2, 1, 3),
(3, 1, 6),
(4, 1, 4);
