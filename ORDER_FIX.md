# إصلاح نوع البيانات المالية في Orders - DECIMAL to Number

## المشكلة
كانت القيم المالية في نموذج Order تُرجع كـ **string** بدلاً من **number**:

```json
{
  "order_id": 1,
  "subtotal": "128.00",      // string ❌
  "delivery_fee": "10.00",   // string ❌
  "total_amount": "138.00"   // string ❌
}
```

## السبب
في [models/Order.js](models/Order.js:30-41)، تم تعريف الحقول المالية كـ **DECIMAL(10, 2)**:
```javascript
subtotal: {
  type: DataTypes.DECIMAL(10, 2),
  allowNull: false
},
delivery_fee: {
  type: DataTypes.DECIMAL(10, 2),
  defaultValue: 0
},
total_amount: {
  type: DataTypes.DECIMAL(10, 2),
  allowNull: false
}
```

عند استخدام Sequelize مع MySQL، يتم إرجاع قيم DECIMAL كـ **string** للحفاظ على الدقة العددية.

## الحل المطبق

تم تعديل جميع التوابع في [controllers/orderController.js](controllers/orderController.js) لتحويل القيم من string إلى number:

### 1. getAllOrders (السطر 40-49)
```javascript
const formattedOrders = orders.map(order => {
  const orderData = order.toJSON();
  return {
    ...orderData,
    subtotal: parseFloat(orderData.subtotal),
    delivery_fee: parseFloat(orderData.delivery_fee),
    total_amount: parseFloat(orderData.total_amount)
  };
});
```

### 2. getRestaurantOrders (السطر 125-134)
تم تطبيق نفس التحويل على طلبات المطعم.

### 3. getOrderById (السطر 218-225)
تم تطبيق التحويل على طلب واحد.

### 4. updateOrderStatus (السطر 475-482)
تم تطبيق التحويل عند تحديث حالة الطلب.

### 5. assignDriver (السطر 530-537)
تم تطبيق التحويل عند تعيين السائق.

### 6. cancelOrder (السطر 578-585)
تم تطبيق التحويل عند إلغاء الطلب.

### 7. getUserOrders (السطر 593-602)
تم تطبيق التحويل على طلبات المستخدم.

## النتيجة بعد الإصلاح

الآن جميع التوابع تُرجع القيم المالية كـ **number**:

```json
{
  "order_id": 1,
  "subtotal": 128,           // number ✅
  "delivery_fee": 10,        // number ✅
  "total_amount": 138        // number ✅
}
```

## أمثلة الاستجابة

### getAllOrders
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "order_id": 1,
      "order_number": "ORD1234567890",
      "subtotal": 128,
      "delivery_fee": 10,
      "total_amount": 138,
      "order_status": "pending"
    }
  ]
}
```

### getOrderById
```json
{
  "success": true,
  "data": {
    "order_id": 1,
    "order_number": "ORD1234567890",
    "subtotal": 128,
    "delivery_fee": 10,
    "total_amount": 138,
    "order_status": "delivered",
    "items": [...]
  }
}
```

### createOrder
**ملاحظة:** `createOrder` كان بالفعل يُرجع القيم كـ number لأنه يستخدم متغيرات JavaScript مباشرة (السطر 369-371):
```javascript
data: {
  subtotal: subtotal,      // number من البداية ✅
  delivery_fee: delivery_fee,
  total_amount: total_amount
}
```

## الاختبار

### اختبار getAllOrders
```bash
curl -X GET "http://localhost:3000/api/orders" \
  -H "Authorization: Bearer <token>"
```

### اختبار getOrderById
```bash
curl -X GET "http://localhost:3000/api/orders/1" \
  -H "Authorization: Bearer <token>"
```

### اختبار getUserOrders
```bash
curl -X GET "http://localhost:3000/api/orders/user/1" \
  -H "Authorization: Bearer <token>"
```

### التحقق من النتيجة
تأكد أن جميع الاستعلامات تُرجع:
- `subtotal`: number (بدون علامات تنصيص)
- `delivery_fee`: number (بدون علامات تنصيص)
- `total_amount`: number (بدون علامات تنصيص)

## لماذا parseFloat وليس parseInt؟

استخدمنا `parseFloat()` بدلاً من `parseInt()` للحفاظ على الأرقام العشرية:

```javascript
parseFloat("128.50")  // 128.5  ✅
parseInt("128.50")    // 128    ❌ (يفقد العشريات)
```

## ملاحظات مهمة

1. **الدقة العددية**:
   - DECIMAL(10, 2) يحفظ حتى 10 أرقام مع خانتين عشريتين
   - parseFloat يحافظ على الدقة العددية

2. **قاعدة البيانات**:
   - البيانات المخزنة في قاعدة البيانات لم تتغير
   - التحويل يحدث فقط عند إرجاع البيانات

3. **JSON**:
   - JSON يدعم أنواع number و string
   - الآن القيم المالية تُرسل كـ number في JSON

4. **التوافق**:
   - التطبيقات التي تتوقع string قد تحتاج تحديث
   - التطبيقات التي تتوقع number ستعمل بشكل صحيح الآن

## بديل آخر (Sequelize Getters)

يمكن أيضاً تطبيق التحويل في النموذج نفسه باستخدام getters:

```javascript
// models/Order.js
subtotal: {
  type: DataTypes.DECIMAL(10, 2),
  allowNull: false,
  get() {
    const value = this.getDataValue('subtotal');
    return value ? parseFloat(value) : 0;
  }
},
delivery_fee: {
  type: DataTypes.DECIMAL(10, 2),
  defaultValue: 0,
  get() {
    const value = this.getDataValue('delivery_fee');
    return value ? parseFloat(value) : 0;
  }
},
total_amount: {
  type: DataTypes.DECIMAL(10, 2),
  allowNull: false,
  get() {
    const value = this.getDataValue('total_amount');
    return value ? parseFloat(value) : 0;
  }
}
```

هذا الحل أكثر مركزية ولكن قد يؤثر على جميع الاستعلامات بشكل عام.

## الملفات المعدلة

1. ✅ [controllers/orderController.js](controllers/orderController.js) - تم تعديل 7 توابع:
   - getAllOrders
   - getRestaurantOrders
   - getOrderById
   - updateOrderStatus
   - assignDriver
   - cancelOrder
   - getUserOrders

## التوابع التي لم تحتاج تعديل

- **createOrder**: كان بالفعل يُرجع القيم كـ number
