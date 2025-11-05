// routes/driverRoutes.js
const express = require('express');
const router = express.Router();
const driverController = require('../controllers/driverController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// المسارات العامة
router.post('/register', driverController.createDriver);
router.post('/login', driverController.loginDriver);
router.get('/nearby', driverController.getNearbyDrivers);

// المسارات المحمية
router.get('/', authMiddleware, driverController.getAllDrivers);
router.get('/:id', authMiddleware, driverController.getDriverById);
router.put('/:id', authMiddleware, driverController.updateDriver);
router.delete('/:id', authMiddleware, adminMiddleware, driverController.deleteDriver);
router.patch('/:id/toggle-availability', authMiddleware, driverController.toggleDriverAvailability);
router.patch('/:id/approve', authMiddleware, adminMiddleware, driverController.approveDriver);
router.patch('/:id/location', authMiddleware, driverController.updateDriverLocation);

module.exports = router;