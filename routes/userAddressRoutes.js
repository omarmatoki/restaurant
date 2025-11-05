// routes/userAddressRoutes.js
const express = require('express');
const router = express.Router();
const userAddressController = require('../controllers/userAddressController');
const { authMiddleware } = require('../middleware/auth');

// جميع المسارات محمية
router.use(authMiddleware);

router.get('/user/:userId', userAddressController.getUserAddresses);
router.get('/:id', userAddressController.getAddressById);
router.post('/', userAddressController.createAddress);
router.put('/:id', userAddressController.updateAddress);
router.delete('/:id', userAddressController.deleteAddress);
router.patch('/:id/set-default', userAddressController.setDefaultAddress);

module.exports = router;