const db = require('../config/db');

/**
 * Mencatat log aktivitas ke tabel audit_logs
 * @param {number} user_id - ID user yang melakukan aksi
 * @param {string} aksi - Deskripsi aksi (misal: "UPDATE_STATUS")
 * @param {string} target - Target aksi (misal: "LAPORAN_ID_101")
 * @param {string} ip - IP address pengakses
 * @param {object} details - Data tambahan dalam format JSON
 */
const recordAuditLog = async (user_id, aksi, target, ip, details = null) => {
    try {
        await db.execute(
            'INSERT INTO audit_logs (user_id, aksi, target, ip_address, details) VALUES (?, ?, ?, ?, ?)',
            [user_id, aksi, target, ip, details ? JSON.stringify(details) : null]
        );
    } catch (error) {
        console.error('Failed to record audit log:', error.message);
    }
};

module.exports = { recordAuditLog };
