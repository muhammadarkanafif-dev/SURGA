const db = require('../config/db');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { recordAuditLog } = require('../utils/auditHelper');
const { createNotification } = require('../utils/notificationHelper');
const { VALID_CATEGORIES, VALID_STATUSES } = require('../constants/laporan');

/**
 * Shared SQL query block for report details
 */
const BASE_REPORT_QUERY = `
    SELECT l.*, u.name as pelapor_nama, u.avatar as pelapor_avatar,
           (SELECT COUNT(*) FROM komentar k WHERE k.laporan_id = l.id) as komentar_count
    FROM laporan l 
    JOIN users u ON l.user_id = u.id
`;

const getReportDetailById = async (id) => {
    const [rows] = await db.execute(`${BASE_REPORT_QUERY} WHERE l.id = ?`, [id]);
    return rows[0] || null;
};

const buatLaporan = async (req, res) => {
    try {
        const judul = (req.body.judul || '').trim();
        const kategori = (req.body.kategori || '').trim();
        const deskripsi = (req.body.deskripsi || '').trim();
        const { latitude, longitude } = req.body;
        const user_id = req.user.id;
        const foto = req.file ? req.file.filename : null;

        if (!judul || !kategori || !deskripsi) {
            return sendError(res, 'Judul, kategori, dan deskripsi wajib diisi', 400);
        }

        if (!VALID_CATEGORIES.includes(kategori)) {
            return sendError(res, 'Kategori tidak valid', 400);
        }

        const [result] = await db.execute(
            'INSERT INTO laporan (user_id, judul, kategori, deskripsi, foto, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [user_id, judul, kategori, deskripsi, foto, latitude, longitude]
        );

        // Dapatkan data laporan yang baru dibuat untuk emit ke client
        const newReport = await getReportDetailById(result.insertId);

        // Emit event laporan baru
        const io = req.app.locals.io;
        if (io && newReport) {
            io.emit('new_report', newReport);
        }

        return sendSuccess(res, 'Laporan berhasil dibuat!', { id: result.insertId, ...newReport }, 201);
    } catch (error) {
        console.error('Error in buatLaporan:', error);
        return sendError(res, 'Terjadi kesalahan: ' + error.message, 500);
    }
};

