// ============================================================
// routes/pedidos.js - Rutas de Pedidos para Merka Fresh
//
// POST /api/pedidos              → Crear pedido desde el carrito
// GET  /api/pedidos/:usuarioId   → Ver pedidos de un usuario
// ============================================================

const express  = require('express');
const Pedido   = require('../models/Pedido');
const Carrito  = require('../models/Carrito');
const Producto = require('../models/Producto');
const { verificarToken } = require('../middleware/auth');

const router = express.Router();

// ============================================================
// POST /api/pedidos
// Crea un pedido tomando los productos del carrito activo.
// Descuenta el stock de cada producto.
// Vacía el carrito al confirmar el pedido.
// ============================================================
router.post('/', verificarToken, async (req, res) => {
  try {
    const { direccionEntrega } = req.body;
    const usuarioId = req.usuario.id; // Extraído del token JWT

    // Validar que se proporcione dirección de entrega
    if (!direccionEntrega) {
      return res.status(400).json({ error: 'La dirección de entrega es obligatoria.' });
    }

    // Obtener el carrito del usuario con datos del producto
    const carrito = await Carrito.findOne({ usuario: usuarioId })
      .populate('items.producto');

    if (!carrito || carrito.items.length === 0) {
      return res.status(400).json({ error: 'El carrito está vacío. Agrega productos antes de pedir.' });
    }

    // Construir el arreglo de productos del pedido y calcular total
    let total = 0;
    const productosPedido = [];

    for (const item of carrito.items) {
      const producto = item.producto;

      // Verificar stock disponible para cada producto
      if (producto.stock < item.cantidad) {
        return res.status(400).json({
          error: `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}`
        });
      }

      productosPedido.push({
        producto: producto._id,
        cantidad: item.cantidad,
        precioUnitario: item.precioUnitario
      });

      total += item.precioUnitario * item.cantidad;

      // Descontar el stock del producto
      await Producto.findByIdAndUpdate(producto._id, {
        $inc: { stock: -item.cantidad }
      });
    }

    // Crear el pedido con los datos del carrito
    const nuevoPedido = new Pedido({
      usuario: usuarioId,
      productos: productosPedido,
      total,
      direccionEntrega
    });

    await nuevoPedido.save();

    // Vaciar el carrito después de confirmar el pedido
    carrito.items = [];
    await carrito.save();

    res.status(201).json({
      mensaje: 'Pedido creado exitosamente.',
      pedido: nuevoPedido
    });

  } catch (error) {
    console.error('Error al crear pedido:', error);
    res.status(500).json({ error: 'Error interno al crear el pedido.' });
  }
});

// ============================================================
// GET /api/pedidos/:usuarioId
// Retorna todos los pedidos realizados por un usuario.
// Incluye el detalle de cada producto y el estado del pedido.
// ============================================================
router.get('/:usuarioId', verificarToken, async (req, res) => {
  try {
    const pedidos = await Pedido
      .find({ usuario: req.params.usuarioId })
      .populate('productos.producto', 'nombre precio imagen')
      .sort({ fechaPedido: -1 }); // Más recientes primero

    res.status(200).json({
      total: pedidos.length,
      pedidos
    });

  } catch (error) {
    console.error('Error al obtener pedidos:', error);
    res.status(500).json({ error: 'Error interno al obtener los pedidos.' });
  }
});

module.exports = router;
"# Modulo pedidos" 
