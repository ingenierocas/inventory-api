// app.js - Versión segura y minimalista
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');

const app = express();

// 1. Middlewares básicos (EN ESTE ORDEN)
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 2. Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP'
});
app.use(limiter);

// 3. Logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl} - ${req.ip}`);
  next();
});

// 4. RUTAS PRINCIPALES (importadas después de middlewares)
try {
  // Importar rutas de manera segura
  const authRoutes = require('./routes/auth');
  const productRoutes = require('./routes/products');
  const purchaseRoutes = require('./routes/purchases');
  const userRoutes = require('./routes/users');
  
  // Montar rutas
  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/purchases', purchaseRoutes);
  app.use('/api/users', userRoutes);
  
  console.log('✅ Rutas cargadas correctamente');
} catch (routeError) {
  console.error('❌ Error cargando rutas:', routeError.message);
  // Continuar sin las rutas problemáticas
}

// 5. Ruta de salud (siempre funciona)
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Inventory API'
  });
});

// 6. Ruta raíz
app.get('/', (req, res) => {
  res.json({
    message: 'Bienvenido al Sistema de Inventario API',
    version: '1.0.0',
    endpoints: [
      '/api/auth',
      '/api/products', 
      '/api/purchases',
      '/api/users',
      '/health'
    ]
  });
});

// 7. Manejo de errores
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

// 8. Error handler final
app.use((error, req, res, next) => {
  logger.error('Error no manejado:', error);
  res.status(500).json({
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Contacte al administrador'
  });
});

module.exports = app;