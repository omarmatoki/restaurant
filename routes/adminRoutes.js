// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// المسارات العامة
router.post('/login', adminController.loginAdmin);

// المسارات المحمية (للمسؤولين فقط)
router.use(authMiddleware, adminMiddleware);

router.get('/', adminController.getAllAdmins);
router.get('/dashboard-stats', adminController.getDashboardStats);
router.get('/:id', adminController.getAdminById);
router.post('/', adminController.createAdmin);
router.put('/:id', adminController.updateAdmin);
router.delete('/:id', adminController.deleteAdmin);
router.patch('/:id/toggle-status', adminController.toggleAdminStatus);

module.exports = router;