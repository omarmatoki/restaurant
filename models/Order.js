// models/Order.js
module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define('Order', {
    order_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    order_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    restaurant_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    driver_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    delivery_address_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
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
    },
    order_status: {
      type: DataTypes.ENUM('pending', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled'),
      defaultValue: 'pending'
    },
    payment_method: {
      type: DataTypes.ENUM('cash', 'card'),
      allowNull: false
    },
    payment_status: {
      type: DataTypes.ENUM('pending', 'paid'),
      defaultValue: 'pending'
    },
    special_instructions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    cancellation_reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    accepted_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    delivered_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    timestamps: false,
    tableName: 'orders'
  });

  Order.associate = (models) => {
    Order.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    Order.belongsTo(models.Restaurant, {
      foreignKey: 'restaurant_id',
      as: 'restaurant'
    });
    Order.belongsTo(models.Driver, {
      foreignKey: 'driver_id',
      as: 'driver'
    });
    Order.belongsTo(models.UserAddress, {
      foreignKey: 'delivery_address_id',
      as: 'deliveryAddress'
    });
    Order.hasMany(models.OrderItem, {
      foreignKey: 'order_id',
      as: 'items'
    });
    Order.hasOne(models.Rating, {
      foreignKey: 'order_id',
      as: 'rating'
    });
    Order.hasMany(models.Notification, {
      foreignKey: 'order_id',
      as: 'notifications'
    });
    Order.hasMany(models.Payment, {
      foreignKey: 'order_id',
      as: 'payments'
    });
  };

  return Order;
};