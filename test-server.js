// test-server.js - Servidor mínimo para debug
require('dotenv').config();
const express = require('express');
const app = express();
const PORT = 3001;

// Solo las rutas básicas
app.get('/', (req, res) => {
  res.json({ message: 'Test server working' });
});

app.listen(PORT, () => {
  console.log(`✅ Test server running on port ${PORT}`);
});