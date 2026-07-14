const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { single: uploadSingle } = require('../utils/upload');

router.post('/daftar', authController.daftar);
router.post('/login', authController.login);
router.post('/verify-otp', authController.verifikasiOTP);
router.put('/update-profile', verifyToken, uploadSingle('avatar'), authController.updateProfile);

module.exports = router;
