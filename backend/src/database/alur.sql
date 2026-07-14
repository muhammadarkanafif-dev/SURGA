-- ==========================================================
-- 📝 ALUR LOGIK & SISTEM SURGA (Suara Warga) 📝
-- ==========================================================

/* 
1. ALUR PENDAFTARAN & AUTENTIKASI:
   - Warga mendaftar dengan NIK (16 digit), Nama, Email, HP, dan Password.
   - NIK dan Email harus unik.
   - Password dienkripsi menggunakan Bcrypt sebelum disimpan.
   - Role default adalah 'warga'. Role 'admin' dan 'superadmin' didaftarkan secara manual (seeding).

2. ALUR PELAPORAN (PENGADUAN):
   - Warga yang sudah login dapat membuat laporan.
   - Laporan wajib memiliki: Judul, Kategori (Enum), Deskripsi, dan Koordinat Lokasi.
   - Laporan dapat menyertakan foto (disimpan di /uploads).
   - Status awal laporan adalah 'menunggu'.

3. ALUR VERIFIKASI & STATUS:
   - Petugas (Admin) melihat daftar seluruh laporan.
   - Admin dapat merubah status: 'menunggu' -> 'diproses' -> 'selesai' atau 'ditolak'.
   - Setiap perubahan status dicatat dalam 'audit_logs'.

4. FITUR HOAX TRACKING (ANTI-HOAX):
   - Warga lain dapat menandai suatu laporan sebagai 'Hoax'.
   - 1 Warga hanya bisa melapor hoax 1 kali per laporan (Unique Key di laporan_hoax).
   - Jika laporan telah dilaporkan sebagai hoax oleh minimal 3 warga, status laporan otomatis berubah menjadi 'hoax'.

5. FITUR DISKUSI (KOMENTAR):
   - Setiap laporan memiliki kolom komentar publik.
   - Warga dan Admin dapat berdiskusi di sana.
   - Admin/SuperAdmin memiliki label khusus "Petugas" di komentar.

6. ALUR AUDIT LOG (KEAMANAN):
   - Setiap tindakan kritikal (Ganti Status, Hapus Laporan, Ganti Config) dicatat.
   - Audit Log mencatat: Siapa (User ID), Apa (Aksi), Kapan (Timestamp), Dimana (IP Address), dan Detail teknis.
   - Hanya SuperAdmin yang memiliki akses ke halaman Audit Log.

7. KONFIGURASI SISTEM:
   - SuperAdmin dapat merubah Identitas RW (Nama, Kontak, Email) yang akan tampil secara global.
*/
