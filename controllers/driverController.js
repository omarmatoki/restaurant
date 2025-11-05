// controllers/driverController.js
const db = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// الحصول على جميع السائقين
exports.getAllDrivers = async (req, res) => {
  try {
    const { is_available, is_approved } = req.query;
    
    let whereClause = {};
    if (is_available !== undefined) whereClause.is_available = is_available === 'true';
    if (is_approved !== undefined) whereClause.is_approved = is_approved === 'true';

    const drivers = await db.Driver.findAll({
      where: whereClause,
      attributes: { exclude: ['password_hash'] },
      order: [['rating_average', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب السائقين',
      error: error.message
    });
  }
};

// الحصول على سائق واحد
exports.getDriverById = async (req, res) => {
  try {
    const driver = await db.Driver.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] },
      include: [
        {
          model: db.Order,
          as: 'orders',
          limit: 10,
          order: [['created_at', 'DESC']]
        },
        {
          model: db.Rating,
          as: 'ratings',
          limit: 10,
          order: [['created_at', 'DESC']]
        }
      ]
    });

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'السائق غير موجود'
      });
    }

    res.status(200).json({
      success: true,
      data: driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب السائق',
      error: error.message
    });
  }
};

// إنشاء سائق جديد
exports.createDriver = async (req, res) => {
  try {
    const {
      full_name,
      phone,
      email,
      password,
      vehicle_type,
      vehicle_number,
      license_number
    } = req.body;

    // التحقق من وجود السائق
    const existingDriver = await db.Driver.findOne({ where: { phone } });
    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: 'رقم الهاتف مسجل مسبقاً'
      });
    }

    // تشفير كلمة المرور
    const password_hash = await bcrypt.hash(password, 10);

    const driver = await db.Driver.create({
      full_name,
      phone,
      email,
      password_hash,
      vehicle_type,
      vehicle_number,
      license_number
    });

    const token = jwt.sign(
      { driver_id: driver.driver_id, phone: driver.phone },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      message: 'تم تسجيل السائق بنجاح',
      data: {
        driver_id: driver.driver_id,
        full_name: driver.full_name,
        phone: driver.phone
      },
      token
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تسجيل السائق',
      error: error.message
    });
  }
};

// تسجيل دخول السائق
exports.loginDriver = async (req, res) => {
  try {
    const { phone, password } = req.body;

    const driver = await db.Driver.findOne({ where: { phone } });
    if (!driver) {
      return res.status(401).json({
        success: false,
        message: 'رقم الهاتف أو كلمة المرور غير صحيحة'
      });
    }

    const isValidPassword = await bcrypt.compare(password, driver.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'رقم الهاتف أو كلمة المرور غير صحيحة'
      });
    }

    const token = jwt.sign(
      { driver_id: driver.driver_id, phone: driver.phone },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(200).json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      data: {
        driver_id: driver.driver_id,
        full_name: driver.full_name,
        phone: driver.phone,
        is_available: driver.is_available,
        is_approved: driver.is_approved
      },
      token
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تسجيل الدخول',
      error: error.message
    });
  }
};

// تحديث سائق
exports.updateDriver = async (req, res) => {
  try {
    const driver = await db.Driver.findByPk(req.params.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'السائق غير موجود'
      });
    }

    await driver.update(req.body);

    res.status(200).json({
      success: true,
      message: 'تم تحديث بيانات السائق بنجاح',
      data: driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث السائق',
      error: error.message
    });
  }
};

// حذف سائق
exports.deleteDriver = async (req, res) => {
  try {
    const driver = await db.Driver.findByPk(req.params.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'السائق غير موجود'
      });
    }

    await driver.destroy();

    res.status(200).json({
      success: true,
      message: 'تم حذف السائق بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف السائق',
      error: error.message
    });
  }
};

// تغيير حالة توفر السائق
exports.toggleDriverAvailability = async (req, res) => {
  try {
    const driver = await db.Driver.findByPk(req.params.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'السائق غير موجود'
      });
    }

    await driver.update({ is_available: !driver.is_available });

    res.status(200).json({
      success: true,
      message: `السائق الآن ${driver.is_available ? 'متاح' : 'غير متاح'}`,
      data: driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تغيير حالة السائق',
      error: error.message
    });
  }
};

// الموافقة على سائق
exports.approveDriver = async (req, res) => {
  try {
    const driver = await db.Driver.findByPk(req.params.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'السائق غير موجود'
      });
    }

    await driver.update({ is_approved: true });

    res.status(200).json({
      success: true,
      message: 'تمت الموافقة على السائق بنجاح',
      data: driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في الموافقة على السائق',
      error: error.message
    });
  }
};

// تحديث موقع السائق
exports.updateDriverLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    
    const driver = await db.Driver.findByPk(req.params.id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'السائق غير موجود'
      });
    }

    await driver.update({
      current_latitude: latitude,
      current_longitude: longitude,
      last_location_update: new Date()
    });

    res.status(200).json({
      success: true,
      message: 'تم تحديث موقع السائق بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث الموقع',
      error: error.message
    });
  }
};

// الحصول على السائقين المتاحين القريبين
exports.getNearbyDrivers = async (req, res) => {
  try {
    const { latitude, longitude, radius = 5 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: 'يرجى تحديد الموقع'
      });
    }

    const drivers = await db.sequelize.query(`
      SELECT *,
        (6371 * acos(cos(radians(${latitude})) 
        * cos(radians(current_latitude)) 
        * cos(radians(current_longitude) - radians(${longitude})) 
        + sin(radians(${latitude})) 
        * sin(radians(current_latitude)))) AS distance
      FROM drivers
      WHERE is_available = true AND is_approved = true
      HAVING distance < ${radius}
      ORDER BY distance
    `, {
      type: db.sequelize.QueryTypes.SELECT
    });

    res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في البحث عن السائقين',
      error: error.message
    });
  }
};