// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, adminMiddleware, checkRole, ownerMiddleware } = require('../middleware/auth');
const { uploadProfileImageWithError } = require('../middleware/upload');

// ============================================
// المسارات العامة (بدون مصادقة)
// ============================================

// تسجيل مستخدم جديد (customer, restaurant, driver)
router.post('/register', uploadProfileImageWithError, userController.createUser);

// تسجيل دخول
router.post('/login', userController.loginUser);

// ============================================
// المسارات المحمية (تحتاج مصادقة)
// ============================================

// الحصول على جميع المستخدمين (للمسؤولين فقط)
router.get('/', authMiddleware, adminMiddleware, userController.getAllUsers);

// الحصول على مستخدم واحد (المستخدم نفسه أو المسؤول)
router.get('/:id', authMiddleware, userController.getUserById);

// تحديث مستخدم (المستخدم نفسه أو المسؤول)
router.put('/:id', authMiddleware, uploadProfileImageWithError, userController.updateUser);

// حذف مستخدم (للمسؤولين فقط)
router.delete('/:id', authMiddleware, adminMiddleware, userController.deleteUser);

// تغيير حالة المستخدم (للمسؤولين فقط)
router.patch('/:id/toggle-status', authMiddleware, adminMiddleware, userController.toggleUserStatus);

// ============================================
// مسارات إدارة الأدوار (للمسؤولين)
// ============================================

// تغيير دور المستخدم (للمسؤولين)
router.patch('/:id/change-role', authMiddleware, adminMiddleware, userController.changeUserRole);

// إنشاء مسؤول (للمسؤول الرئيسي فقط)
router.post('/admin/create', authMiddleware, checkRole('super_admin'), userController.createAdmin);

module.exports = router;