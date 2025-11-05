// models/Driver.js
module.exports = (sequelize, DataTypes) => {
  const Driver = sequelize.define('Driver', {
    driver_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    full_name: {
      type: DataTypes.STRING(100),
      allowNull: false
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
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    profile_image: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    vehicle_type: {
      type: DataTypes.ENUM('motorcycle', 'car', 'bicycle'),
      allowNull: false
    },
    vehicle_number: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    license_number: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    current_latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true
    },
    current_longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true
    },
    is_available: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_approved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    rating_average: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0
    },
    total_ratings: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    total_deliveries: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    last_location_update: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    timestamps: false,
    tableName: 'drivers'
  });

  Driver.associate = (models) => {
    Driver.hasMany(models.Order, {
      foreignKey: 'driver_id',
      as: 'orders'
    });
    Driver.hasMany(models.Rating, {
      foreignKey: 'driver_id',
      as: 'ratings'
    });
    Driver.hasMany(models.Notification, {
      foreignKey: 'driver_id',
      as: 'notifications'
    });
  };

  return Driver;
};