// controllers/adminController.js
const db = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// تسجيل دخول المسؤول
exports.loginAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;

    const admin = await db.Admin.findOne({ where: { username } });
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'اسم المستخدم أو كلمة المرور غير صحيحة'
      });
    }

    if (!admin.is_active) {
      return res.status(403).json({
        success: false,
        message: 'حسابك غير مفعل'
      });
    }

    const isValidPassword = await bcrypt.compare(password, admin.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'اسم المستخدم أو كلمة المرور غير صحيحة'
      });
    }

    await admin.update({ last_login: new Date() });

    const token = jwt.sign(
      { admin_id: admin.admin_id, username: admin.username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(200).json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      data: {
        admin_id: admin.admin_id,
        username: admin.username,
        full_name: admin.full_name,
        email: admin.email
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

// إنشاء مسؤول جديد
exports.createAdmin = async (req, res) => {
  try {
    const { username, password, full_name, email, phone } = req.body;

    // التحقق من وجود المسؤول
    const existingAdmin = await db.Admin.findOne({
      where: {
        [db.Sequelize.Op.or]: [{ username }, { email }]
      }
    });

    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'اسم المستخدم أو البريد الإلكتروني مسجل مسبقاً'
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const admin = await db.Admin.create({
      username,
      password_hash,
      full_name,
      email,
      phone
    });

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المسؤول بنجاح',
      data: {
        admin_id: admin.admin_id,
        username: admin.username,
        full_name: admin.full_name,
        email: admin.email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء المسؤول',
      error: error.message
    });
  }
};

// الحصول على جميع المسؤولين
exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await db.Admin.findAll({
      attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: admins.length,
      data: admins
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المسؤولين',
      error: error.message
    });
  }
};

// الحصول على مسؤول واحد
exports.getAdminById = async (req, res) => {
  try {
    const admin = await db.Admin.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] }
    });

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'المسؤول غير موجود'
      });
    }

    res.status(200).json({
      success: true,
      data: admin
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المسؤول',
      error: error.message
    });
  }
};

// تحديث مسؤول
exports.updateAdmin = async (req, res) => {
  try {
    const admin = await db.Admin.findByPk(req.params.id);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'المسؤول غير موجود'
      });
    }

    const { password, ...otherData } = req.body;

    // إذا تم إرسال كلمة مرور جديدة
    if (password) {
      otherData.password_hash = await bcrypt.hash(password, 10);
    }

    await admin.update(otherData);

    res.status(200).json({
      success: true,
      message: 'تم تحديث المسؤول بنجاح',
      data: {
        admin_id: admin.admin_id,
        username: admin.username,
        full_name: admin.full_name,
        email: admin.email
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث المسؤول',
      error: error.message
    });
  }
};

// حذف مسؤول
exports.deleteAdmin = async (req, res) => {
  try {
    const admin = await db.Admin.findByPk(req.params.id);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'المسؤول غير موجود'
      });
    }

    await admin.destroy();

    res.status(200).json({
      success: true,
      message: 'تم حذف المسؤول بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف المسؤول',
      error: error.message
    });
  }
};

// تغيير حالة المسؤول
exports.toggleAdminStatus = async (req, res) => {
  try {
    const admin = await db.Admin.findByPk(req.params.id);
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'المسؤول غير موجود'
      });
    }

    await admin.update({ is_active: !admin.is_active });

    res.status(200).json({
      success: true,
      message: `تم ${admin.is_active ? 'تفعيل' : 'تعطيل'} المسؤول بنجاح`,
      data: admin
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تغيير حالة المسؤول',
      error: error.message
    });
  }
};

// لوحة التحكم - إحصائيات عامة
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await db.User.count();
    const totalRestaurants = await db.Restaurant.count();
    const totalDrivers = await db.Driver.count();
    const totalOrders = await db.Order.count();
    
    const pendingOrders = await db.Order.count({
      where: { order_status: 'pending' }
    });
    
    const activeOrders = await db.Order.count({
      where: { 
        order_status: {
          [db.Sequelize.Op.in]: ['accepted', 'preparing', 'ready', 'picked_up']
        }
      }
    });

    const deliveredOrders = await db.Order.count({
      where: { order_status: 'delivered' }
    });

    const cancelledOrders = await db.Order.count({
      where: { order_status: 'cancelled' }
    });

    const totalRevenue = await db.Order.sum('total_amount', {
      where: { order_status: 'delivered' }
    });

    const availableDrivers = await db.Driver.count({
      where: { is_available: true, is_approved: true }
    });

    const openRestaurants = await db.Restaurant.count({
      where: { is_open: true, is_approved: true }
    });

    // آخر الطلبات
    const recentOrders = await db.Order.findAll({
      limit: 10,
      order: [['created_at', 'DESC']],
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['full_name', 'phone']
        },
        {
          model: db.Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_name']
        }
      ]
    });

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers
        },
        restaurants: {
          total: totalRestaurants,
          open: openRestaurants
        },
        drivers: {
          total: totalDrivers,
          available: availableDrivers
        },
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          active: activeOrders,
          delivered: deliveredOrders,
          cancelled: cancelledOrders
        },
        revenue: {
          total: totalRevenue || 0
        },
        recentOrders
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الإحصائيات',
      error: error.message
    });
  }
};