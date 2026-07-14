const db = require('../config/db');

/**
 * Creates a notification in the database and emits a socket event
 * @param {Object} io - Socket.IO instance
 * @param {Object} data - Notification data
 * @param {number} data.user_id - Recipient ID
 * @param {string} data.type - Notification type
 * @param {number} data.reference_id - Reference ID (e.g. laporan_id)
 * @param {string} data.message - Notification message
 */
const createNotification = async (io, { user_id, type, reference_id, message }) => {
    try {
        const [result] = await db.execute(
            'INSERT INTO notifications (user_id, type, reference_id, message) VALUES (?, ?, ?, ?)',
            [user_id, type, reference_id, message]
        );

        const newNotif = {
            id: result.insertId,
            user_id,
            type,
            reference_id,
            message,
            is_read: 0,
            created_at: new Date()
        };

        // Emit to user-specific room
        if (io) {
            io.to(`user_${user_id}`).emit('notification', newNotif);
        }

        return newNotif;
    } catch (error) {
        console.error('Error creating notification:', error);
    }
};

module.exports = {
    createNotification
};
