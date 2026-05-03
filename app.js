// ============================================================
// app.js - Servidor principal de Merka Fresh Online
// Proyecto: GA7-220501096-AA5-EV03
// Estudiante: Omar Lisandro Ramirez
// Programa: ADSO - SENA
// ============================================================

const express    = require('express');
const mongoose   = require('mongoose');
const bodyParser = require('body-parser');

// ---- Importación de rutas ----
const usuariosRoutes   = require('./routes/usuarios');
const productosRoutes  = require('./routes/productos');
const categoriasRoutes = require('./routes/categorias');
const carritoRoutes    = require('./routes/carrito');
const pedidosRoutes    = require('./routes/pedidos');

const app  = express();
const PORT = 10000;

// ---- Middleware: parseo de JSON ----
app.use(bodyParser.json());

// ---- Conexión a MongoDB local ----
mongoose.connect('mongodb://localhost:27017/merkafresh')
  .then(() => console.log('✅ Conectado a MongoDB - Base de datos: merkafresh'))
  .catch(err => console.error('❌ Error de conexión a MongoDB:', err));

// ---- Registro de rutas ----
app.use('/api/usuarios',   usuariosRoutes);
app.use('/api/productos',  productosRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/carrito',    carritoRoutes);
app.use('/api/pedidos',    pedidosRoutes);

// ---- Ruta raíz de bienvenida ----
app.get('/', (req, res) => {
  res.json({
    mensaje: '🛒 Bienvenido a la API de Merka Fresh Online',
    version: '1.0.0',
    endpoints: [
      '/api/usuarios',
      '/api/productos',
      '/api/categorias',
      '/api/carrito',
      '/api/pedidos'
    ]
  });
});

// ---- Inicio del servidor ----
app.listen(PORT, () => {
  console.log(`🚀 Servidor Merka Fresh corriendo en http://localhost:${PORT}`);
});
