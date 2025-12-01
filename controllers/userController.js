// controllers/userController.js
const db = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { deleteOldImage } = require('../middleware/upload');

// الحصول على جميع المستخدمين
exports.getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    
    let whereClause = {};
    if (role) {
      whereClause.role = role;
    }

    const users = await db.User.findAll({
      where: whereClause,
      attributes: { exclude: ['password_hash'] },
      include: [
        {
          model: db.UserAddress,
          as: 'addresses'
        }
      ]
    });
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المستخدمين',
      error: error.message
    });
  }
};

// الحصول على مستخدم واحد
exports.getUserById = async (req, res) => {
  try {
    const user = await db.User.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] },
      include: [
        {
          model: db.UserAddress,
          as: 'addresses'
        },
        {
          model: db.Order,
          as: 'orders',
          limit: 10,
          order: [['created_at', 'DESC']]
        }
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المستخدم',
      error: error.message
    });
  }
};

// إنشاء مستخدم جديد (تسجيل)
exports.createUser = async (req, res) => {
  try {
    const { phone, email, full_name, username, password, role = 'customer' } = req.body;

    // التحقق من الأدوار المسموح بها للتسجيل العام
    const allowedRoles = ['customer', 'admin', 'driver'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'دور غير صالح. الأدوار المتاحة: customer, restaurant, driver'
      });
    }

    // التحقق من وجود المستخدم
    const existingUser = await db.User.findOne({
      where: {
        [db.Sequelize.Op.or]: [
          { phone },
          ...(username ? [{ username }] : [])
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.phone === phone ? 'رقم الهاتف مسجل مسبقاً' : 'اسم المستخدم مسجل مسبقاً'
      });
    }

    // تشفير كلمة المرور
    const password_hash = await bcrypt.hash(password, 10);

    // إعداد مسار الصورة إذا تم رفعها
    let profile_image = null;
    if (req.file) {
      profile_image = `/uploads/profiles/${req.file.filename}`;
    }

    const user = await db.User.create({
      phone,
      email,
      full_name,
      username,
      password_hash,
      role,
      profile_image
    });

    // إنشاء Token
    const token = jwt.sign(
      { 
        user_id: user.user_id, 
        phone: user.phone,
        role: user.role  // ⭐ مهم: إضافة role في Token
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المستخدم بنجاح',
      data: {
        user_id: user.user_id,
        phone: user.phone,
        full_name: user.full_name,
        username: user.username,
        email: user.email,
        role: user.role,  // ⭐ إرجاع الدور
        profile_image: user.profile_image
      },
      token
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء المستخدم',
      error: error.message
    });
  }
};

// تسجيل دخول المستخدم
exports.loginUser = async (req, res) => {
  try {
    const { phone, password, username } = req.body;

    // التحقق من الحقول المطلوبة
    if ((!phone && !username) || !password) {
      return res.status(400).json({
        success: false,
        message: 'يرجى إدخال رقم الهاتف أو اسم المستخدم وكلمة المرور'
      });
    }

    // البحث بالهاتف أو اسم المستخدم مع جلب بيانات المطعم
    const user = await db.User.findOne({ 
      where: phone ? { phone } : { username },
      include: [{
        model: db.Restaurant,
        as: 'restaurant',
        attributes: ['restaurant_id', 'restaurant_name', 'is_approved', 'is_open'],
        required: false
      }]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'بيانات الدخول غير صحيحة'
      });
    }

    // التحقق من كلمة المرور
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'بيانات الدخول غير صحيحة'
      });
    }

    // التحقق من حالة الحساب
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'حسابك غير مفعل. يرجى التواصل مع الإدارة'
      });
    }

    // تحديث آخر تسجيل دخول
    await user.update({ last_login: new Date() });

    // إنشاء payload للتوكن
    const tokenPayload = { 
      user_id: user.user_id, 
      phone: user.phone,
      role: user.role
    };

    // إضافة restaurant_id إذا كان المستخدم مطعم ولديه مطعم
    if (user.role === 'restaurant' && user.restaurant) {
      tokenPayload.restaurant_id = user.restaurant.restaurant_id;
    }

    // إنشاء التوكن
    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // إعداد بيانات الاستجابة
    const responseData = {
      user_id: user.user_id,
      phone: user.phone,
      full_name: user.full_name,
      username: user.username,
      email: user.email,
      role: user.role,
      profile_image: user.profile_image
    };

    // إضافة بيانات المطعم إذا وجدت
    if (user.restaurant) {
      responseData.restaurant = {
        restaurant_id: user.restaurant.restaurant_id,
        restaurant_name: user.restaurant.restaurant_name,
        is_approved: user.restaurant.is_approved,
        is_open: user.restaurant.is_open
      };
    }

    res.status(200).json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      data: responseData,
      token
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في تسجيل الدخول',
      error: error.message
    });
  }
};

