// ============================================================
// models/Carrito.js - Modelo de Carrito de Compras
// Cada usuario tiene un carrito activo con sus productos
// El carrito se limpia al confirmar un pedido
// ============================================================

const mongoose = require('mongoose');

// Sub-esquema para cada ítem dentro del carrito
const ItemCarritoSchema = new mongoose.Schema({
  // Referencia al producto agregado
  producto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Producto',
    required: true
  },

  // Cantidad de unidades seleccionadas
  cantidad: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },

  // Precio unitario al momento de agregar (evita cambios futuros)
  precioUnitario: {
    type: Number,
    required: true
  }
});

const CarritoSchema = new mongoose.Schema({
  // Usuario dueño del carrito
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true,
    unique: true // Un carrito por usuario
  },

  // Lista de productos en el carrito
  items: [ItemCarritoSchema],

  // Fecha de última modificación del carrito
  actualizadoEn: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Carrito', CarritoSchema);
