// controllers/userAddressController.js
const db = require('../models');

// الحصول على جميع عناوين المستخدم
exports.getUserAddresses = async (req, res) => {
  try {
    const addresses = await db.UserAddress.findAll({
      where: { user_id: req.params.userId },
      order: [['is_default', 'DESC'], ['created_at', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب العناوين',
      error: error.message
    });
  }
};

// الحصول على عنوان واحد
exports.getAddressById = async (req, res) => {
  try {
    const address = await db.UserAddress.findByPk(req.params.id, {
      include: [{
        model: db.User,
        as: 'user',
        attributes: ['user_id', 'full_name', 'phone']
      }]
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'العنوان غير موجود'
      });
    }

    res.status(200).json({
      success: true,
      data: address
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب العنوان',
      error: error.message
    });
  }
};

// إضافة عنوان جديد
exports.createAddress = async (req, res) => {
  const transaction = await db.sequelize.transaction();
  
  try {
    const {
      user_id,
      address_label,
      address_details,
      building_number,
      floor_number,
      additional_directions,
      latitude,
      longitude,
      is_default
    } = req.body;

    // إذا كان العنوان الجديد افتراضي، إلغاء الافتراضي من العناوين الأخرى
    if (is_default) {
      await db.UserAddress.update(
        { is_default: false },
        { 
          where: { user_id },
          transaction 
        }
      );
    }

    const address = await db.UserAddress.create({
      user_id,
      address_label,
      address_details,
      building_number,
      floor_number,
      additional_directions,
      latitude,
      longitude,
      is_default
    }, { transaction });

    await transaction.commit();

    res.status(201).json({
      success: true,
      message: 'تم إضافة العنوان بنجاح',
      data: address
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({
      success: false,
      message: 'خطأ في إضافة العنوان',
      error: error.message
    });
  }
};

// تحديث عنوان
exports.updateAddress = async (req, res) => {
  const transaction = await db.sequelize.transaction();
  
  try {
    const address = await db.UserAddress.findByPk(req.params.id);
    if (!address) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'العنوان غير موجود'
      });
    }

    // إذا تم تحديث العنوان ليصبح افتراضي
    if (req.body.is_default === true) {
      await db.UserAddress.update(
        { is_default: false },
        { 
          where: { 
            user_id: address.user_id,
            address_id: { [db.Sequelize.Op.ne]: address.address_id }
          },
          transaction 
        }
      );
    }

    await address.update(req.body, { transaction });
    await transaction.commit();

    res.status(200).json({
      success: true,
      message: 'تم تحديث العنوان بنجاح',
      data: address
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث العنوان',
      error: error.message
    });
  }
};

// حذف عنوان
exports.deleteAddress = async (req, res) => {
  try {
    const address = await db.UserAddress.findByPk(req.params.id);
    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'العنوان غير موجود'
      });
    }

    await address.destroy();

    res.status(200).json({
      success: true,
      message: 'تم حذف العنوان بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف العنوان',
      error: error.message
    });
  }
};

// تعيين عنوان كافتراضي
exports.setDefaultAddress = async (req, res) => {
  const transaction = await db.sequelize.transaction();
  
  try {
    const address = await db.UserAddress.findByPk(req.params.id);
    if (!address) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'العنوان غير موجود'
      });
    }

    // إلغاء الافتراضي من جميع العناوين الأخرى
    await db.UserAddress.update(
      { is_default: false },
      { 
        where: { user_id: address.user_id },
        transaction 
      }
    );

    // تعيين العنوان الحالي كافتراضي
    await address.update({ is_default: true }, { transaction });
    await transaction.commit();

    res.status(200).json({
      success: true,
      message: 'تم تعيين العنوان كافتراضي',
      data: address
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({
      success: false,
      message: 'خطأ في تعيين العنوان الافتراضي',
      error: error.message
    });
  }
};