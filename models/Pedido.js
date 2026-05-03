// ============================================================
// models/Pedido.js - Modelo de Pedido para Merka Fresh
// Registra los pedidos confirmados por los usuarios.
// Una vez creado el pedido, el carrito queda vacío.
// ============================================================

const mongoose = require('mongoose');

// Sub-esquema del detalle de cada producto en el pedido
const DetallePedidoSchema = new mongoose.Schema({
  // Referencia al producto comprado
  producto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Producto',
    required: true
  },

  // Cantidad comprada
  cantidad: {
    type: Number,
    required: true,
    min: 1
  },

  // Precio al momento de la compra (histórico)
  precioUnitario: {
    type: Number,
    required: true
  }
});

const PedidoSchema = new mongoose.Schema({
  // Usuario que realizó el pedido
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },

  // Lista de productos comprados con sus cantidades y precios
  productos: [DetallePedidoSchema],

  // Valor total del pedido calculado
  total: {
    type: Number,
    required: true,
    min: 0
  },

  // Estado actual del pedido
  estado: {
    type: String,
    enum: ['pendiente', 'en proceso', 'enviado', 'entregado', 'cancelado'],
    default: 'pendiente'
  },

  // Dirección de entrega del cliente
  direccionEntrega: {
    type: String,
    required: true,
    trim: true
  },

  // Fecha y hora en que se realizó el pedido
  fechaPedido: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Pedido', PedidoSchema);
