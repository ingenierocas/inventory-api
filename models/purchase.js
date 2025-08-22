const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Purchase = sequelize.define('Purchase', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    field: 'total_amount', // Mapear a columna snake_case
    validate: {
      isDecimal: true,
      min: 0
    }
  },
  purchaseDate: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'purchase_date', // Mapear a columna snake_case
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'purchases', // ⬅️ ¡IMPORTANTE! Forzar nombre de tabla en minúscula
  timestamps: true,
  underscored: true, // Usar snake_case para campos automáticos
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Purchase;