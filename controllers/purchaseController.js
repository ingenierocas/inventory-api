const { Purchase, PurchaseItem, Product, User } = require('../models');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

// Importar directamente la instancia de sequelize desde los modelos
const { sequelize } = require('../models');

const getAllPurchases = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const purchases = await Purchase.findAndCountAll({
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email']
        },
        {
          model: PurchaseItem,
          include: [Product]
        }
      ],
      order: [['purchaseDate', 'DESC']],
      limit: parseInt(limit),
      offset: offset
    });

    res.json({
      purchases: purchases.rows,
      totalPages: Math.ceil(purchases.count / limit),
      currentPage: parseInt(page),
      totalPurchases: purchases.count
    });
  } catch (error) {
    logger.error('Error obteniendo compras:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getUserPurchases = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const purchases = await Purchase.findAndCountAll({
      where: { userId },
      include: [
        {
          model: PurchaseItem,
          include: [Product]
        }
      ],
      order: [['purchaseDate', 'DESC']],
      limit: parseInt(limit),
      offset: offset
    });

    res.json({
      purchases: purchases.rows,
      totalPages: Math.ceil(purchases.count / limit),
      currentPage: parseInt(page),
      totalPurchases: purchases.count
    });
  } catch (error) {
    logger.error('Error obteniendo compras del usuario:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getPurchaseById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const purchase = await Purchase.findOne({
      where: { id },
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email']
        },
        {
          model: PurchaseItem,
          include: [Product]
        }
      ]
    });

    if (!purchase) {
      return res.status(404).json({ error: 'Compra no encontrada' });
    }

    // Solo el admin o el dueño de la compra puede verla
    if (userRole !== 'admin' && purchase.userId !== userId) {
      return res.status(403).json({ error: 'Acceso denegado' });
    }

    res.json(purchase);
  } catch (error) {
    logger.error('Error obteniendo compra:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const createPurchase = async (req, res) => {
  // Usar la instancia de sequelize importada correctamente
  const transaction = await sequelize.transaction();
  
  try {
    const { items } = req.body;
    const userId = req.user.id;

    if (!items || !Array.isArray(items) || items.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ error: 'Debe agregar al menos un producto' });
    }

    let totalAmount = 0;
    const purchaseItems = [];

    // Validar y procesar cada item
    for (const item of items) {
      const product = await Product.findByPk(item.productId, { transaction });
      
      if (!product) {
        await transaction.rollback();
        return res.status(404).json({ error: `Producto con ID ${item.productId} no encontrado` });
      }

      if (product.quantityAvailable < item.quantity) {
        await transaction.rollback();
        return res.status(400).json({ 
          error: `Stock insuficiente para el producto: ${product.name}. Disponible: ${product.quantityAvailable}` 
        });
      }

      const subtotal = product.price * item.quantity;
      totalAmount += subtotal;

      purchaseItems.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal
      });

      // Actualizar stock
      product.quantityAvailable -= item.quantity;
      await product.save({ transaction });
    }

    // Crear la compra
    const purchase = await Purchase.create({
      userId,
      totalAmount,
      purchaseDate: new Date()
    }, { transaction });

    // Agregar el ID de compra a cada item
    const itemsWithPurchaseId = purchaseItems.map(item => ({
      ...item,
      purchaseId: purchase.id
    }));

    // Crear los items de compra
    await PurchaseItem.bulkCreate(itemsWithPurchaseId, { transaction });

    await transaction.commit();

    // Obtener la compra completa con sus relaciones
    const completePurchase = await Purchase.findByPk(purchase.id, {
      include: [
        {
          model: PurchaseItem,
          include: [Product]
        }
      ]
    });

    logger.info(`Compra creada: ${purchase.id} por usuario ${userId}`);

    res.status(201).json({
      message: 'Compra realizada exitosamente',
      purchase: completePurchase
    });
  } catch (error) {
    await transaction.rollback();
    logger.error('Error creando compra:', error);
    
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map(err => err.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  getAllPurchases,
  getUserPurchases,
  getPurchaseById,
  createPurchase
};