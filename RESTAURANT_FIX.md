# إصلاح توحيد نوع البيانات - is_open & is_approved

## المشكلة
كان هناك اختلاف في نوع البيانات المُرجعة من التوابع:

### 1. getAllRestaurants
- **الطريقة**: Sequelize ORM
- **نوع is_open**: `boolean` (true/false)
- **نوع is_approved**: `boolean` (true/false)

```json
{
  "restaurant_id": 1,
  "restaurant_name": "مطعم السعادة",
  "is_open": true,        // boolean ✅
  "is_approved": true     // boolean ✅
}
```

### 2. getNearbyRestaurants (قبل الإصلاح)
- **الطريقة**: Raw SQL Query
- **نوع is_open**: `integer` (0/1)
- **نوع is_approved**: `integer` (0/1)

```json
{
  "restaurant_id": 1,
  "restaurant_name": "مطعم السعادة",
  "is_open": 1,           // integer ❌
  "is_approved": 1,       // integer ❌
  "distance": 2.5
}
```

## الحل المطبق

تم تعديل [controllers/restaurantController.js:363-368](controllers/restaurantController.js#L363-L368) لتحويل القيم من integer إلى boolean:

```javascript
// تحويل is_open و is_approved من integer إلى boolean
const formattedRestaurants = restaurants.map(restaurant => ({
  ...restaurant,
  is_open: Boolean(restaurant.is_open),
  is_approved: Boolean(restaurant.is_approved)
}));
```

## النتيجة بعد الإصلاح

الآن كلا التابعين يُرجعان نفس نوع البيانات:

### getAllRestaurants
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "restaurant_id": 1,
      "restaurant_name": "مطعم السعادة",
      "is_open": true,        // boolean ✅
      "is_approved": true     // boolean ✅
    }
  ]
}
```

### getNearbyRestaurants
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "restaurant_id": 1,
      "restaurant_name": "مطعم السعادة",
      "is_open": true,        // boolean ✅
      "is_approved": true,    // boolean ✅
      "distance": 2.5
    }
  ]
}
```

## لماذا حدثت المشكلة؟

### في MySQL/MariaDB
- لا يوجد نوع BOOLEAN حقيقي
- يتم تخزين BOOLEAN كـ TINYINT(1)
- القيم: 0 = false، 1 = true

### Sequelize ORM
- يحول TINYINT(1) تلقائياً إلى boolean عند القراءة
- يحول boolean إلى 0/1 عند الكتابة

### Raw SQL Query
- يُرجع البيانات كما هي من قاعدة البيانات
- لا يوجد تحويل تلقائي
- يُرجع TINYINT(1) كـ integer (0 أو 1)

## الملفات المعدلة

1. ✅ [controllers/restaurantController.js](controllers/restaurantController.js) - تعديل `getNearbyRestaurants`

## الاختبار

### اختبار getAllRestaurants
```bash
curl -X GET "http://localhost:3000/api/restaurants"
```

### اختبار getNearbyRestaurants
```bash
curl -X GET "http://localhost:3000/api/restaurants/nearby?latitude=24.7136&longitude=46.6753&radius=5"
```

### التحقق من النتيجة
تأكد أن كلا الاستعلامين يُرجعان:
- `is_open`: boolean (true/false)
- `is_approved`: boolean (true/false)

## ملاحظات

1. **التوافق**: هذا التعديل يضمن توافق البيانات مع تطبيقات الـ Frontend
2. **الأداء**: التحويل يحدث في memory بعد الاستعلام، لذا لا يؤثر على أداء قاعدة البيانات
3. **Best Practice**: استخدام Sequelize ORM بدلاً من Raw SQL يتجنب هذه المشاكل تلقائياً

## بديل آخر (استخدام Sequelize بدلاً من Raw SQL)

إذا أردت تجنب هذه المشاكل تماماً، يمكن استخدام Sequelize لحساب المسافة:

```javascript
exports.getNearbyRestaurants = async (req, res) => {
  try {
    const { latitude, longitude, radius = 5 } = req.query;

    const restaurants = await db.Restaurant.findAll({
      attributes: {
        include: [
          [
            db.sequelize.literal(`
              (6371 * acos(cos(radians(${latitude}))
              * cos(radians(latitude))
              * cos(radians(longitude) - radians(${longitude}))
              + sin(radians(${latitude}))
              * sin(radians(latitude))))
            `),
            'distance'
          ]
        ]
      },
      where: {
        is_open: true,
        is_approved: true
      },
      having: db.sequelize.literal(`distance < ${radius}`),
      order: [[db.sequelize.literal('distance'), 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في البحث عن المطاعم القريبة',
      error: error.message
    });
  }
};
```

هذا الحل يستخدم Sequelize وسيُرجع boolean تلقائياً بدون الحاجة للتحويل اليدوي.
