// models/Restaurant.js
module.exports = (sequelize, DataTypes) => {
  const Restaurant = sequelize.define('Restaurant', {
    restaurant_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
       user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'user_id'
      },
      comment: 'معرف المستخدم المسؤول عن المطعم'
    },
    restaurant_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    owner_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    logo_url: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: false
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: false
    },
    is_open: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    is_approved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    opening_time: {
      type: DataTypes.TIME,
      allowNull: true
    },
    closing_time: {
      type: DataTypes.TIME,
      allowNull: true
    },
    delivery_time: {
      type: DataTypes.INTEGER,
      defaultValue: 30,
      comment: 'وقت التوصيل التقديري بالدقائق'
    },
    minimum_order: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0
    },
    rating_average: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0
    },
    total_ratings: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    timestamps: false,
    tableName: 'restaurants'
  });

  Restaurant.associate = (models) => {
    Restaurant.hasMany(models.MenuItem, {
      foreignKey: 'restaurant_id',
      as: 'menuItems'
    });
    Restaurant.hasMany(models.Order, {
      foreignKey: 'restaurant_id',
      as: 'orders'
    });
    Restaurant.hasMany(models.Rating, {
      foreignKey: 'restaurant_id',
      as: 'ratings'
    });
    Restaurant.hasMany(models.Notification, {
      foreignKey: 'restaurant_id',
      as: 'notifications'
    });
  };

  return Restaurant;
};