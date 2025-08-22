const express = require('express');
const router = express.Router();
const { 
  getAllPurchases, 
  getUserPurchases, 
  getPurchaseById, 
  createPurchase 
} = require('../controllers/purchaseController');
const { authenticate, authorize } = require('../middleware/auth');
const { validatePurchase } = require('../middleware/validation');

// Todas las rutas requieren autenticación
router.use(authenticate);

// Rutas para clientes
router.get('/my-purchases', authorize('client'), getUserPurchases);
router.get('/my-purchases/:id', authorize('client'), getPurchaseById); // ✅ Correcto
router.post('/', authorize('client'), validatePurchase, createPurchase);

// Rutas para administradores
router.get('/', authorize('admin'), getAllPurchases);
router.get('/:id', authorize('admin'), getPurchaseById); // ✅ Correcto

module.exports = router;