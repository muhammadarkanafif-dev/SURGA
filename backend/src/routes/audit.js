const express = require('express');
const router = express.Router();
const auditController = require('../controllers/auditController');
const { verifyToken, restrictTo } = require('../middlewares/authMiddleware');

router.get('/', verifyToken, restrictTo('superadmin'), auditController.getAuditLogs);

module.exports = router;
