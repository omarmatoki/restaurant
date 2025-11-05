// controllers/menuItemController.js
const db = require('../models');

// الحصول على جميع عناصر القائمة
exports.getAllMenuItems = async (req, res) => {
  try {
    const { restaurant_id, is_available } = req.query;
    
    let whereClause = {};
    if (restaurant_id) whereClause.restaurant_id = restaurant_id;
    if (is_available !== undefined) whereClause.is_available = is_available === 'true';

    const menuItems = await db.MenuItem.findAll({
      where: whereClause,
      include: [
        {
          model: db.Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'logo_url']
        }
      ]
    });

    res.status(200).json({
      success: true,
      count: menuItems.length,
      data: menuItems
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب عناصر القائمة',
      error: error.message
    });
  }
};

// الحصول على عنصر واحد من القائمة
exports.getMenuItemById = async (req, res) => {
  try {
    const menuItem = await db.MenuItem.findByPk(req.params.id, {
      include: [
        {
          model: db.Restaurant,
          as: 'restaurant'
        }
      ]
    });

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'العنصر غير موجود'
      });
    }

    res.status(200).json({
      success: true,
      data: menuItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب العنصر',
      error: error.message
    });
  }
};

// إنشاء عنصر جديد في القائمة
exports.createMenuItem = async (req, res) => {
  try {
    const {
      restaurant_id,
      item_name,
      description,
      price,
      image_url,
      preparation_time
    } = req.body;

    // التحقق من وجود المطعم
    const restaurant = await db.Restaurant.findByPk(restaurant_id);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'المطعم غير موجود'
      });
    }

    const menuItem = await db.MenuItem.create({
      restaurant_id,
      item_name,
      description,
      price,
      image_url,
      preparation_time
    });

    res.status(201).json({
      success: true,
      message: 'تم إضافة العنصر بنجاح',
      data: menuItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إضافة العنصر',
      error: error.message
    });
  }
};

// تحديث عنصر في القائمة
exports.updateMenuItem = async (req, res) => {
  try {
    const menuItem = await db.MenuItem.findByPk(req.params.id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'العنصر غير موجود'
      });
    }

    await menuItem.update(req.body);

    res.status(200).json({
      success: true,
      message: 'تم تحديث العنصر بنجاح',
      data: menuItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث العنصر',
      error: error.message
    });
  }
};

// حذف عنصر من القائمة
exports.deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await db.MenuItem.findByPk(req.params.id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'العنصر غير موجود'
      });
    }

    await menuItem.destroy();

    res.status(200).json({
      success: true,
      message: 'تم حذف العنصر بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف العنصر',
      error: error.message
    });
  }
};

// تغيير حالة توفر العنصر
exports.toggleMenuItemAvailability = async (req, res) => {
  try {
    const menuItem = await db.MenuItem.findByPk(req.params.id);
    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'العنصر غير موجود'
      });
    }

    await menuItem.update({ is_available: !menuItem.is_available });

    res.status(200).json({
      success: true,
      message: `العنصر الآن ${menuItem.is_available ? 'متوفر' : 'غير متوفر'}`,
      data: menuItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تغيير حالة العنصر',
      error: error.message
    });
  }
};

// الحصول على عناصر القائمة لمطعم معين
exports.getRestaurantMenuItems = async (req, res) => {
  try {
    const menuItems = await db.MenuItem.findAll({
      where: { 
        restaurant_id: req.params.restaurantId,
        is_available: true
      },
      order: [['item_name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: menuItems.length,
      data: menuItems
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب عناصر القائمة',
      error: error.message
    });
  }
};