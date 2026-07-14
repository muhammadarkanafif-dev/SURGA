const express = require('express');
const router = express.Router();
const laporanController = require('../controllers/laporanController');
const { verifyToken, restrictTo } = require('../middlewares/authMiddleware');
const { single: uploadSingle } = require('../utils/upload');

router.get('/', laporanController.getSemuaLaporan);
router.get('/saya', verifyToken, laporanController.getLaporanSaya);
router.get('/:id', laporanController.getLaporanById);
router.post('/', verifyToken, uploadSingle('foto'), laporanController.buatLaporan);
router.delete('/:id', verifyToken, laporanController.deleteLaporan);

// Baru: Update Status (Admin/SuperAdmin only)
router.put('/:id/status', verifyToken, restrictTo('admin', 'superadmin'), laporanController.updateStatus);

// Baru: Laporkan Hoax (Warga only)
router.post('/:id/hoax', verifyToken, restrictTo('warga'), laporanController.markHoax);

// Komentar
router.post('/:id/komentar', verifyToken, laporanController.tambahKomentar);
router.delete('/komentar/:comment_id', verifyToken, laporanController.hapusKomentar);

module.exports = router;
