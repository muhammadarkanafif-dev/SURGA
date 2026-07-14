const db = require('../config/db');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { recordAuditLog } = require('../utils/auditHelper');

// 1. Get All Wilayah (Public) - For Registration dropdown
const getAllWilayah = async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM wilayah WHERE status = "aktif" ORDER BY rw ASC, rt ASC');

        // Group by RW for easier frontend consumption if needed
        const grouped = rows.reduce((acc, curr) => {
            if (!acc[curr.rw]) acc[curr.rw] = [];
            acc[curr.rw].push(curr.rt);
            return acc;
        }, {});

        return sendSuccess(res, 'Data wilayah berhasil diambil', {
            list: rows,
            grouped: grouped
        });
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// 2. Add New Wilayah (Super Admin)
const addWilayah = async (req, res) => {
    try {
        const { rw, rt } = req.body;

        if (!rw || !rt) {
            return sendError(res, 'RW dan RT wajib diisi', 400);
        }

        const [existing] = await db.execute('SELECT id FROM wilayah WHERE rw = ? AND rt = ?', [rw, rt]);
        if (existing.length > 0) {
            return sendError(res, `RT ${rt} di RW ${rw} sudah terdaftar`, 400);
        }

        const [result] = await db.execute(
            'INSERT INTO wilayah (rw, rt) VALUES (?, ?)',
            [rw, rt]
        );

        await recordAuditLog(req.user.id, 'TAMBAH_WILAYAH', `RT ${rt} RW ${rw}`, req.ip);

        return sendSuccess(res, 'Wilayah baru berhasil ditambahkan', { id: result.insertId }, 201);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// 3. Toggle Wilayah Status (Super Admin)
const toggleWilayahStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const [wilayah] = await db.execute('SELECT * FROM wilayah WHERE id = ?', [id]);

        if (wilayah.length === 0) return sendError(res, 'Wilayah tidak ditemukan', 404);

        const newStatus = wilayah[0].status === 'aktif' ? 'non-aktif' : 'aktif';
        await db.execute('UPDATE wilayah SET status = ? WHERE id = ?', [newStatus, id]);

        await recordAuditLog(req.user.id, 'TOGGLE_WILAYAH', `ID: ${id} to ${newStatus}`, req.ip);

        return sendSuccess(res, `Status wilayah berhasil diubah ke ${newStatus}`);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// 3. Edit Wilayah (Super Admin)
const editWilayah = async (req, res) => {
    try {
        const { id } = req.params;
        const { rw, rt } = req.body;

        if (!rw || !rt) return sendError(res, 'RW dan RT wajib diisi', 400);

        const [existing] = await db.execute('SELECT id FROM wilayah WHERE id = ?', [id]);
        if (existing.length === 0) return sendError(res, 'Wilayah tidak ditemukan', 404);

        // Cek duplikasi (kecuali dirinya sendiri)
        const [duplicate] = await db.execute(
            'SELECT id FROM wilayah WHERE rw = ? AND rt = ? AND id != ?',
            [rw, rt, id]
        );
        if (duplicate.length > 0) return sendError(res, `RT ${rt} di RW ${rw} sudah terdaftar`, 400);

        await db.execute('UPDATE wilayah SET rw = ?, rt = ? WHERE id = ?', [rw, rt, id]);
        await recordAuditLog(req.user.id, 'EDIT_WILAYAH', `ID: ${id} → RT ${rt} RW ${rw}`, req.ip);

        return sendSuccess(res, 'Wilayah berhasil diperbarui');
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// 4. Delete Wilayah (Super Admin)
const deleteWilayah = async (req, res) => {
    try {
        const { id } = req.params;

        // Optional: Check if any user is using this RT/RW before deleting
        // For simplicity, we just delete or use status toggle instead

        const [result] = await db.execute('DELETE FROM wilayah WHERE id = ?', [id]);
        if (result.affectedRows === 0) return sendError(res, 'Wilayah tidak ditemukan', 404);

        await recordAuditLog(req.user.id, 'HAPUS_WILAYAH', `ID: ${id}`, req.ip);

        return sendSuccess(res, 'Wilayah berhasil dihapus permanent');
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

module.exports = {
    getAllWilayah,
    addWilayah,
    editWilayah,
    toggleWilayahStatus,
    deleteWilayah
};
