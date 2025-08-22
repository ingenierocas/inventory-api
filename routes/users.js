const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getCurrentUser,
  updateCurrentUser
} = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateUserRegistration } = require('../middleware/validation');

// Todas las rutas requieren autenticación
router.use(authenticate);

// Rutas para el usuario actual
router.get('/me', getCurrentUser);
router.put('/me', updateCurrentUser);

// Rutas para administradores (gestión de usuarios)
router.get('/', authorize('admin'), getAllUsers);
router.get('/:id', authorize('admin'), getUserById); // ✅ Correcto
router.put('/:id', authorize('admin'), validateUserRegistration, updateUser); // ✅ Correcto
router.delete('/:id', authorize('admin'), deleteUser); // ✅ Correcto

module.exports = router;