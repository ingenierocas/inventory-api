const express = require('express');
const router = express.Router();
const { 
  getAllProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct 
} = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateProduct } = require('../middleware/validation');

// Rutas públicas
router.get('/', getAllProducts);
router.get('/:id', getProductById); // ✅ Correcto: parámetro con nombre

// Rutas protegidas - solo admin
router.post('/', authenticate, authorize('admin'), validateProduct, createProduct);
router.put('/:id', authenticate, authorize('admin'), validateProduct, updateProduct); // ✅ Correcto
router.delete('/:id', authenticate, authorize('admin'), deleteProduct); // ✅ Correcto

module.exports = router;