/**
 * Jalankan jika password seed (password123) tidak bisa login:
 * node fix-passwords.js
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./src/config/db');

const PASSWORD = 'password123';
const HASH = '$2a$10$Bx6p6ZBUjRIUX9oY1UvT6OOMXKnwuk9i1Py2kEAVByGqsVxwGKmzO';

(async () => {
  try {
    const [rows] = await db.execute('SELECT id, email FROM users');
    console.log(`Terhubung ke DB. Total user: ${rows.length}`);

    const [result] = await db.execute(
      'UPDATE users SET password = ? WHERE email IN (?, ?)',
      [HASH, 'superadmin@surga.go.id', 'admin@surga.go.id']
    );
    console.log(`Password admin/superadmin diperbarui: ${result.affectedRows} baris`);

    const verify = await bcrypt.compare(PASSWORD, HASH);
    console.log('Verifikasi hash password123:', verify ? 'OK' : 'GAGAL');

    process.exit(0);
  } catch (err) {
    console.error('GAGAL:', err.message || err);
    console.error('Pastikan MySQL Laragon sudah nyala, lalu jalankan ulang.');
    process.exit(1);
  }
})();
