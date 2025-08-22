'use strict';

const Sequelize = require('sequelize');
const sequelize = require('../config/database');
const User = require('./user');
const Product = require('./product');
const Purchase = require('./purchase');
const PurchaseItem = require('./purchaseItem');

// Definir relaciones
User.hasMany(Purchase, { foreignKey: 'userId' });
Purchase.belongsTo(User, { foreignKey: 'userId' });

Purchase.hasMany(PurchaseItem, { foreignKey: 'purchaseId' });
PurchaseItem.belongsTo(Purchase, { foreignKey: 'purchaseId' });

Product.hasMany(PurchaseItem, { foreignKey: 'productId' });
PurchaseItem.belongsTo(Product, { foreignKey: 'productId' });

// Definir relaciones
User.hasMany(Purchase, { 
  foreignKey: 'user_id', // Usar snake_case para el nombre de la columna
  as: 'purchases'
});

Purchase.belongsTo(User, { 
  foreignKey: 'user_id', // Usar snake_case para el nombre de la columna
  as: 'user'
});

Purchase.hasMany(PurchaseItem, { 
  foreignKey: 'purchase_id', // Usar snake_case para el nombre de la columna
  as: 'purchaseItems'
});

PurchaseItem.belongsTo(Purchase, { 
  foreignKey: 'purchase_id', // Usar snake_case para el nombre de la columna
  as: 'purchase'
});

Product.hasMany(PurchaseItem, { 
  foreignKey: 'product_id', // Usar snake_case para el nombre de la columna
  as: 'purchaseItems'
});

PurchaseItem.belongsTo(Product, { 
  foreignKey: 'product_id', // Usar snake_case para el nombre de la columna
  as: 'product'
});

// Objeto db para exportar
const db = {
  sequelize,
  Sequelize,
  User,
  Product,
  Purchase,
  PurchaseItem
};

module.exports = db;