const getSemuaLaporan = async (req, res) => {
    try {
        // Exclude marked hoax reports from public view
        const [laporan] = await db.execute(`
            ${BASE_REPORT_QUERY}
            WHERE l.status != 'hoax'
            ORDER BY l.created_at DESC
        `);
        return sendSuccess(res, 'Daftar laporan berhasil diambil', laporan);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

const getLaporanSaya = async (req, res) => {
    try {
        const user_id = req.user.id;
        const [laporan] = await db.execute(`
            SELECT l.*, 
                   (SELECT COUNT(*) FROM komentar k WHERE k.laporan_id = l.id) as komentar_count
            FROM laporan l 
            WHERE l.user_id = ? 
            ORDER BY l.created_at DESC
        `, [user_id]);
        return sendSuccess(res, 'Laporan saya berhasil diambil', laporan);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

const getLaporanById = async (req, res) => {
    try {
        const { id } = req.params;
        const laporan = await getReportDetailById(id);

        if (!laporan) return sendError(res, 'Laporan tidak ditemukan', 404);

        // Fetch comments for this report
        const [komentar] = await db.execute(`
       SELECT k.*, u.name as user_nama, u.role as user_role, u.avatar as user_avatar 
       FROM komentar k 
       JOIN users u ON k.user_id = u.id 
       WHERE k.laporan_id = ? 
       ORDER BY k.created_at ASC
    `, [id]);

        // Fetch hoax reports (reasons)
        const [hoaxReports] = await db.execute(`
            SELECT lh.*, u.name as user_nama 
            FROM laporan_hoax lh
            JOIN users u ON lh.user_id = u.id
            WHERE lh.laporan_id = ?
            ORDER BY lh.created_at DESC
        `, [id]);

        return sendSuccess(res, 'Detail laporan berhasil diambil', {
            ...laporan,
            komentar,
            hoax_reports: hoaxReports
        });
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

const updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status || !VALID_STATUSES.includes(status)) {
            return sendError(res, 'Status tidak valid', 400);
        }

        const [result] = await db.execute(
            'UPDATE laporan SET status = ? WHERE id = ?',
            [status, id]
        );

        if (result.affectedRows === 0) return sendError(res, 'Laporan tidak ditemukan', 404);

        // Dapatkan laporan terupdate
        const updatedReport = await getReportDetailById(id);

        if (!updatedReport) return sendError(res, 'Laporan tidak ditemukan', 404);

        // Emit event status updated
        const io = req.app.locals.io;
        if (io) {
            io.emit('status_updated', {
                reportId: id, status, laporan: updatedReport
            });
        }

        // Record Audit Log
        recordAuditLog(req.user.id, 'UPDATE_STATUS', `LAPORAN_ID_${id}`, req.ip, { status });

        // Trigger Real-Time Notification for the Citizen (Pelapor)
        const reportOwnerId = updatedReport.user_id;
        await createNotification(io, {
            user_id: reportOwnerId,
            type: 'STATUS_UPDATE',
            reference_id: id,
            message: `Laporan Anda '${updatedReport.judul}' telah diubah statusnya menjadi ${status.toUpperCase()}.`
        });

        return sendSuccess(res, `Status laporan #${id} diperbarui menjadi ${status}`);
    } catch (error) {
        console.error('Error in updateStatus:', error);
        return sendError(res, 'Terjadi kesalahan: ' + error.message, 500);
    }
};

const deleteLaporan = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.user.id;
        const user_role = req.user.role;

        // Check if report exists and check ownership
        const [laporan] = await db.execute('SELECT user_id, status FROM laporan WHERE id = ?', [id]);
        if (laporan.length === 0) return sendError(res, 'Laporan tidak ditemukan', 404);

        // Logic: citizen can only delete if status is 'menunggu'
        if (user_role === 'warga') {
            if (laporan[0].user_id !== user_id) return sendError(res, 'Tidak diizinkan menghapus laporan orang lain', 403);
            if (laporan[0].status !== 'menunggu') return sendError(res, 'Laporan yang sedang diproses tidak dapat dihapus', 400);
        }

        await db.execute('DELETE FROM laporan WHERE id = ?', [id]);

        // Audit Log for admin action
        if (user_role !== 'warga') {
            recordAuditLog(user_id, 'DELETE_LAPORAN', `LAPORAN_ID_${id}`, req.ip);
        }

        return sendSuccess(res, 'Laporan berhasil dihapus');
    } catch (error) {
        return sendError(res, error.message, 500);
    }
}

const tambahKomentar = async (req, res) => {
    try {
        const { id } = req.params; // laporan_id
        const text = (req.body.text || '').trim();
        const user_id = req.user.id;

        if (!text) {
            return sendError(res, 'Komentar tidak boleh kosong', 400);
        }

        const [laporanExists] = await db.execute('SELECT id FROM laporan WHERE id = ?', [id]);
        if (laporanExists.length === 0) {
            return sendError(res, 'Laporan tidak ditemukan', 404);
        }

        const [result] = await db.execute(
            'INSERT INTO komentar (laporan_id, user_id, text) VALUES (?, ?, ?)',
            [id, user_id, text]
        );

        // Dapatkan komentar baru beserta user data
        const [newComment] = await db.execute(`
            SELECT k.*, u.name as user_nama, u.role as user_role, u.avatar as user_avatar 
            FROM komentar k 
            JOIN users u ON k.user_id = u.id 
            WHERE k.id = ?
        `, [result.insertId]);

        // Emit event komentar baru ke room laporan
        const io = req.app.locals.io;
        if (io) {
            io.to(`report_${id}`).emit('receive_comment', newComment[0]);
            io.emit('new_comment', { reportId: id, comment: newComment[0] });
        }

        // Trigger Notification for the Report Owner if the commenter is someone else
        const [report] = await db.execute('SELECT user_id, judul FROM laporan WHERE id = ?', [id]);
        if (report.length > 0 && report[0].user_id !== user_id) {
            await createNotification(io, {
                user_id: report[0].user_id,
                type: 'NEW_COMMENT',
                reference_id: id,
                message: `${newComment[0].user_nama} mengomentari laporan Anda: '${text.substring(0, 50)}...'`
            });
        }

        return sendSuccess(res, 'Komentar berhasil ditambahkan', { id: result.insertId, ...newComment[0] }, 201);
    } catch (error) {
        console.error('Error in tambahKomentar:', error);
        return sendError(res, 'Terjadi kesalahan: ' + error.message, 500);
    }
};

const hapusKomentar = async (req, res) => {
    try {
        const { comment_id } = req.params;
        const user_id = req.user.id;
        const user_role = req.user.role;

        // Check ownership
        const [komentar] = await db.execute('SELECT user_id FROM komentar WHERE id = ?', [comment_id]);
        if (komentar.length === 0) return sendError(res, 'Komentar tidak ditemukan', 404);

        if (user_role === 'warga' && komentar[0].user_id !== user_id) {
            return sendError(res, 'Tidak diizinkan menghapus komentar orang lain', 403);
        }

        await db.execute('DELETE FROM komentar WHERE id = ?', [comment_id]);
        return sendSuccess(res, 'Komentar berhasil dihapus');
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

const markHoax = async (req, res) => {
    try {
        const { id } = req.params;
        const alasan = (req.body.alasan || '').trim();
        const user_id = req.user.id;

        const [laporanRows] = await db.execute(
            'SELECT id, user_id, status, hoax_count FROM laporan WHERE id = ?',
            [id]
        );
        if (laporanRows.length === 0) {
            return sendError(res, 'Laporan tidak ditemukan', 404);
        }
        if (laporanRows[0].user_id === user_id) {
            return sendError(res, 'Anda tidak dapat melaporkan hoax pada laporan sendiri', 400);
        }
        if (laporanRows[0].status === 'hoax') {
            return sendError(res, 'Laporan ini sudah ditandai sebagai hoax', 400);
        }

        // 1. Record in laporan_hoax
        await db.execute(
            'INSERT INTO laporan_hoax (laporan_id, user_id, alasan) VALUES (?, ?, ?)',
            [id, user_id, alasan || null]
        );

        // 2. Increment hoax_count
        await db.execute(
            'UPDATE laporan SET hoax_count = hoax_count + 1 WHERE id = ?',
            [id]
        );

        // 3. Auto-threshold logic: if count >= 3, set status to 'hoax'
        const [laporan] = await db.execute('SELECT hoax_count, user_id, judul FROM laporan WHERE id = ?', [id]);
        const io = req.app.locals.io;
        let statusChanged = false;

        if (laporan[0].hoax_count >= 3) {
            await db.execute('UPDATE laporan SET status = "hoax" WHERE id = ?', [id]);
            recordAuditLog(user_id, 'AUTO_HOAX_THRESHOLD', `LAPORAN_ID_${id}`, req.ip, { hoax_count: laporan[0].hoax_count });
            statusChanged = true;

            const updatedReport = await getReportDetailById(id);

            if (io && updatedReport) {
                io.emit('status_updated', {
                    reportId: id,
                    status: 'hoax',
                    laporan: updatedReport,
                });
            }

            await createNotification(io, {
                user_id: laporan[0].user_id,
                type: 'STATUS_UPDATE',
                reference_id: id,
                message: `Laporan Anda '${laporan[0].judul}' ditandai hoax setelah dilaporkan oleh ${laporan[0].hoax_count} warga.`,
            });
        }

        return sendSuccess(res, statusChanged
            ? 'Laporan ditandai hoax karena mencapai batas laporan'
            : 'Berhasil melaporkan sebagai hoax');
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return sendError(res, 'Anda sudah melaporkan laporan ini sebagai hoax', 400);
        }
        return sendError(res, error.message, 500);
    }
};

module.exports = {
    buatLaporan,
    getSemuaLaporan,
    getLaporanSaya,
    getLaporanById,
    updateStatus,
    deleteLaporan,
    tambahKomentar,
    hapusKomentar,
    markHoax
};

