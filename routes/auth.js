const express = require('express');
const router = express.Router();
const { register, login, verifyToken } = require('../controllers/authController');
const { validateUserRegistration, validateUserLogin } = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');

// Rutas correctas - sin parámetros problemáticos
router.post('/register', validateUserRegistration, register);
router.post('/login', validateUserLogin, login);
router.get('/verify', authenticate, verifyToken);

module.exports = router;