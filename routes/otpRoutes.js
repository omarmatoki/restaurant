// routes/otpRoutes.js
const express = require('express');
const router = express.Router();
const otpController = require('../controllers/otpController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// المسارات العامة
router.post('/generate', otpController.generateOTP);
router.post('/verify', otpController.verifyOTP);
router.post('/resend', otpController.resendOTP);

// المسارات المحمية (للمسؤولين فقط)
router.delete('/cleanup', authMiddleware, adminMiddleware, otpController.cleanupExpiredOTPs);

module.exports = router;