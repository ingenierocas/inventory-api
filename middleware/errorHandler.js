const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  logger.error(err);

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    return res.status(400).json({ error: message });
  }

  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    const message = 'El recurso ya existe';
    return res.status(400).json({ error: message });
  }

  // Sequelize foreign key constraint error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    const message = 'Error de referencia en la base de datos';
    return res.status(400).json({ error: message });
  }

  // JWT error
  if (err.name === 'JsonWebTokenError') {
    const message = 'Token inválido';
    return res.status(401).json({ error: message });
  }

  // Default to 500 server error
  res.status(error.statusCode || 500).json({
    error: error.message || 'Error interno del servidor'
  });
};

module.exports = { errorHandler };