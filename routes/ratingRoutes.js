// routes/ratingRoutes.js
const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const { authMiddleware } = require('../middleware/auth');

// المسارات العامة
router.get('/restaurant/:restaurantId', ratingController.getRestaurantRatings);
router.get('/driver/:driverId', ratingController.getDriverRatings);

// المسارات المحمية
router.get('/', authMiddleware, ratingController.getAllRatings);
router.get('/:id', authMiddleware, ratingController.getRatingById);
router.post('/', authMiddleware, ratingController.createRating);
router.put('/:id', authMiddleware, ratingController.updateRating);
router.delete('/:id', authMiddleware, ratingController.deleteRating);

module.exports = router;