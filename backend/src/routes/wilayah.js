const express = require('express');
const router = express.Router();
const { getAllWilayah, addWilayah, editWilayah, toggleWilayahStatus, deleteWilayah } = require('../controllers/wilayahController');
const { verifyToken, restrictTo } = require('../middlewares/authMiddleware');

// PUBLIC: Siapapun bisa lihat RT/RW untuk kebutuhan form registrasi
router.get('/', getAllWilayah);

// PROTECTED: Hanya Super Admin yang bisa manage RT/RW
router.post('/', verifyToken, restrictTo('superadmin'), addWilayah);
router.put('/:id', verifyToken, restrictTo('superadmin'), editWilayah);
router.patch('/:id/status', verifyToken, restrictTo('superadmin'), toggleWilayahStatus);
router.delete('/:id', verifyToken, restrictTo('superadmin'), deleteWilayah);

module.exports = router;
