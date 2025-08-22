const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  batchNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    field: 'batch_number',
    validate: {
      notEmpty: true
    }
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 255]
    }
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      isDecimal: true,
      min: 0
    }
  },
  quantityAvailable: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'quantity_available',
    validate: {
      isInt: true,
      min: 0
    }
  },
  entryDate: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'entry_date',
    validate: {
      isDate: true
    }
  }
}, {
  tableName: 'products', // ⬅️ ¡IMPORTANTE! Forzar nombre de tabla en minúscula
  timestamps: true,
  underscored: true, // Usar snake_case para campos automáticos
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Product;