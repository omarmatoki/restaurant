// routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authMiddleware } = require('../middleware/auth');

// جميع المسارات محمية
router.use(authMiddleware);

router.get('/', orderController.getAllOrders);
router.get('/restaurant/:restaurant_id', orderController.getRestaurantOrders);
router.get('/:id', orderController.getOrderById);
router.get('/user/:userId', orderController.getUserOrders);
router.post('/', orderController.createOrder);
router.patch('/:id/status', orderController.updateOrderStatus);
router.patch('/:id/assign-driver', orderController.assignDriver);
router.patch('/:id/cancel', orderController.cancelOrder);

module.exports = router;