// تحديث مستخدم
exports.updateUser = async (req, res) => {
  try {
    const { full_name, email, username } = req.body;

    const user = await db.User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    }

    // التحقق من الصلاحيات (المستخدم نفسه أو مسؤول)
    if (req.user.user_id !== user.user_id && !['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك صلاحية لتعديل هذا المستخدم'
      });
    }

    // التحقق من username إذا تم تعديله
    if (username && username !== user.username) {
      const existingUser = await db.User.findOne({ where: { username } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'اسم المستخدم موجود مسبقاً'
        });
      }
    }

    // معالجة الصورة الجديدة
    let profile_image = user.profile_image;
    if (req.file) {
      // حذف الصورة القديمة
      if (user.profile_image) {
        deleteOldImage(user.profile_image);
      }
      // حفظ مسار الصورة الجديدة
      profile_image = `/uploads/profiles/${req.file.filename}`;
    }

    await user.update({
      full_name: full_name || user.full_name,
      email: email || user.email,
      username: username || user.username,
      profile_image: profile_image
    });

    res.status(200).json({
      success: true,
      message: 'تم تحديث المستخدم بنجاح',
      data: {
        user_id: user.user_id,
        phone: user.phone,
        full_name: user.full_name,
        username: user.username,
        email: user.email,
        role: user.role,
        profile_image: user.profile_image
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث المستخدم',
      error: error.message
    });
  }
};

// حذف مستخدم
exports.deleteUser = async (req, res) => {
  try {
    const user = await db.User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    }

    // فقط المسؤولون يمكنهم حذف المستخدمين
    if (!['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك صلاحية لحذف المستخدمين'
      });
    }

    await user.destroy();

    res.status(200).json({
      success: true,
      message: 'تم حذف المستخدم بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف المستخدم',
      error: error.message
    });
  }
};

// تغيير حالة المستخدم (تفعيل/تعطيل)
exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await db.User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    }

    // فقط المسؤولون
    if (!['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك صلاحية لتغيير حالة المستخدمين'
      });
    }

    await user.update({ is_active: !user.is_active });

    res.status(200).json({
      success: true,
      message: `تم ${user.is_active ? 'تفعيل' : 'تعطيل'} المستخدم بنجاح`,
      data: {
        user_id: user.user_id,
        full_name: user.full_name,
        is_active: user.is_active
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تغيير حالة المستخدم',
      error: error.message
    });
  }
};

// تغيير دور المستخدم (للمسؤولين فقط)
exports.changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    
    // التحقق من الدور الجديد
    const allowedRoles = ['customer', 'restaurant', 'driver', 'admin'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'دور غير صالح'
      });
    }

    const user = await db.User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    }

    // فقط super_admin يمكنه تعيين admin
    if (role === 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'فقط المسؤول الرئيسي يمكنه تعيين مسؤولين'
      });
    }

    await user.update({ role });

    res.status(200).json({
      success: true,
      message: 'تم تغيير دور المستخدم بنجاح',
      data: {
        user_id: user.user_id,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تغيير دور المستخدم',
      error: error.message
    });
  }
};

// إنشاء مسؤول (للمسؤول الرئيسي فقط)
exports.createAdmin = async (req, res) => {
  try {
    const { username, password, full_name, email, phone } = req.body;

    // فقط super_admin يمكنه إنشاء مسؤولين
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'فقط المسؤول الرئيسي يمكنه إنشاء مسؤولين'
      });
    }

    // التحقق من وجود المستخدم
    const existingUser = await db.User.findOne({ 
      where: { 
        [db.Sequelize.Op.or]: [
          { phone },
          { username }
        ]
      } 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'رقم الهاتف أو اسم المستخدم مسجل مسبقاً'
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const admin = await db.User.create({
      username,
      password_hash,
      full_name,
      email,
      phone,
      role: 'admin'
    });

    res.status(201).json({
      success: true,
      message: 'تم إنشاء المسؤول بنجاح',
      data: {
        user_id: admin.user_id,
        username: admin.username,
        full_name: admin.full_name,
        role: admin.role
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