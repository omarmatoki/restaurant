// models/User.js
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    user_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: true,
      unique: true,
      comment: 'للمسؤولين والمطاعم'
    },
    full_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    profile_image: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    // 🔑 حقل الدور - مهم جداً!
    role: {
      type: DataTypes.ENUM('customer', 'restaurant', 'driver', 'admin', 'super_admin'),
      allowNull: false,
      defaultValue: 'customer',
      comment: 'دور المستخدم في النظام'
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    total_orders: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    last_login: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    timestamps: false,
    tableName: 'users',
    indexes: [
      {
        unique: true,
        fields: ['phone']
      },
      {
        unique: true,
        fields: ['username'],
        where: {
          username: { [sequelize.Sequelize.Op.ne]: null }
        }
      },
      {
        fields: ['role']
      },
      {
        fields: ['is_active']
      }
    ]
  });

  User.associate = (models) => {
    User.hasMany(models.UserAddress, {
      foreignKey: 'user_id',
      as: 'addresses'
    });
    User.hasMany(models.Order, {
      foreignKey: 'user_id',
      as: 'orders'
    });
    User.hasMany(models.Rating, {
      foreignKey: 'user_id',
      as: 'ratings'
    });
    User.hasMany(models.Notification, {
      foreignKey: 'user_id',
      as: 'notifications'
    });
      User.hasOne(models.Restaurant, {
    foreignKey: 'user_id',  // يجب إضافة هذا الحقل في جدول restaurants
    as: 'restaurant'
  });
  };

  return User;
};