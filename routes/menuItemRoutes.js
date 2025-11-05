// routes/menuItemRoutes.js
const express = require('express');
const router = express.Router();
const menuItemController = require('../controllers/menuItemController');
const { authMiddleware } = require('../middleware/auth');

// المسارات العامة
router.get('/', menuItemController.getAllMenuItems);
router.get('/:id', menuItemController.getMenuItemById);
router.get('/restaurant/:restaurantId', menuItemController.getRestaurantMenuItems);

// المسارات المحمية
router.post('/', authMiddleware, menuItemController.createMenuItem);
router.put('/:id', authMiddleware, menuItemController.updateMenuItem);
router.delete('/:id', authMiddleware, menuItemController.deleteMenuItem);
router.patch('/:id/toggle-availability', authMiddleware, menuItemController.toggleMenuItemAvailability);

module.exports = router;