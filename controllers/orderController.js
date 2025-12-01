// controllers/orderController.js
const db = require('../models');

// الحصول على جميع الطلبات
exports.getAllOrders = async (req, res) => {
  try {
    const { status, user_id, restaurant_id } = req.query;

    let whereClause = {};
    if (status) whereClause.order_status = status;
    if (user_id) whereClause.user_id = user_id;
    if (restaurant_id) whereClause.restaurant_id = restaurant_id;

    const orders = await db.Order.findAll({
      where: whereClause,
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['user_id', 'full_name', 'phone']
        },
        {
          model: db.Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'phone']
        },
        {
          model: db.Driver,
          as: 'driver',
          attributes: ['driver_id', 'full_name', 'phone']
        },
        {
          model: db.OrderItem,
          as: 'items'
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // تحويل القيم المالية من string إلى number
    const formattedOrders = orders.map(order => {
      const orderData = order.toJSON();
      return {
        ...orderData,
        subtotal: parseFloat(orderData.subtotal),
        delivery_fee: parseFloat(orderData.delivery_fee),
        total_amount: parseFloat(orderData.total_amount)
      };
    });

    res.status(200).json({
      success: true,
      count: formattedOrders.length,
      data: formattedOrders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الطلبات',
      error: error.message
    });
  }
};

// جلب طلبات مطعم معين
exports.getRestaurantOrders = async (req, res) => {
  try {
    const { restaurant_id } = req.params;
    const { status, page = 1, limit = 20 } = req.query;
    
    // بناء شروط البحث
    let whereClause = { restaurant_id };
    
    // تصفية حسب الحالة إذا تم تحديدها
    if (status) {
      whereClause.order_status = status;
    }

    // حساب الـ offset للترقيم
    const offset = (page - 1) * limit;

    // جلب الطلبات مع التفاصيل
    const { count, rows: orders } = await db.Order.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['user_id', 'full_name', 'phone', 'profile_image']
        },
        {
          model: db.Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_id', 'restaurant_name', 'phone']
        },
        {
          model: db.UserAddress,
          as: 'deliveryAddress',
          // ⭐ إزالة attributes لجلب جميع الأعمدة أو تحديد الأعمدة الصحيحة
          required: false
        },
        {
          model: db.Driver,
          as: 'driver',
          attributes: ['driver_id', 'full_name', 'phone', 'vehicle_number'],
          required: false
        },
        {
          model: db.OrderItem,
          as: 'items',
          include: [
            {
              model: db.MenuItem,
              as: 'menuItem',
              attributes: ['item_id', 'item_name', 'price', 'image_url']
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // تحويل القيم المالية من string إلى number
    const formattedOrders = orders.map(order => {
      const orderData = order.toJSON();
      return {
        ...orderData,
        subtotal: parseFloat(orderData.subtotal),
        delivery_fee: parseFloat(orderData.delivery_fee),
        total_amount: parseFloat(orderData.total_amount)
      };
    });

    // حساب إحصائيات الطلبات
    const stats = await db.Order.findAll({
      where: { restaurant_id },
      attributes: [
        'order_status',
        [db.sequelize.fn('COUNT', db.sequelize.col('order_id')), 'count']
      ],
      group: ['order_status'],
      raw: true
    });

    res.status(200).json({
      success: true,
      message: 'تم جلب طلبات المطعم بنجاح',
      data: {
        orders: formattedOrders,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
          limit: parseInt(limit)
        },
        stats: stats.reduce((acc, stat) => {
          acc[stat.order_status] = parseInt(stat.count);
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Get Restaurant Orders Error:', error);
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب طلبات المطعم',
      error: error.message
    });
  }
};

// الحصول على طلب واحد
exports.getOrderById = async (req, res) => {
  try {
    const order = await db.Order.findByPk(req.params.id, {
      include: [
        {
          model: db.User,
          as: 'user',
          attributes: ['user_id', 'full_name', 'phone', 'email']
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
          model: db.UserAddress,
          as: 'deliveryAddress'
        },
        {
          model: db.OrderItem,
          as: 'items',
          include: [{
            model: db.MenuItem,
            as: 'menuItem'
          }]
        },
        {
          model: db.Rating,
          as: 'rating'
        }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    // تحويل القيم المالية من string إلى number
    const orderData = order.toJSON();
    const formattedOrder = {
      ...orderData,
      subtotal: parseFloat(orderData.subtotal),
      delivery_fee: parseFloat(orderData.delivery_fee),
      total_amount: parseFloat(orderData.total_amount)
    };

    res.status(200).json({
      success: true,
      data: formattedOrder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الطلب',
      error: error.message
    });
  }
};

// إنشاء طلب جديد
exports.createOrder = async (req, res) => {
  // تعيين timeout أطول للـ transaction
  const transaction = await db.sequelize.transaction({
    isolationLevel: db.Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED
  });
  
  try {
    const {
      user_id,
      restaurant_id,
      delivery_address_id,
      items,
      payment_method,
      special_instructions
    } = req.body;

    // ✅ التحقق من البيانات المطلوبة
    if (!user_id || !restaurant_id || !items || items.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'البيانات المطلوبة: user_id, restaurant_id, items'
      });
    }

    // ✅ التحقق من المطعم بدون قفل
    const restaurant = await db.Restaurant.findByPk(restaurant_id, {
      attributes: ['restaurant_id', 'is_open', 'is_approved', 'minimum_order'],
      lock: false
    });
    
    if (!restaurant || !restaurant.is_open || !restaurant.is_approved) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'المطعم غير متاح حالياً'
      });
    }

    // ✅ جلب جميع عناصر القائمة دفعة واحدة (بدلاً من حلقة)
    const itemIds = items.map(item => item.item_id);
    const menuItems = await db.MenuItem.findAll({
      where: {
        item_id: itemIds,
        is_available: true
      },
      attributes: ['item_id', 'item_name', 'price'],
      lock: false
    });

    // التحقق من توفر جميع العناصر
    if (menuItems.length !== items.length) {
      await transaction.rollback();
      const foundIds = menuItems.map(m => m.item_id);
      const missingIds = itemIds.filter(id => !foundIds.includes(id));
      return res.status(400).json({
        success: false,
        message: `العناصر التالية غير متوفرة: ${missingIds.join(', ')}`
      });
    }

    // ✅ إنشاء map للوصول السريع
    const menuItemsMap = {};
    menuItems.forEach(item => {
      menuItemsMap[item.item_id] = item;
    });

    // ✅ حساب المجموع
    let subtotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const menuItem = menuItemsMap[item.item_id];
      const itemTotal = parseFloat(menuItem.price) * item.quantity;
      subtotal += itemTotal;

      orderItemsData.push({
        item_id: item.item_id,
        item_name: menuItem.item_name,
        quantity: item.quantity,
        unit_price: menuItem.price,
        total_price: itemTotal,
        special_instructions: item.special_instructions || null
      });
    }

    // رسوم التوصيل
    const delivery_fee = 10.00;
    const total_amount = subtotal + delivery_fee;

    // التحقق من الحد الأدنى
    if (subtotal < parseFloat(restaurant.minimum_order)) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: `الحد الأدنى للطلب هو ${restaurant.minimum_order}`
      });
    }

    // إنشاء رقم الطلب
    const order_number = 'ORD' + Date.now() + Math.floor(Math.random() * 1000);

    // ✅ إنشاء الطلب
    const order = await db.Order.create({
      order_number,
      user_id,
      restaurant_id,
      delivery_address_id,
      subtotal,
      delivery_fee,
      total_amount,
      payment_method,
      special_instructions,
      order_status: 'pending'
    }, { transaction });

    // ✅ إضافة عناصر الطلب دفعة واحدة
    const orderItemsToCreate = orderItemsData.map(item => ({
      ...item,
      order_id: order.order_id
    }));

    await db.OrderItem.bulkCreate(orderItemsToCreate, { transaction });

    // ✅ تحديث عدد الطلبات
    await db.User.increment('total_orders', {
      by: 1,
      where: { user_id },
      transaction
    });

    // ✅ تأكيد التغييرات
    await transaction.commit();

    // ✅ العمليات بعد الـ commit (خارج الـ transaction)
    // إرسال الإشعارات بدون انتظار (async)
    Promise.all([
      db.Notification.create({
        user_id,
        order_id: order.order_id,
        title: 'طلب جديد',
        message: `تم إنشاء طلبك #${order_number} بنجاح`
      }).catch(err => console.error('خطأ في إرسال إشعار المستخدم:', err)),

      db.Notification.create({
        restaurant_id,
        order_id: order.order_id,
        title: 'طلب جديد',
        message: `لديك طلب جديد #${order_number}`
      }).catch(err => console.error('خطأ في إرسال إشعار المطعم:', err))
    ]);

    // ✅ إرجاع الاستجابة فوراً
    res.status(201).json({
      success: true,
      message: 'تم إنشاء الطلب بنجاح',
      data: {
        order_id: order.order_id,
        order_number: order.order_number,
        subtotal: subtotal,
        delivery_fee: delivery_fee,
        total_amount: total_amount,
        order_status: 'pending'
      }
    });

  } catch (error) {
    // التراجع عن التغييرات في حالة الخطأ
    await transaction.rollback();
    
    console.error('خطأ في إنشاء الطلب:', error);
    
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء الطلب',
      error: error.message
    });
  }
};

