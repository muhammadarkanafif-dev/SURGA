const db = require('../config/db');
const bcrypt = require('bcryptjs');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { recordAuditLog } = require('../utils/auditHelper');
const { createNotification } = require('../utils/notificationHelper');

// 1. Get Global Stats for Dashboard
const getGlobalStats = async (req, res) => {
    try {
        const [userStats] = await db.execute(`
            SELECT 
                COUNT(*) as total_users,
                SUM(CASE WHEN role = 'warga' THEN 1 ELSE 0 END) as total_warga,
                SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) as total_admin
            FROM users
        `);

        const [reportStats] = await db.execute(`
            SELECT 
                COUNT(*) as total_reports,
                SUM(CASE WHEN status = 'menunggu' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'diproses' THEN 1 ELSE 0 END) as processed,
                SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN status = 'hoax' THEN 1 ELSE 0 END) as hoax
            FROM laporan
        `);

        const [recentLogs] = await db.execute(`
            SELECT a.*, u.name as user_name 
            FROM audit_logs a
            JOIN users u ON a.user_id = u.id
            ORDER BY a.created_at DESC
            LIMIT 5
        `);

        return sendSuccess(res, 'Stats global berhasil diambil', {
            users: userStats[0],
            reports: reportStats[0],
            recentLogs
        });
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// 2. User Management
const getAllUsers = async (req, res) => {
    try {
        const [users] = await db.execute(
            'SELECT id, name, email, role, status, avatar, promoted_from, created_at FROM users ORDER BY created_at DESC'
        );
        return sendSuccess(res, 'Berhasil mengambil daftar pengguna', users);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

const toggleUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const io = req.app.locals.io;

        const [users] = await db.execute('SELECT id, name, status FROM users WHERE id = ?', [id]);
        if (users.length === 0) return sendError(res, 'User tidak ditemukan', 404);

        const newStatus = users[0].status === 'aktif' ? 'non-aktif' : 'aktif';
        await db.execute('UPDATE users SET status = ? WHERE id = ?', [newStatus, id]);

        // Kirim notifikasi ke user jika akunnya dipulihkan
        if (newStatus === 'aktif') {
            await createNotification(io, {
                user_id: id,
                type: 'ACCOUNT_RESTORED',
                reference_id: id,
                message: `Akun Anda telah dipulihkan dan dapat digunakan kembali. Selamat datang kembali!`
            });
        }

        // Log Audit
        await recordAuditLog(req.user.id, 'Toggle User Status', `User: ${users[0].name} (#${id})`, req.ip, { newStatus });

        return sendSuccess(res, `Status user ${users[0].name} berhasil diubah menjadi ${newStatus}`);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

// 3. Change User Role (Promote / Demote)
const changeUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { new_role } = req.body;
        const requesterId = req.user.id;
        const io = req.app.locals.io;

        const validRoles = ['warga', 'admin', 'superadmin'];
        if (!validRoles.includes(new_role)) return sendError(res, 'Role tidak valid', 400);

        // Ambil data target user
        const [targetUsers] = await db.execute(
            'SELECT id, name, role, promoted_from FROM users WHERE id = ?',
            [id]
        );
        if (targetUsers.length === 0) return sendError(res, 'User tidak ditemukan', 404);
        const target = targetUsers[0];

        // Tidak bisa ubah role diri sendiri
        if (target.id === requesterId) {
            return sendError(res, 'Tidak dapat mengubah role akun Anda sendiri', 400);
        }

        // Ambil data requester untuk cek apakah dia original superadmin
        const [requesterData] = await db.execute(
            'SELECT role, promoted_from FROM users WHERE id = ?',
            [requesterId]
        );
        const requester = requesterData[0];
        const requesterIsOriginalSuperAdmin = requester?.role === 'superadmin' && requester?.promoted_from === null;

        // Super admin original → bebas ubah role siapapun kecuali:
        // 1. Dirinya sendiri (sudah dicek di atas)
        // 2. Sesama super admin original
        if (requesterIsOriginalSuperAdmin) {
            const targetIsOriginalSuperAdmin = target.promoted_from === null && target.role === 'superadmin';
            if (targetIsOriginalSuperAdmin) {
                return sendError(res, 'Tidak dapat mengubah role Super Admin original lain', 403);
            }
            // Lolos semua cek — boleh lanjut
        } else {
            // Bukan original superadmin → tidak bisa ubah admin/superadmin original
            const targetIsOriginal = target.promoted_from === null && (target.role === 'admin' || target.role === 'superadmin');
            if (targetIsOriginal) {
                return sendError(res, 'Tidak dapat mengubah role akun admin/superadmin original', 403);
            }
        }

        const oldRole = target.role;

        // Tentukan promoted_from: isi saat promote, null saat demote ke role bawah
        let promotedFrom = target.promoted_from;
        if (new_role !== oldRole) {
            const roleLevel = { warga: 1, admin: 2, superadmin: 3 };
            if (roleLevel[new_role] > roleLevel[oldRole]) {
                // Promote: simpan role asli awal (bukan current role)
                promotedFrom = target.promoted_from ?? oldRole;
            } else {
                // Demote: kembalikan ke promoted_from atau null jika turun ke bawah promoted_from
                promotedFrom = null;
            }
        }

        await db.execute(
            'UPDATE users SET role = ?, promoted_from = ? WHERE id = ?',
            [new_role, promotedFrom, id]
        );

        // Kirim notifikasi ke user
        const roleLabel = { warga: 'Warga', admin: 'Admin Petugas', superadmin: 'Super Admin' };
        const isPromote = ['warga', 'admin', 'superadmin'].indexOf(new_role) > ['warga', 'admin', 'superadmin'].indexOf(oldRole);
        await createNotification(io, {
            user_id: id,
            type: 'ROLE_CHANGED',
            reference_id: id,
            message: `Role akun Anda telah ${isPromote ? 'ditingkatkan' : 'diubah'} menjadi ${roleLabel[new_role]}.`
        });

        // Log Audit
        await recordAuditLog(requesterId, 'CHANGE_ROLE', `User: ${target.name} (#${id}) ${oldRole} → ${new_role}`, req.ip);

        return sendSuccess(res, `Role ${target.name} berhasil diubah menjadi ${new_role}`);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

const addAdmin = async (req, res) => {
    try {
        const { name, email, password, phone, role = 'admin' } = req.body;

        // Validasi role — hanya admin atau superadmin yang boleh didaftarkan lewat sini
        if (!['admin', 'superadmin'].includes(role)) {
            return sendError(res, 'Role tidak valid. Pilih admin atau superadmin.', 400);
        }

        const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) return sendError(res, 'Email sudah terdaftar', 400);

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Akun yang didaftarkan lewat form ini bukan "original" —
        // promoted_from di-set ke 'admin' agar bisa di-demote oleh superadmin original
        const promotedFrom = role === 'superadmin' ? 'admin' : null;

        await db.execute(
            'INSERT INTO users (name, email, password, phone, role, promoted_from, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, phone, role, promotedFrom, 'aktif']
        );

        // Log Audit
        const roleLabel = role === 'superadmin' ? 'Super Admin' : 'Admin Petugas';
        await recordAuditLog(req.user.id, `Tambah ${roleLabel} Baru`, `${roleLabel}: ${name} (${email})`, req.ip);

        return sendSuccess(res, `${roleLabel} baru berhasil ditambahkan`);
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const [users] = await db.execute('SELECT name FROM users WHERE id = ?', [id]);
        if (users.length === 0) return sendError(res, 'User tidak ditemukan', 404);

        await db.execute('DELETE FROM users WHERE id = ?', [id]);

        // Log Audit
        await recordAuditLog(req.user.id, 'Hapus Pengguna', `User: ${users[0].name} (#${id})`, req.ip);

        return sendSuccess(res, 'Pengguna berhasil dihapus secara permanen');
    } catch (error) {
        return sendError(res, error.message, 500);
    }
};

module.exports = {
    getGlobalStats,
    getAllUsers,
    toggleUserStatus,
    changeUserRole,
    addAdmin,
    deleteUser
};
