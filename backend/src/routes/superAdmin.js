const express = require('express');
const router = express.Router();
const superAdminController = require('../controllers/superAdminController');
const auditController = require('../controllers/auditController');
const { verifyToken, restrictTo } = require('../middlewares/authMiddleware');

// All routes here are restricted to Super Admin
router.use(verifyToken, restrictTo('superadmin'));

// Dashboard Stats
router.get('/stats', superAdminController.getGlobalStats);

// User Management
router.get('/users', superAdminController.getAllUsers);
router.post('/users/admin', superAdminController.addAdmin);
router.patch('/users/:id/status', superAdminController.toggleUserStatus);
router.patch('/users/:id/role', superAdminController.changeUserRole);
router.delete('/users/:id', superAdminController.deleteUser);

// Audit Logs
router.get('/audit', auditController.getAuditLogs);

module.exports = router;
