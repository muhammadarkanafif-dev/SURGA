const db = require('../config/db');
const { sendSuccess, sendError } = require('../utils/responseHelper');

const getAuditLogs = async (req, res) => {
    try {
        const [logs] = await db.execute(`
      SELECT a.*, u.name as user_name, u.email as user_email 
      FROM audit_logs a
      JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at DESC
      LIMIT 100
    `);
        return sendSuccess(res, 'Berhasil mengambil logs audit', logs);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

module.exports = { getAuditLogs };
