const mysql = require('mysql2/promise');
require('dotenv').config();

// Membuat database connection pool yang mendukung promise secara native
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'surga_suarawarga',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// Uji koneksi awal
pool.getConnection()
  .then((conn) => {
    console.log('MySQL Database: Koneksi pool berhasil diinisialisasi!');
    conn.release();
  })
  .catch((err) => {
    console.error('MySQL Database: Gagal terhubung ke database!', err.message);
  });

module.exports = pool;
