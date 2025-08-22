const jwt = require('jsonwebtoken');
const { User } = require('../models');
const logger = require('../utils/logger');

// Configuración de JWT
const JWT_CONFIG = {
  expiresIn: '7d',
  issuer: 'inventory-api',
  audience: 'inventory-users'
};

// Generar token JWT
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user.id,
      email: user.email,
      role: user.role 
    },
    process.env.JWT_SECRET,
    JWT_CONFIG
  );
};

// Registrar usuario
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validaciones adicionales
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Nombre, email y contraseña son requeridos' });
    }

    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'El usuario ya existe' });
    }

    // Validar rol
    const validRole = role && ['admin', 'client'].includes(role) ? role : 'client';

    // Crear usuario
    const user = await User.create({
      name,
      email,
      password,
      role: validRole
    });

    // Generar token
    const token = generateToken(user);

    logger.info(`Usuario registrado: ${user.email} con rol: ${user.role}`);

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('Error en registro:', error);
    
    // Manejar errores de Sequelize
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map(err => err.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'El email ya está en uso' });
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Login de usuario
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validaciones
    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    // Verificar si el usuario existe
    const user = await User.findOne({ where: { email } });
    if (!user) {
      logger.warn(`Intento de login fallido: email ${email} no existe`);
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Verificar contraseña
    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      logger.warn(`Intento de login fallido: contraseña incorrecta para ${email}`);
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Generar token
    const token = generateToken(user);

    logger.info(`Usuario logueado exitosamente: ${user.email}`);

    res.json({
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('Error en login:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// Verificar token (endpoint adicional)
const verifyToken = async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ valid: false, error: 'Token no proporcionado' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(401).json({ valid: false, error: 'Usuario no encontrado' });
    }

    res.json({ 
      valid: true, 
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      expiresAt: new Date(decoded.exp * 1000)
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ valid: false, error: 'Token expirado' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ valid: false, error: 'Token inválido' });
    }
    res.status(401).json({ valid: false, error: 'Error verificando token' });
  }
};

module.exports = { register, login, verifyToken };