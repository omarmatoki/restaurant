// routes/restaurantRoutes.js
const express = require('express');
const router = express.Router();
const restaurantController = require('../controllers/restaurantController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// المسارات العامة
router.get('/', restaurantController.getAllRestaurants);
router.get('/nearby', restaurantController.getNearbyRestaurants);
router.get('/:id', restaurantController.getRestaurantById);

// المسارات المحمية
router.post('/',  restaurantController.createRestaurant);
router.put('/:id', authMiddleware, restaurantController.updateRestaurant);
router.delete('/:id', authMiddleware, adminMiddleware, restaurantController.deleteRestaurant);
router.patch('/:id/toggle-status', authMiddleware, restaurantController.toggleRestaurantStatus);
router.patch('/:id/approve', authMiddleware, adminMiddleware, restaurantController.approveRestaurant);

module.exports = router;