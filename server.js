// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const db = require('./models');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet()); // حماية التطبيق

// إعدادات CORS
const allowedOrigins = ['http://localhost:3000', 'http://192.168.74.36:3000'];

app.use(cors({
  origin: function(origin, callback){
    if(!origin) return callback(null, true); // السماح للطلبات من نفس السيرفر أو أدوات مثل Postman
    if(allowedOrigins.indexOf(origin) === -1){
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true, // السماح بإرسال واستقبال الكوكيز
}));

app.use(express.json()); // قراءة JSON
app.use(express.urlencoded({ extended: true })); // قراءة البيانات من النماذج

// مسار ثابت للصور
app.use('/uploads', express.static('uploads'));

// تسجيل الطلبات (اختياري)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// المسارات
app.use('/api', routes);

// معالجة المسارات غير الموجودة
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'المسار غير موجود'
  });
});

// معالجة الأخطاء العامة
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'حدث خطأ في الخادم',
    ...(process.env.NODE_ENV === 'development' && { error: error.stack })
  });
});

// تشغيل الخادم
const startServer = async () => {
  try {
    // الاتصال بقاعدة البيانات
    await db.sequelize.authenticate();
    console.log('✅ تم الاتصال بقاعدة البيانات بنجاح');

    // مزامنة النماذج مع قاعدة البيانات
    console.log('🔄 جاري مزامنة قاعدة البيانات...');
    
    // ✅ استخدام alter: true لتحديث الجداول تلقائياً عند أي تعديل
    await db.sequelize.sync({ 
      alter: false,  // ⭐ يحدث الجداول تلقائياً (يضيف/يحذف/يعدل الأعمدة)
      logging: console.log  // عرض استعلامات SQL للتأكد من التحديثات
    });
    
    console.log('✅ تم مزامنة وتحديث النماذج مع قاعدة البيانات');
    console.log('📊 جميع التعديلات على الجداول تم تطبيقها بنجاح');

    // تشغيل الخادم
    app.listen(PORT, () => {
      console.log('');
      console.log('═══════════════════════════════════════════');
      console.log('🚀 الخادم يعمل بنجاح!');
      console.log('═══════════════════════════════════════════');
      console.log(`📍 URL: http://localhost:${PORT}/api`);
      console.log(`🌐 Local: http://192.168.74.36:${PORT}/api`);
      console.log(`🌍 البيئة: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📅 الوقت: ${new Date().toLocaleString('ar-SA')}`);
      console.log('═══════════════════════════════════════════');
      console.log('');
      console.log('💡 ملاحظة: أي تعديل على Models سيتم تطبيقه تلقائياً');
      console.log('');
    });
  } catch (error) {
    console.error('❌ خطأ في بدء الخادم:', error);
    console.error('تفاصيل الخطأ:', error.message);
    process.exit(1);
  }
};

// معالجة الإغلاق المفاجئ
process.on('SIGTERM', async () => {
  console.log('');
  console.log('⚠️ تم استلام إشارة SIGTERM');
  console.log('🔄 جاري إيقاف الخادم بشكل آمن...');
  await db.sequelize.close();
  console.log('✅ تم إغلاق الاتصال بقاعدة البيانات');
  console.log('👋 تم إيقاف الخادم بنجاح');
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('');
  console.log('⚠️ تم استلام إشارة SIGINT (Ctrl+C)');
  console.log('🔄 جاري إيقاف الخادم بشكل آمن...');
  await db.sequelize.close();
  console.log('✅ تم إغلاق الاتصال بقاعدة البيانات');
  console.log('👋 تم إيقاف الخادم بنجاح');
  process.exit(0);
});

// معالجة الأخطاء غير المتوقعة
process.on('uncaughtException', (error) => {
  console.error('❌ خطأ غير متوقع (uncaughtException):', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promise مرفوض بدون معالجة:', reason);
  process.exit(1);
});

startServer();