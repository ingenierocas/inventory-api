// server.js - Versión simplificada y corregida
require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

// Configuración mínima para empezar
const startServer = async () => {
  try {
    console.log('🔧 Iniciando servidor...');
    
    // Verificar conexión a la base de datos
    try {
      await sequelize.authenticate();
      console.log('✅ Conexión a la base de datos OK');
    } catch (dbError) {
      console.warn('⚠️  Error de base de datos:', dbError.message);
      console.log('🔄 Continuando sin base de datos...');
    }

    // Iniciar servidor sin sincronización automática
    app.listen(PORT, () => {
      console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
      console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Error crítico al iniciar servidor:', error.message);
    process.exit(1);
  }
};

// Manejo básico de señales
process.on('SIGINT', () => {
  console.log('\n⏹️  Apagando servidor...');
  process.exit(0);
});

startServer();