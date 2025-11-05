// middleware/auth.js
const jwt = require('jsonwebtoken');

// التحقق من المصادقة
exports.authMiddleware = (req, res, next) => {
  try {
    // الحصول على Token من الـ Header
    const token = req.headers.authorization?.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'يرجى تسجيل الدخول للوصول إلى هذا المورد'
      });
    }

    // التحقق من صحة Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'رمز المصادقة غير صالح',
      error: error.message
    });
  }
};

// التحقق من صلاحيات المسؤول
exports.adminMiddleware = (req, res, next) => {
  try {
    // التحقق من وجود role في req.user
    if (!req.user || !req.user.role) {
      return res.status(403).json({
        success: false,
        message: 'لا يمكن التحقق من الصلاحيات'
      });
    }

    // السماح للمسؤول والمسؤول الرئيسي فقط
    if (!['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك صلاحية للوصول إلى هذا المورد'
      });
    }
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'خطأ في التحقق من الصلاحيات',
      error: error.message
    });
  }
};

// التحقق من صلاحيات المطعم
exports.restaurantMiddleware = (req, res, next) => {
  try {
    if (!req.user || !req.user.role) {
      return res.status(403).json({
        success: false,
        message: 'لا يمكن التحقق من الصلاحيات'
      });
    }

    // السماح للمطعم والمسؤولين
    if (!['restaurant', 'admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك صلاحية للوصول إلى هذا المورد'
      });
    }
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'خطأ في التحقق من الصلاحيات',
      error: error.message
    });
  }
};

// التحقق من صلاحيات السائق
exports.driverMiddleware = (req, res, next) => {
  try {
    if (!req.user || !req.user.role) {
      return res.status(403).json({
        success: false,
        message: 'لا يمكن التحقق من الصلاحيات'
      });
    }

    // السماح للسائق والمسؤولين
    if (!['driver', 'admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك صلاحية للوصول إلى هذا المورد'
      });
    }
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'خطأ في التحقق من الصلاحيات',
      error: error.message
    });
  }
};

// التحقق من صلاحيات العميل
exports.customerMiddleware = (req, res, next) => {
  try {
    if (!req.user || !req.user.role) {
      return res.status(403).json({
        success: false,
        message: 'لا يمكن التحقق من الصلاحيات'
      });
    }

    // السماح للعملاء والمسؤولين
    if (!['customer', 'admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'ليس لديك صلاحية للوصول إلى هذا المورد'
      });
    }
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'خطأ في التحقق من الصلاحيات',
      error: error.message
    });
  }
};

// التحقق من دور محدد (مرن)
exports.checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user || !req.user.role) {
        return res.status(403).json({
          success: false,
          message: 'لا يمكن التحقق من الصلاحيات'
        });
      }

      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'ليس لديك صلاحية للوصول إلى هذا المورد',
          requiredRoles: allowedRoles,
          yourRole: req.user.role
        });
      }
      next();
    } catch (error) {
      return res.status(403).json({
        success: false,
        message: 'خطأ في التحقق من الصلاحيات',
        error: error.message
      });
    }
  };
};

// التحقق من المالك (المستخدم يصل لبياناته فقط)
exports.ownerMiddleware = (req, res, next) => {
  try {
    const resourceUserId = parseInt(req.params.id || req.params.userId);
    const currentUserId = req.user.user_id;

    // المسؤولون يمكنهم الوصول لكل شيء
    if (['admin', 'super_admin'].includes(req.user.role)) {
      return next();
    }

    // المستخدم العادي يصل لبياناته فقط
    if (resourceUserId !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: 'لا يمكنك الوصول لبيانات مستخدم آخر'
      });
    }

    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'خطأ في التحقق من الملكية',
      error: error.message
    });
  }
};