const db = require('../config/db');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { recordAuditLog } = require('../utils/auditHelper');

const { VALID_CATEGORIES } = require('../constants/laporan');

const getSettings = async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM settings WHERE id = 1');
        const settings = rows.length > 0 ? rows[0] : { rw_name: 'RW 01 SURGA' };

        // Formating categories for frontend
        const categories = VALID_CATEGORIES.map((cat, index) => ({
            id: cat,
            label: cat
        }));

        return sendSuccess(res, 'Berhasil mengambil pengaturan', {
            ...settings,
            categories
        });
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

const updateSettings = async (req, res) => {
    try {
        const { rw_name, rw_contact, rw_email, rw_address, rw_timezone } = req.body;

        await db.execute(
            `UPDATE settings SET 
        rw_name = ?, 
        rw_contact = ?, 
        rw_email = ?, 
        rw_address = ?, 
        rw_timezone = ?
      WHERE id = 1`,
            [rw_name, rw_contact, rw_email, rw_address, rw_timezone]
        );

        // Audit Log
        recordAuditLog(req.user.id, 'UPDATE_SETTINGS', 'SYSTEM_SETTINGS', req.ip, { rw_name });

        return sendSuccess(res, 'Pengaturan berhasil diperbarui!');
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

module.exports = { getSettings, updateSettings };
