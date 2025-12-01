// controllers/restaurantController.js
const db = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// الحصول على جميع المطاعم
exports.getAllRestaurants = async (req, res) => {
  try {
    const { is_open, is_approved, search } = req.query;
    
    let whereClause = {};
    if (is_open !== undefined) whereClause.is_open = is_open === 'true';
    if (is_approved !== undefined) whereClause.is_approved = is_approved === 'true';
    if (search) {
      whereClause.restaurant_name = { [Op.like]: `%${search}%` };
    }

    const restaurants = await db.Restaurant.findAll({
      where: whereClause,
      include: [
        {
          model: db.MenuItem,
          as: 'menuItems',
          where: { is_available: true },
          required: false
        }
      ],
      order: [['rating_average', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المطاعم',
      error: error.message
    });
  }
};

// الحصول على مطعم واحد
exports.getRestaurantById = async (req, res) => {
  try {
    const restaurant = await db.Restaurant.findByPk(req.params.id, {
      include: [
        {
          model: db.MenuItem,
          as: 'menuItems'
        },
        {
          model: db.Rating,
          as: 'ratings',
          limit: 10,
          order: [['created_at', 'DESC']],
          include: [
            {
              model: db.User,
              as: 'user',
              attributes: ['full_name', 'profile_image']
            }
          ]
        }
      ]
    });

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'المطعم غير موجود'
      });
    }

    res.status(200).json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المطعم',
      error: error.message
    });
  }
};

// إنشاء مطعم جديد
exports.createRestaurant = async (req, res) => {
  // استخدام transaction لضمان إما حفظ كل البيانات أو عدم حفظ أي شيء
  const transaction = await db.sequelize.transaction();
  
  try {
    const {
      // بيانات المستخدم
      phone,
      email,
      full_name,
      username,
      password,
      
      // بيانات المطعم
      restaurant_name,
      owner_name,
      address,
      latitude,
      longitude,
      opening_time,
      closing_time,
      minimum_order
    } = req.body;

    // التحقق من الحقول المطلوبة
    if (!phone || !password || !restaurant_name || !owner_name) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'الحقول المطلوبة: phone, password, restaurant_name, owner_name'
      });
    }

    // التحقق من وجود المستخدم
    const existingUser = await db.User.findOne({ 
      where: { 
        [db.Sequelize.Op.or]: [
          { phone },
          ...(username ? [{ username }] : []),
          ...(email ? [{ email }] : [])
        ]
      },
      transaction
    });

    if (existingUser) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: existingUser.phone === phone 
          ? 'رقم الهاتف مسجل مسبقاً' 
          : existingUser.email === email 
            ? 'البريد الإلكتروني مسجل مسبقاً'
            : 'اسم المستخدم مسجل مسبقاً'
      });
    }

    // تشفير كلمة المرور
    const password_hash = await bcrypt.hash(password, 10);

    // إنشاء المستخدم بدور restaurant
    const user = await db.User.create({
      phone,
      email,
      full_name,
      username,
      password_hash,
      role: 'restaurant'  // تعيين الدور كمطعم تلقائياً
    }, { transaction });

    // إنشاء المطعم وربطه بالمستخدم
    const restaurant = await db.Restaurant.create({
      user_id: user.user_id,  // ربط المطعم بالمستخدم
      restaurant_name,
      owner_name,
      phone,  // استخدام نفس رقم هاتف المستخدم
      email,  // استخدام نفس بريد المستخدم
      address,
      latitude,
      longitude,
      opening_time,
      closing_time,
      minimum_order: minimum_order || 0
    }, { transaction });

    // إنشاء Token
    const token = jwt.sign(
      { 
        user_id: user.user_id, 
        phone: user.phone,
        role: user.role,
        restaurant_id: restaurant.restaurant_id  // إضافة معرف المطعم للتوكن
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // تأكيد التغييرات
    await transaction.commit();

    res.status(201).json({
      success: true,
      message: 'تم إنشاء حساب المطعم بنجاح',
      data: {
        user: {
          user_id: user.user_id,
          phone: user.phone,
          full_name: user.full_name,
          username: user.username,
          email: user.email,
          role: user.role
        },
        restaurant: {
          restaurant_id: restaurant.restaurant_id,
          restaurant_name: restaurant.restaurant_name,
          owner_name: restaurant.owner_name,
          address: restaurant.address,
          opening_time: restaurant.opening_time,
          closing_time: restaurant.closing_time,
          minimum_order: restaurant.minimum_order
        }
      },
      token
    });
  } catch (error) {
    // التراجع عن جميع التغييرات في حالة حدوث خطأ
    await transaction.rollback();
    
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء حساب المطعم',
      error: error.message
    });
  }
};

// تحديث مطعم
exports.updateRestaurant = async (req, res) => {
  try {
    const restaurant = await db.Restaurant.findByPk(req.params.id);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'المطعم غير موجود'
      });
    }

    await restaurant.update(req.body);

    res.status(200).json({
      success: true,
      message: 'تم تحديث المطعم بنجاح',
      data: restaurant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث المطعم',
      error: error.message
    });
  }
};

// حذف مطعم
exports.deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await db.Restaurant.findByPk(req.params.id);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'المطعم غير موجود'
      });
    }

    await restaurant.destroy();

    res.status(200).json({
      success: true,
      message: 'تم حذف المطعم بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف المطعم',
      error: error.message
    });
  }
};

// تغيير حالة المطعم (مفتوح/مغلق)
exports.toggleRestaurantStatus = async (req, res) => {
  try {
    const restaurant = await db.Restaurant.findByPk(req.params.id);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'المطعم غير موجود'
      });
    }

    await restaurant.update({ is_open: !restaurant.is_open });

    res.status(200).json({
      success: true,
      message: `المطعم الآن ${restaurant.is_open ? 'مفتوح' : 'مغلق'}`,
      data: restaurant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تغيير حالة المطعم',
      error: error.message
    });
  }
};

// الموافقة على مطعم
exports.approveRestaurant = async (req, res) => {
  try {
    const restaurant = await db.Restaurant.findByPk(req.params.id);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'المطعم غير موجود'
      });
    }

    await restaurant.update({ is_approved: true });

    res.status(200).json({
      success: true,
      message: 'تمت الموافقة على المطعم بنجاح',
      data: restaurant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في الموافقة على المطعم',
      error: error.message
    });
  }
};

// البحث عن المطاعم القريبة
exports.getNearbyRestaurants = async (req, res) => {
  try {
    const { latitude, longitude, radius = 5 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'يرجى تحديد الموقع'
      });
    }

    // حساب المسافة باستخدام Haversine formula
    const restaurants = await db.sequelize.query(`
      SELECT *,
        (6371 * acos(cos(radians(${latitude}))
        * cos(radians(latitude))
        * cos(radians(longitude) - radians(${longitude}))
        + sin(radians(${latitude}))
        * sin(radians(latitude)))) AS distance
      FROM restaurants
      WHERE is_open = true AND is_approved = true
      HAVING distance < ${radius}
      ORDER BY distance
    `, {
      type: db.sequelize.QueryTypes.SELECT
    });

    // تحويل is_open و is_approved من integer إلى boolean
    const formattedRestaurants = restaurants.map(restaurant => ({
      ...restaurant,
      is_open: Boolean(restaurant.is_open),
      is_approved: Boolean(restaurant.is_approved)
    }));

    res.status(200).json({
      success: true,
      count: formattedRestaurants.length,
      data: formattedRestaurants
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في البحث عن المطاعم القريبة',
      error: error.message
    });
  }
};