// تحديث حالة الطلب
exports.updateOrderStatus = async (req, res) => {
  try {
    const { order_status } = req.body;
    
    const order = await db.Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    const updateData = { order_status };
    
    if (order_status === 'accepted') {
      updateData.accepted_at = new Date();
    } else if (order_status === 'delivered') {
      updateData.delivered_at = new Date();
      updateData.payment_status = 'paid';
    }

    await order.update(updateData);

    // إرسال إشعار
    let message = '';
    switch (order_status) {
      case 'accepted':
        message = 'تم قبول طلبك';
        break;
      case 'preparing':
        message = 'جاري تحضير طلبك';
        break;
      case 'ready':
        message = 'طلبك جاهز للاستلام';
        break;
      case 'picked_up':
        message = 'السائق في الطريق لتوصيل طلبك';
        break;
      case 'delivered':
        message = 'تم توصيل طلبك بنجاح';
        break;
      case 'cancelled':
        message = 'تم إلغاء طلبك';
        break;
    }

    await db.Notification.create({
      user_id: order.user_id,
      order_id: order.order_id,
      title: 'تحديث حالة الطلب',
      message
    });

    // تحويل القيم المالية من string إلى number
    const orderData = order.toJSON();
    const formattedOrder = {
      ...orderData,
      subtotal: parseFloat(orderData.subtotal),
      delivery_fee: parseFloat(orderData.delivery_fee),
      total_amount: parseFloat(orderData.total_amount)
    };

    res.status(200).json({
      success: true,
      message: 'تم تحديث حالة الطلب بنجاح',
      data: formattedOrder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث حالة الطلب',
      error: error.message
    });
  }
};

