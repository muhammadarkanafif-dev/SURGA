const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { verifyToken, restrictTo } = require('../middlewares/authMiddleware');

router.get('/', settingsController.getSettings);
router.patch('/', verifyToken, restrictTo('superadmin'), settingsController.updateSettings);

module.exports = router;
