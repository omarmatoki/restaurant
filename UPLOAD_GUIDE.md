# دليل رفع الصور - Profile Image Upload Guide

## نظرة عامة
تم تحديث النظام للتعامل مع `profile_image` كملف قابل للرفع بدلاً من نص بسيط.

## التغييرات المطبقة

### 1. Middleware الجديد
تم إنشاء [middleware/upload.js](middleware/upload.js) الذي يحتوي على:
- إعدادات Multer لرفع الصور
- فلترة أنواع الملفات (JPEG, JPG, PNG, GIF, WEBP)
- حد أقصى لحجم الملف: 5MB
- تخزين الصور في مجلد `uploads/profiles/`
- دالة لحذف الصور القديمة

### 2. تحديثات Controller
تم تعديل [controllers/userController.js](controllers/userController.js):
- **createUser**: يستقبل الصورة من `req.file` ويحفظ المسار في قاعدة البيانات
- **updateUser**: يستقبل الصورة الجديدة، يحذف القديمة، ويحفظ الجديدة

### 3. تحديثات Routes
تم تعديل [routes/userRoutes.js](routes/userRoutes.js):
- إضافة middleware `uploadProfileImageWithError` لمسارات:
  - `POST /register`
  - `PUT /:id`

## كيفية الاستخدام

### 1. التسجيل مع صورة شخصية
```bash
POST /api/users/register
Content-Type: multipart/form-data

# الحقول المطلوبة:
- phone: رقم الهاتف
- full_name: الاسم الكامل
- password: كلمة المرور
- profile_image: ملف الصورة (اختياري)
- email: البريد الإلكتروني (اختياري)
- username: اسم المستخدم (اختياري)
- role: الدور (customer, driver, admin)
```

### 2. تحديث الصورة الشخصية
```bash
PUT /api/users/:id
Content-Type: multipart/form-data
Authorization: Bearer <token>

# الحقول:
- profile_image: ملف الصورة الجديد (اختياري)
- full_name: الاسم الكامل (اختياري)
- email: البريد الإلكتروني (اختياري)
- username: اسم المستخدم (اختياري)
```

### 3. عرض الصورة
الصور يمكن الوصول إليها عبر:
```
http://localhost:3000/uploads/profiles/<filename>
```

## مثال باستخدام Postman

### 1. التسجيل مع صورة:
1. افتح Postman
2. اختر POST
3. URL: `http://localhost:3000/api/users/register`
4. انتقل إلى تبويب Body
5. اختر `form-data`
6. أضف الحقول:
   - Key: `phone` | Type: Text | Value: `0512345678`
   - Key: `full_name` | Type: Text | Value: `محمد أحمد`
   - Key: `password` | Type: Text | Value: `password123`
   - Key: `profile_image` | Type: File | Value: اختر صورة
7. اضغط Send

### 2. تحديث الصورة:
1. POST
2. URL: `http://localhost:3000/api/users/1`
3. Headers: `Authorization: Bearer <your-token>`
4. Body > form-data
5. أضف:
   - Key: `profile_image` | Type: File | Value: اختر صورة جديدة
6. اضغط Send

## مثال باستخدام cURL

### التسجيل مع صورة:
```bash
curl -X POST http://localhost:3000/api/users/register \
  -F "phone=0512345678" \
  -F "full_name=محمد أحمد" \
  -F "password=password123" \
  -F "profile_image=@/path/to/image.jpg"
```

### تحديث الصورة:
```bash
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Authorization: Bearer <your-token>" \
  -F "profile_image=@/path/to/new-image.jpg"
```

## مثال باستخدام JavaScript (Fetch API)

### رفع صورة عند التسجيل:
```javascript
const formData = new FormData();
formData.append('phone', '0512345678');
formData.append('full_name', 'محمد أحمد');
formData.append('password', 'password123');
formData.append('profile_image', fileInput.files[0]); // من input type="file"

fetch('http://localhost:3000/api/users/register', {
  method: 'POST',
  body: formData
})
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));
```

### تحديث الصورة:
```javascript
const formData = new FormData();
formData.append('profile_image', fileInput.files[0]);

fetch('http://localhost:3000/api/users/1', {
  method: 'PUT',
  headers: {
    'Authorization': 'Bearer ' + token
  },
  body: formData
})
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));
```

## القيود والمواصفات

### أنواع الملفات المسموح بها:
- JPEG (.jpeg, .jpg)
- PNG (.png)
- GIF (.gif)
- WEBP (.webp)

### الحد الأقصى لحجم الملف:
- 5 MB

### مكان تخزين الصور:
- المجلد: `uploads/profiles/`
- نمط الاسم: `profile-{timestamp}-{random}.{ext}`

## رسائل الخطأ المحتملة

### حجم الملف كبير:
```json
{
  "success": false,
  "message": "حجم الملف كبير جداً. الحد الأقصى 5MB"
}
```

### نوع ملف غير مدعوم:
```json
{
  "success": false,
  "message": "يسمح فقط بملفات الصور (JPEG, JPG, PNG, GIF, WEBP)"
}
```

## الاستجابة عند النجاح

### عند التسجيل:
```json
{
  "success": true,
  "message": "تم إنشاء المستخدم بنجاح",
  "data": {
    "user_id": 1,
    "phone": "0512345678",
    "full_name": "محمد أحمد",
    "username": null,
    "email": null,
    "role": "customer",
    "profile_image": "/uploads/profiles/profile-1234567890-123456789.jpg"
  },
  "token": "eyJhbGc..."
}
```

### عند التحديث:
```json
{
  "success": true,
  "message": "تم تحديث المستخدم بنجاح",
  "data": {
    "user_id": 1,
    "phone": "0512345678",
    "full_name": "محمد أحمد",
    "username": null,
    "email": null,
    "role": "customer",
    "profile_image": "/uploads/profiles/profile-1234567890-987654321.jpg"
  }
}
```

## ملاحظات مهمة

1. **الصور القديمة**: عند تحديث الصورة، يتم حذف الصورة القديمة تلقائياً
2. **الصورة اختيارية**: يمكن التسجيل أو التحديث بدون صورة
3. **Content-Type**: يجب استخدام `multipart/form-data` وليس `application/json`
4. **الصلاحيات**: لتحديث المستخدم يجب أن تكون:
   - المستخدم نفسه
   - أو مسؤول (admin/super_admin)

## الملفات المعدلة

1. ✅ [middleware/upload.js](middleware/upload.js) - جديد
2. ✅ [controllers/userController.js](controllers/userController.js) - معدل
3. ✅ [routes/userRoutes.js](routes/userRoutes.js) - معدل
4. ✅ [.gitignore](.gitignore) - معدل
5. ✅ `uploads/profiles/` - مجلد جديد