// تعيين سائق للطلب
exports.assignDriver = async (req, res) => {
  try {
    const { driver_id } = req.body;
    
    const order = await db.Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    // التحقق من السائق
    const driver = await db.Driver.findByPk(driver_id);
    if (!driver || !driver.is_available || !driver.is_approved) {
      return res.status(400).json({
        success: false,
        message: 'السائق غير متاح'
      });
    }

    await order.update({ driver_id });

    // إرسال إشعار للسائق
    await db.Notification.create({
      driver_id,
      order_id: order.order_id,
      title: 'طلب توصيل جديد',
      message: `لديك طلب توصيل جديد #${order.order_number}`
    });

    // تحويل القيم المالية من string إلى number
    const orderData = order.toJSON();
    const formattedOrder = {
      ...orderData,
      subtotal: parseFloat(orderData.subtotal),
      delivery_fee: parseFloat(orderData.delivery_fee),
      total_amount: parseFloat(orderData.total_amount)
    };

    res.status(200).json({
      success: true,
      message: 'تم تعيين السائق بنجاح',
      data: formattedOrder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تعيين السائق',
      error: error.message
    });
  }
};

// إلغاء الطلب
exports.cancelOrder = async (req, res) => {
  try {
    const { cancellation_reason } = req.body;
    
    const order = await db.Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    if (['delivered', 'cancelled'].includes(order.order_status)) {
      return res.status(400).json({
        success: false,
        message: 'لا يمكن إلغاء هذا الطلب'
      });
    }

    await order.update({
      order_status: 'cancelled',
      cancellation_reason
    });

    // تحويل القيم المالية من string إلى number
    const orderData = order.toJSON();
    const formattedOrder = {
      ...orderData,
      subtotal: parseFloat(orderData.subtotal),
      delivery_fee: parseFloat(orderData.delivery_fee),
      total_amount: parseFloat(orderData.total_amount)
    };

    res.status(200).json({
      success: true,
      message: 'تم إلغاء الطلب بنجاح',
      data: formattedOrder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إلغاء الطلب',
      error: error.message
    });
  }
};

// الحصول على طلبات المستخدم
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await db.Order.findAll({
      where: { user_id: req.params.userId },
      include: [
        {
          model: db.Restaurant,
          as: 'restaurant',
          attributes: ['restaurant_name', 'logo_url']
        },
        {
          model: db.OrderItem,
          as: 'items'
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // تحويل القيم المالية من string إلى number
    const formattedOrders = orders.map(order => {
      const orderData = order.toJSON();
      return {
        ...orderData,
        subtotal: parseFloat(orderData.subtotal),
        delivery_fee: parseFloat(orderData.delivery_fee),
        total_amount: parseFloat(orderData.total_amount)
      };
    });

    res.status(200).json({
      success: true,
      count: formattedOrders.length,
      data: formattedOrders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الطلبات',
      error: error.message
    });
  }
};