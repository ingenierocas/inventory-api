const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Validaciones para usuarios
const validateUserRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres')
    .escape(),
  body('email')
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('role')
    .optional()
    .isIn(['admin', 'client'])
    .withMessage('El rol debe ser admin o client'),
  handleValidationErrors
];

const validateUserLogin = [
  body('email')
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es requerida'),
  handleValidationErrors
];

// Validaciones para productos
const validateProduct = [
  body('batchNumber')
    .notEmpty()
    .withMessage('El número de lote es requerido'),
  body('name')
    .isLength({ min: 2, max: 255 })
    .withMessage('El nombre debe tener entre 2 y 255 caracteres'),
  body('price')
    .isDecimal({ min: 0 })
    .withMessage('El precio debe ser un número decimal positivo'),
  body('quantityAvailable')
    .isInt({ min: 0 })
    .withMessage('La cantidad disponible debe ser un número entero positivo'),
  body('entryDate')
    .isISO8601()
    .withMessage('La fecha de ingreso debe ser una fecha válida'),
  handleValidationErrors
];

// Validaciones para compras
const validatePurchase = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Debe haber al menos un producto en la compra'),
  body('items.*.productId')
    .isInt({ min: 1 })
    .withMessage('Cada item debe tener un ID de producto válido'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Cada item debe tener una cantidad válida'),
  handleValidationErrors
];

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateProduct,
  validatePurchase,
  handleValidationErrors
};