const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendSuccess, sendError } = require('../utils/responseHelper');

const daftar = async (req, res) => {
    try {
        const name = (req.body.name || '').trim();
        const email = (req.body.email || '').trim().toLowerCase();
        const phone = (req.body.phone || '').trim();
        const password = req.body.password || '';
        const nik = (req.body.nik || '').trim();
        const role = req.body.role || 'warga';

        if (!name || !email || !phone || !password || !nik) {
            return sendError(res, 'Semua kolom wajib diisi!', 400);
        }

        // Check if user already exists
        const [existingUser] = await db.execute(
            'SELECT * FROM users WHERE LOWER(email) = ? OR nik = ?',
            [email, nik]
        );

        if (existingUser.length > 0) {
            const user = existingUser[0];
            // Jika user sudah aktif, kasih error
            if (user.status === 'aktif') {
                return sendError(res, 'Email atau NIK sudah terdaftar dan aktif! Silakan login.', 400);
            } else {
                // Jika user masih non-aktif, hapus user dan OTP lama terlebih dahulu
                try {
                    await db.execute('DELETE FROM user_otps WHERE email = ?', [user.email]);
                    await db.execute('DELETE FROM users WHERE id = ?', [user.id]);
                } catch (deleteErr) {
                    console.log('Error cleaning up old user:', deleteErr.message);
                    // Lanjutkan saja, tidak masalah jika gagal menghapus
                }
            }
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user without rw, rt, address
        const [result] = await db.execute(
            'INSERT INTO users (name, email, phone, password, nik, role, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, email, phone, hashedPassword, nik, role, 'non-aktif']
        );

        // Generate 6-digit OTP
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now

        await db.execute(
            'INSERT INTO user_otps (email, otp, expires_at) VALUES (?, ?, ?)',
            [email, otpCode, expiresAt]
        );

        // Return success without OTP for security
        return sendSuccess(res, 'Pendaftaran berhasil! Silakan cek email Anda untuk kode verifikasi.', {
            id: result.insertId,
            email
        }, 201);
    } catch (error) {
        console.error('Error in daftar:', error);
        const msg = error.message
            ? `Terjadi kesalahan: ${error.message}`
            : 'Gagal terhubung ke database. Pastikan MySQL (Laragon) sudah running.';
        return sendError(res, msg, 500);
    }
};

const login = async (req, res) => {
    try {
        const email = (req.body.email || '').trim().toLowerCase();
        const password = req.body.password || '';

        if (!email || !password) {
            return sendError(res, 'Email dan password wajib diisi!', 400);
        }

        // Find user
        const [users] = await db.execute('SELECT * FROM users WHERE LOWER(email) = ?', [email]);
        if (users.length === 0) {
            return sendError(res, 'Email atau password salah!', 401);
        }

        const user = users[0];

        // Check if account is active
        if (user.status !== 'aktif') {
            return sendError(res, 'Akun Anda tidak aktif atau telah diblokir. Hubungi administrator.', 403);
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return sendError(res, 'Email atau password salah!', 401);
        }

        // Generate token
        const token = jwt.sign(
            { id: user.id, role: user.role, active_view: user.role },
            process.env.JWT_SECRET || 'super_secret_surga_suarawarga_key_2026',
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        // Remove password from response
        delete user.password;

        return sendSuccess(res, 'Login berhasil!', {
            token,
            user
        });
    } catch (error) {
        console.error('Login error:', error);
        const msg = error.message || 'Gagal terhubung ke database. Pastikan MySQL (Laragon) sudah running.';
        return sendError(res, msg, 500);
    }
};

const verifikasiOTP = async (req, res) => {
    try {
        const email = (req.body.email || '').trim().toLowerCase();
        const otp = (req.body.otp || '').trim();
        const { rw, rt, address } = req.body;

        if (!email || !otp) {
            return sendError(res, 'Email dan OTP diperlukan!', 400);
        }

        // Check if OTP exists and is valid
        const [otps] = await db.execute(
            'SELECT * FROM user_otps WHERE email = ? AND otp = ? AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1',
            [email, otp]
        );

        if (otps.length === 0) {
            return sendError(res, 'Kode OTP tidak valid atau sudah kadaluarsa!', 400);
        }

        // Update user status and data
        const [updateResult] = await db.execute(
            'UPDATE users SET status = ?, rw = ?, rt = ?, address = ? WHERE email = ?',
            ['aktif', rw || null, rt || null, address || null, email]
        );

        if (updateResult.affectedRows === 0) {
            return sendError(res, 'User tidak ditemukan!', 404);
        }

        // Delete used OTP
        await db.execute('DELETE FROM user_otps WHERE email = ?', [email]);

        return sendSuccess(res, 'Verifikasi email berhasil! Akun Anda sudah aktif dan bisa digunakan untuk login.');
    } catch (error) {
        console.error('Verify OTP error:', error);
        const msg = error.message || 'Gagal terhubung ke database. Pastikan MySQL (Laragon) sudah running.';
        return sendError(res, msg, 500);
    }
};

const updateProfile = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { name, password } = req.body;
        const avatar = req.file ? req.file.filename : null;

        const updates = [];
        const values = [];

        if (name) {
            updates.push('name = ?');
            values.push(name);
        }

        if (password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            updates.push('password = ?');
            values.push(hashedPassword);
        }

        if (avatar) {
            updates.push('avatar = ?');
            values.push(avatar);
        }

        if (updates.length === 0) {
            return sendError(res, 'Tidak ada data yang diubah', 400);
        }

        values.push(user_id);
        const [result] = await db.execute(
            `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
            values
        );

        if (result.affectedRows === 0) {
            return sendError(res, 'User tidak ditemukan', 404);
        }

        // Ambil data user terupdate (tanpa password)
        const [updatedUsers] = await db.execute('SELECT id, name, email, role, phone, nik, status, rw, rt, address, avatar FROM users WHERE id = ?', [user_id]);

        return sendSuccess(res, 'Profil berhasil diperbarui!', updatedUsers[0]);
    } catch (error) {
        console.error('Error in updateProfile:', error);
        return sendError(res, 'Terjadi kesalahan: ' + error.message, 500);
    }
};

module.exports = {
    daftar,
    login,
    verifikasiOTP,
    updateProfile
};
