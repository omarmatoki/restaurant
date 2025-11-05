// routes/index.js
const express = require('express');
const router = express.Router();

// استيراد جميع المسارات
const userRoutes = require('./userRoutes');
const userAddressRoutes = require('./userAddressRoutes');
const restaurantRoutes = require('./restaurantRoutes');
const menuItemRoutes = require('./menuItemRoutes');
const driverRoutes = require('./driverRoutes');
const orderRoutes = require('./orderRoutes');
const ratingRoutes = require('./ratingRoutes');
const notificationRoutes = require('./notificationRoutes');
const adminRoutes = require('./adminRoutes');
const otpRoutes = require('./otpRoutes');

// تسجيل المسارات
router.use('/users', userRoutes);
router.use('/addresses', userAddressRoutes);
router.use('/restaurants', restaurantRoutes);
router.use('/menu-items', menuItemRoutes);
router.use('/drivers', driverRoutes);
router.use('/orders', orderRoutes);
router.use('/ratings', ratingRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admins', adminRoutes);
router.use('/otp', otpRoutes);

// مسار الصفحة الرئيسية للـ API
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'مرحباً بك في Food Delivery API',
    version: '1.0.0',
    endpoints: {
      users: '/api/users',
      addresses: '/api/addresses',
      restaurants: '/api/restaurants',
      menuItems: '/api/menu-items',
      drivers: '/api/drivers',
      orders: '/api/orders',
      ratings: '/api/ratings',
      notifications: '/api/notifications',
      admins: '/api/admins',
      otp: '/api/otp'
    }
  });
});

module.exports = router;