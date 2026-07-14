const db = require('../config/db');
const { sendSuccess, sendError } = require('../utils/responseHelper');

const getNotifications = async (req, res) => {
    try {
        const user_id = req.user.id;
        const [notifs] = await db.execute(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
            [user_id]
        );
        return sendSuccess(res, 'Notifikasi berhasil diambil', notifs);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        const [result] = await db.execute(
            'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
            [id, user_id]
        );

        if (result.affectedRows === 0) {
            return sendError(res, 'Notifikasi tidak ditemukan', 404);
        }

        return sendSuccess(res, 'Notifikasi ditandai sudah dibaca');
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

const markAllAsRead = async (req, res) => {
    try {
        const user_id = req.user.id;
        await db.execute(
            'UPDATE notifications SET is_read = 1 WHERE user_id = ?',
            [user_id]
        );
        return sendSuccess(res, 'Semua notifikasi ditandai sudah dibaca');
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    markAllAsRead
};
