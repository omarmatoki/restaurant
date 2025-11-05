// models/UserAddress.js
module.exports = (sequelize, DataTypes) => {
  const UserAddress = sequelize.define('UserAddress', {
    address_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    address_label: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    address_details: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    building_number: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    floor_number: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    additional_directions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: false
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: false
    },
    is_default: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    timestamps: false,
    tableName: 'user_addresses'
  });

  UserAddress.associate = (models) => {
    UserAddress.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    UserAddress.hasMany(models.Order, {
      foreignKey: 'delivery_address_id',
      as: 'orders'
    });
  };

  return UserAddress;
};