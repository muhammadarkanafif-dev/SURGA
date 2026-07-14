-- ==========================================================
-- 🚀 SKEMA DATABASE SURGA (Suara Warga) - VERSI FINAL OPTIMASI 🚀
-- ==========================================================
-- Penjelasan: File ini berisi semua perintah untuk membuat struktur database.
-- Database ini dirancang untuk menangani pengaduan warga dengan fitur hoax tracking dan audit log.

-- Membuat database jika belum ada, menggunakan karakter set utf8mb4 agar mendukung Emoji.
CREATE DATABASE IF NOT EXISTS `surga_suarawarga` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `surga_suarawarga`;

-- ----------------------------------------------------------
-- 1. TABEL: users
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nik` CHAR(16) UNIQUE DEFAULT NULL,                 -- NIK (16 digit), NULL jika Admin
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(100) UNIQUE NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('warga', 'admin', 'superadmin') NOT NULL DEFAULT 'warga',
  `promoted_from` ENUM('warga', 'admin') DEFAULT NULL, -- NULL = akun original, nilai = hasil promosi
  `status` ENUM('aktif', 'non-aktif') NOT NULL DEFAULT 'non-aktif',
  `rw` VARCHAR(10) DEFAULT NULL,
  `rt` VARCHAR(10) DEFAULT NULL,
  `address` TEXT DEFAULT NULL,
  `avatar` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------
-- 2. TABEL: laporan
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `laporan` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `judul` VARCHAR(255) NOT NULL,
  `kategori` ENUM(
    'Infrastruktur', 'Kebersihan', 'Penerangan', 'Drainase', 
    'Fasilitas Umum', 'Keamanan', 'Lingkungan', 'Kesehatan', 
    'Pelayanan', 'Lainnya'
  ) NOT NULL,
  `deskripsi` TEXT NOT NULL,
  `foto` VARCHAR(255) DEFAULT NULL,
  `latitude` DECIMAL(10, 8) DEFAULT NULL,
  `longitude` DECIMAL(11, 8) DEFAULT NULL,
  `status` ENUM(
    'menunggu', 'diproses', 'selesai', 'ditolak', 'hoax'
  ) NOT NULL DEFAULT 'menunggu',
  `hoax_count` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_status` (`status`),
  INDEX `idx_kategori` (`kategori`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------
-- 3. TABEL: komentar
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `komentar` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `laporan_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `text` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`laporan_id`) REFERENCES `laporan`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_laporan_id` (`laporan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------
-- 4. TABEL: laporan_hoax
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `laporan_hoax` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `laporan_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `alasan` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE KEY `unique_hoax_report` (`laporan_id`, `user_id`),
  FOREIGN KEY (`laporan_id`) REFERENCES `laporan`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------
-- 5. TABEL: settings
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `settings` (
  `id` INT PRIMARY KEY DEFAULT 1,
  `rw_name` VARCHAR(100) DEFAULT 'RW 01 SURGA',
  `rw_logo` VARCHAR(255) DEFAULT NULL,
  `rw_contact` VARCHAR(50) DEFAULT '021-1234567',
  `rw_email` VARCHAR(100) DEFAULT 'rw01@surga.go.id',
  `rw_address` TEXT,
  `rw_timezone` VARCHAR(50) DEFAULT 'Asia/Jakarta',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------
-- 6. TABEL: audit_logs
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `aksi` VARCHAR(255) NOT NULL,
  `target` VARCHAR(100) NOT NULL,
  `ip_address` VARCHAR(45) NOT NULL,
  `details` JSON DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------
-- 7. TABEL: user_otps (Untuk Verifikasi Email)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user_otps` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(100) NOT NULL,
  `otp` CHAR(6) NOT NULL,
  `expires_at` TIMESTAMP NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_email_otp` (`email`, `otp`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------
-- SEED DATA (DATA AWAL)
-- ----------------------------------------------------------
-- SuperAdmin & Admin Password: password123
INSERT IGNORE INTO `users` (`nik`, `name`, `email`, `phone`, `password`, `role`, `status`) VALUES
(NULL, 'Super Admin', 'superadmin@surga.go.id', '081234567890', '$2a$10$Bx6p6ZBUjRIUX9oY1UvT6OOMXKnwuk9i1Py2kEAVByGqsVxwGKmzO', 'superadmin', 'aktif'),
(NULL, 'Admin Petugas', 'admin@surga.go.id', '081234567891', '$2a$10$Bx6p6ZBUjRIUX9oY1UvT6OOMXKnwuk9i1Py2kEAVByGqsVxwGKmzO', 'admin', 'aktif');

-- Settings Awal
INSERT IGNORE INTO `settings` (`id`, `rw_name`, `rw_email`, `rw_contact`) VALUES (1, 'RW 01 SuaraWarga', 'rw01@surga.go.id', '021-1234567');


-- -----------------------------------------------------
-- Table `wilayah`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `wilayah` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `rw` VARCHAR(10) NOT NULL,
  `rt` VARCHAR(10) NOT NULL,
  `status` ENUM('aktif', 'non-aktif') DEFAULT 'aktif',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE = InnoDB;

-- Seed data Wilayah
INSERT INTO `wilayah` (`rw`, `rt`) VALUES 
('01', '01'), ('01', '02'), ('01', '03'),
('02', '01'), ('02', '02'), ('02', '03'),
('03', '01'), ('03', '02');

