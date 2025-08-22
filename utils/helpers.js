const logger = require('./logger');

// Formatear respuestas API consistentes
const successResponse = (data, message = 'Operación exitosa') => {
  return {
    success: true,
    message,
    data
  };
};

const errorResponse = (message, errors = null) => {
  return {
    success: false,
    message,
    errors
  };
};

// Validar permisos de usuario
const checkUserPermission = (currentUser, targetUserId, requiredRole = null) => {
  // Admin puede acceder a cualquier recurso
  if (currentUser.role === 'admin') {
    return true;
  }

  // Si se requiere un rol específico
  if (requiredRole && currentUser.role !== requiredRole) {
    return false;
  }

  // Usuario solo puede acceder a sus propios recursos
  return currentUser.id === parseInt(targetUserId);
};

// Formatear fechas
const formatDate = (date, format = 'es-ES') => {
  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return new Date(date).toLocaleDateString(format, options);
};

// Generar números de lote únicos
const generateBatchNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `LOTE-${timestamp}-${random}`;
};

// Calcular totales de compra
const calculatePurchaseTotals = (items) => {
  let subtotal = 0;
  let tax = 0;
  let total = 0;

  items.forEach(item => {
    subtotal += item.subtotal;
  });

  tax = subtotal * 0.15; // 15% de impuesto
  total = subtotal + tax;

  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    total: parseFloat(total.toFixed(2))
  };
};

// Validar stock disponible
const validateStock = async (productId, requestedQuantity) => {
  try {
    const product = await Product.findByPk(productId);
    if (!product) {
      return { valid: false, message: 'Producto no encontrado' };
    }

    if (product.quantityAvailable < requestedQuantity) {
      return {
        valid: false,
        message: `Stock insuficiente. Disponible: ${product.quantityAvailable}`
      };
    }

    return { valid: true, product };
  } catch (error) {
    logger.error('Error validando stock:', error);
    return { valid: false, message: 'Error validando stock' };
  }
};

module.exports = {
  successResponse,
  errorResponse,
  checkUserPermission,
  formatDate,
  generateBatchNumber,
  calculatePurchaseTotals,
  validateStock
};