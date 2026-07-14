-- ==========================================================
-- 🔔 ADD NOTIFICATIONS TABLE 🔔
-- ==========================================================

USE `surga_suarawarga`;

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `type` VARCHAR(50) NOT NULL, -- e.g., 'STATUS_UPDATE', 'NEW_COMMENT'
  `reference_id` INT DEFAULT NULL, -- e.g., laporan_id
  `message` TEXT NOT NULL,
  `is_read` BOOLEAN DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_user_unread` (`user_id`, `is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
