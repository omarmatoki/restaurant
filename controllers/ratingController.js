// controllers/ratingController.js
const db = require('../models');

// الحصول على جميع التقييمات
exports.getAllRatings = async (req, res) => {
  try {
    const { restaurant_id, driver_id, user_id } = req.query;
    
    let whereClause = {};
    if (restaurant_id) whereClause.restaurant_id = restaurant_id;
    if (driver_id) whereClause.driver_id = driver_id;
    if (user_id) whereClause.user_id = user_id;

    const ratings = await db.Rating.findAll({
      where: whereClause,
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['user_id', 'full_name', 'profile_image']
        },
        {
          model: db.Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name']
        },
        {
          model: db.Driver,
          as: 'driver',
          attributes: ['driver_id', 'full_name']
        },
        {
          model: db.Order,
          as: 'order',
          attributes: ['order_id', 'order_number']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: ratings.length,
      data: ratings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب التقييمات',
      error: error.message
    });
  }
};

// الحصول على تقييم واحد
exports.getRatingById = async (req, res) => {
  try {
    const rating = await db.Rating.findByPk(req.params.id, {
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['user_id', 'full_name', 'profile_image']
        },
        {
          model: db.Restaurant,
          as: 'restaurant'
        },
        {
          model: db.Driver,
          as: 'driver'
        },
        {
          model: db.Order,
          as: 'order'
        }
      ]
    });

    if (!rating) {
      return res.status(404).json({
        success: false,
        message: 'التقييم غير موجود'
      });
    }

    res.status(200).json({
      success: true,
      data: rating
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب التقييم',
      error: error.message
    });
  }
};

// إنشاء تقييم جديد
exports.createRating = async (req, res) => {
  const transaction = await db.sequelize.transaction();
  
  try {
    const {
      order_id,
      user_id,
      restaurant_id,
      driver_id,
      restaurant_rating,
      driver_rating,
      restaurant_comment,
      driver_comment
    } = req.body;

    // التحقق من الطلب
    const order = await db.Order.findByPk(order_id);
    if (!order) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    if (order.order_status !== 'delivered') {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'لا يمكن تقييم الطلب قبل اكتماله'
      });
    }

    // التحقق من وجود تقييم سابق
    const existingRating = await db.Rating.findOne({ where: { order_id } });
    if (existingRating) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'تم تقييم هذا الطلب مسبقاً'
      });
    }

    // إنشاء التقييم
    const rating = await db.Rating.create({
      order_id,
      user_id,
      restaurant_id,
      driver_id,
      restaurant_rating,
      driver_rating,
      restaurant_comment,
      driver_comment
    }, { transaction });

    // تحديث متوسط تقييم المطعم
    if (restaurant_rating) {
      const restaurantRatings = await db.Rating.findAll({
        where: { restaurant_id },
        attributes: [
          [db.sequelize.fn('AVG', db.sequelize.col('restaurant_rating')), 'avg'],
          [db.sequelize.fn('COUNT', db.sequelize.col('rating_id')), 'count']
        ],
        raw: true
      });

      await db.Restaurant.update({
        rating_average: parseFloat(restaurantRatings[0].avg).toFixed(2),
        total_ratings: restaurantRatings[0].count
      }, {
        where: { restaurant_id },
        transaction
      });
    }

    // تحديث متوسط تقييم السائق
    if (driver_rating && driver_id) {
      const driverRatings = await db.Rating.findAll({
        where: { driver_id },
        attributes: [
          [db.sequelize.fn('AVG', db.sequelize.col('driver_rating')), 'avg'],
          [db.sequelize.fn('COUNT', db.sequelize.col('rating_id')), 'count']
        ],
        raw: true
      });

      await db.Driver.update({
        rating_average: parseFloat(driverRatings[0].avg).toFixed(2),
        total_ratings: driverRatings[0].count
      }, {
        where: { driver_id },
        transaction
      });
    }

    await transaction.commit();

    res.status(201).json({
      success: true,
      message: 'تم إضافة التقييم بنجاح',
      data: rating
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({
      success: false,
      message: 'خطأ في إضافة التقييم',
      error: error.message
    });
  }
};

// تحديث تقييم
exports.updateRating = async (req, res) => {
  try {
    const rating = await db.Rating.findByPk(req.params.id);
    if (!rating) {
      return res.status(404).json({
        success: false,
        message: 'التقييم غير موجود'
      });
    }

    await rating.update(req.body);

    res.status(200).json({
      success: true,
      message: 'تم تحديث التقييم بنجاح',
      data: rating
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث التقييم',
      error: error.message
    });
  }
};

// حذف تقييم
exports.deleteRating = async (req, res) => {
  try {
    const rating = await db.Rating.findByPk(req.params.id);
    if (!rating) {
      return res.status(404).json({
        success: false,
        message: 'التقييم غير موجود'
      });
    }

    await rating.destroy();

    res.status(200).json({
      success: true,
      message: 'تم حذف التقييم بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف التقييم',
      error: error.message
    });
  }
};

// الحصول على تقييمات مطعم معين
exports.getRestaurantRatings = async (req, res) => {
  try {
    const ratings = await db.Rating.findAll({
      where: { restaurant_id: req.params.restaurantId },
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['user_id', 'full_name', 'profile_image']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: ratings.length,
      data: ratings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب التقييمات',
      error: error.message
    });
  }
};

// الحصول على تقييمات سائق معين
exports.getDriverRatings = async (req, res) => {
  try {
    const ratings = await db.Rating.findAll({
      where: { driver_id: req.params.driverId },
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['user_id', 'full_name', 'profile_image']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: ratings.length,
      data: ratings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب التقييمات',
      error: error.message
    });
  }
};