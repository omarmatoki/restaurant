// controllers/notificationController.js
const db = require('../models');

// الحصول على جميع الإشعارات
exports.getAllNotifications = async (req, res) => {
  try {
    const { user_id, restaurant_id, driver_id, is_read } = req.query;
    
    let whereClause = {};
    if (user_id) whereClause.user_id = user_id;
    if (restaurant_id) whereClause.restaurant_id = restaurant_id;
    if (driver_id) whereClause.driver_id = driver_id;
    if (is_read !== undefined) whereClause.is_read = is_read === 'true';

    const notifications = await db.Notification.findAll({
      where: whereClause,
      include: [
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
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الإشعارات',
      error: error.message
    });
  }
};

// الحصول على إشعار واحد
exports.getNotificationById = async (req, res) => {
  try {
    const notification = await db.Notification.findByPk(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'الإشعار غير موجود'
      });
    }

    res.status(200).json({
      success: true,
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الإشعار',
      error: error.message
    });
  }
};

// إنشاء إشعار جديد
exports.createNotification = async (req, res) => {
  try {
    const {
      user_id,
      restaurant_id,
      driver_id,
      order_id,
      title,
      message
    } = req.body;

    const notification = await db.Notification.create({
      user_id,
      restaurant_id,
      driver_id,
      order_id,
      title,
      message
    });

    res.status(201).json({
      success: true,
      message: 'تم إنشاء الإشعار بنجاح',
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء الإشعار',
      error: error.message
    });
  }
};

// تحديث إشعار
exports.updateNotification = async (req, res) => {
  try {
    const notification = await db.Notification.findByPk(req.params.id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'الإشعار غير موجود'
      });
    }

    await notification.update(req.body);

    res.status(200).json({
      success: true,
      message: 'تم تحديث الإشعار بنجاح',
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث الإشعار',
      error: error.message
    });
  }
};

// حذف إشعار
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await db.Notification.findByPk(req.params.id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'الإشعار غير موجود'
      });
    }

    await notification.destroy();

    res.status(200).json({
      success: true,
      message: 'تم حذف الإشعار بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف الإشعار',
      error: error.message
    });
  }
};

// تحديد الإشعار كمقروء
exports.markAsRead = async (req, res) => {
  try {
    const notification = await db.Notification.findByPk(req.params.id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'الإشعار غير موجود'
      });
    }

    await notification.update({ is_read: true });

    res.status(200).json({
      success: true,
      message: 'تم تحديد الإشعار كمقروء',
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث الإشعار',
      error: error.message
    });
  }
};

// تحديد جميع الإشعارات كمقروءة
exports.markAllAsRead = async (req, res) => {
  try {
    const { user_id, restaurant_id, driver_id } = req.body;

    let whereClause = { is_read: false };
    if (user_id) whereClause.user_id = user_id;
    if (restaurant_id) whereClause.restaurant_id = restaurant_id;
    if (driver_id) whereClause.driver_id = driver_id;

    await db.Notification.update(
      { is_read: true },
      { where: whereClause }
    );

    res.status(200).json({
      success: true,
      message: 'تم تحديد جميع الإشعارات كمقروءة'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث الإشعارات',
      error: error.message
    });
  }
};

// الحصول على عدد الإشعارات غير المقروءة
exports.getUnreadCount = async (req, res) => {
  try {
    const { user_id, restaurant_id, driver_id } = req.query;

    let whereClause = { is_read: false };
    if (user_id) whereClause.user_id = user_id;
    if (restaurant_id) whereClause.restaurant_id = restaurant_id;
    if (driver_id) whereClause.driver_id = driver_id;

    const count = await db.Notification.count({
      where: whereClause
    });

    res.status(200).json({
      success: true,
      unread_count: count
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب عدد الإشعارات',
      error: error.message
    });
  }
};

// حذف جميع الإشعارات المقروءة
exports.deleteReadNotifications = async (req, res) => {
  try {
    const { user_id, restaurant_id, driver_id } = req.body;

    let whereClause = { is_read: true };
    if (user_id) whereClause.user_id = user_id;
    if (restaurant_id) whereClause.restaurant_id = restaurant_id;
    if (driver_id) whereClause.driver_id = driver_id;

    await db.Notification.destroy({
      where: whereClause
    });

    res.status(200).json({
      success: true,
      message: 'تم حذف جميع الإشعارات المقروءة'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف الإشعارات',
      error: error.message
    });
  }
};