// ============================================================
// models/Producto.js - Modelo de Producto para Merka Fresh
// Representa cada artículo disponible en el supermercado online
// ============================================================

const mongoose = require('mongoose');

const ProductoSchema = new mongoose.Schema({
  // Nombre del producto (ej: "Leche entera 1L")
  nombre: {
    type: String,
    required: true,
    trim: true
  },

  // Descripción detallada del producto
  descripcion: {
    type: String,
    trim: true
  },

  // Precio en pesos colombianos
  precio: {
    type: Number,
    required: true,
    min: 0
  },

  // Unidades disponibles en inventario
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },

  // Referencia a la categoría a la que pertenece
  categoria: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Categoria',
    required: true
  },

  // URL de la imagen del producto
  imagen: {
    type: String,
    default: ''
  },

  // Estado del producto: activo (visible) o inactivo (oculto)
  estado: {
    type: String,
    enum: ['activo', 'inactivo'],
    default: 'activo'
  },

  // Fecha de creación del producto
  fechaCreacion: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Producto', ProductoSchema);
