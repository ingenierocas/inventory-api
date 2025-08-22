const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PurchaseItem = sequelize.define('PurchaseItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: true,
      min: 1
    }
  },
  unitPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    field: 'unit_price', // Mapear a columna snake_case
    validate: {
      isDecimal: true,
      min: 0
    }
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      isDecimal: true,
      min: 0
    }
  }
}, {
  tableName: 'purchase_items', // ⬅️ ¡IMPORTANTE! Forzar nombre de tabla en minúscula
  timestamps: true,
  underscored: true, // Usar snake_case para campos automáticos
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = PurchaseItem;