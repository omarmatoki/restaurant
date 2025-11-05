// models/OtpCode.js
module.exports = (sequelize, DataTypes) => {
  const OtpCode = sequelize.define('OtpCode', {
    otp_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    otp_code: {
      type: DataTypes.STRING(6),
      allowNull: false
    },
    is_used: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    timestamps: false,
    tableName: 'otp_codes'
  });

  return OtpCode;
};