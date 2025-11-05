// models/index.js
const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

// إعداد الاتصال بقاعدة البيانات
const sequelize = new Sequelize({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  database: process.env.DB_NAME || 'food_delivery',
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  dialect: 'mysql',
  logging: false, // تعطيل السجلات أو تفعيلها حسب الحاجة
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

const db = {};

// استيراد جميع النماذج
db.User = require('./User')(sequelize, DataTypes);
db.UserAddress = require('./UserAddress')(sequelize, DataTypes);
db.Restaurant = require('./Restaurant')(sequelize, DataTypes);
db.MenuItem = require('./MenuItem')(sequelize, DataTypes);
db.Driver = require('./Driver')(sequelize, DataTypes);
db.Order = require('./Order')(sequelize, DataTypes);
db.OrderItem = require('./OrderItem')(sequelize, DataTypes);
db.Rating = require('./Rating')(sequelize, DataTypes);
db.Notification = require('./Notification')(sequelize, DataTypes);
db.DeliveryArea = require('./DeliveryArea')(sequelize, DataTypes);
db.Admin = require('./Admin')(sequelize, DataTypes);
db.Payment = require('./Payment')(sequelize, DataTypes);
db.OtpCode = require('./OtpCode')(sequelize, DataTypes);

// إنشاء العلاقات بين الجداول
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;