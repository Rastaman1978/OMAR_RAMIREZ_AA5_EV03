// ============================================================
// models/Categoria.js - Modelo de Categoría para Merka Fresh
// Permite clasificar los productos del supermercado
// Ejemplo: Frutas, Lácteos, Carnes, Bebidas, Panadería
// ============================================================

const mongoose = require('mongoose');

const CategoriaSchema = new mongoose.Schema({
  // Nombre de la categoría (ej: "Frutas y Verduras")
  nombre: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },

  // Descripción opcional de qué productos incluye
  descripcion: {
    type: String,
    trim: true
  },

  // Estado para activar/desactivar categorías sin eliminarlas
  activa: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Categoria', CategoriaSchema);
