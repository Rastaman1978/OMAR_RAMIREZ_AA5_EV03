// ============================================================
// routes/carrito.js - Rutas del Carrito de Compras
//
// POST   /api/carrito              → Agregar producto al carrito
// GET    /api/carrito/:usuarioId   → Ver carrito del usuario
// DELETE /api/carrito/:productoId  → Eliminar producto del carrito
// ============================================================

const express  = require('express');
const Carrito  = require('../models/Carrito');
const Producto = require('../models/Producto');
const { verificarToken } = require('../middleware/auth');

const router = express.Router();

// ============================================================
// POST /api/carrito
// Agrega un producto al carrito del usuario autenticado.
// Si el producto ya está, aumenta la cantidad.
// Si el carrito no existe, lo crea automáticamente.
// ============================================================
router.post('/', verificarToken, async (req, res) => {
  try {
    const { productoId, cantidad } = req.body;
    const usuarioId = req.usuario.id; // Extraído del token JWT

    // Validar campos requeridos
    if (!productoId || !cantidad || cantidad < 1) {
      return res.status(400).json({ error: 'Se requiere productoId y una cantidad mínima de 1.' });
    }

    // Verificar que el producto existe y está activo
    const producto = await Producto.findById(productoId);
    if (!producto || producto.estado !== 'activo') {
      return res.status(404).json({ error: 'Producto no encontrado o no disponible.' });
    }

    // Verificar stock disponible
    if (producto.stock < cantidad) {
      return res.status(400).json({
        error: `Stock insuficiente. Disponible: ${producto.stock} unidades.`
      });
    }

    // Buscar o crear el carrito del usuario
    let carrito = await Carrito.findOne({ usuario: usuarioId });

    if (!carrito) {
      // Crear nuevo carrito si el usuario no tiene uno
      carrito = new Carrito({ usuario: usuarioId, items: [] });
    }

    // Verificar si el producto ya está en el carrito
    const itemExistente = carrito.items.find(
      item => item.producto.toString() === productoId
    );

    if (itemExistente) {
      // Si ya existe, sumar la cantidad
      itemExistente.cantidad += cantidad;
    } else {
      // Si es nuevo, agregar el ítem con el precio actual
      carrito.items.push({
        producto: productoId,
        cantidad,
        precioUnitario: producto.precio
      });
    }

    // Actualizar fecha de modificación y guardar
    carrito.actualizadoEn = Date.now();
    await carrito.save();

    // Poblar los datos del producto para la respuesta
    await carrito.populate('items.producto', 'nombre precio imagen');

    res.status(200).json({
      mensaje: 'Producto agregado al carrito.',
      carrito
    });

  } catch (error) {
    console.error('Error al agregar al carrito:', error);
    res.status(500).json({ error: 'Error interno al agregar el producto al carrito.' });
  }
});

// ============================================================
// GET /api/carrito/:usuarioId
// Retorna el carrito completo de un usuario específico.
// Muestra los productos con nombre, precio e imagen.
// ============================================================
router.get('/:usuarioId', verificarToken, async (req, res) => {
  try {
    const carrito = await Carrito
      .findOne({ usuario: req.params.usuarioId })
      .populate('items.producto', 'nombre precio imagen estado');

    if (!carrito) {
      return res.status(200).json({ mensaje: 'El carrito está vacío.', items: [] });
    }

    // Calcular el total del carrito
    const total = carrito.items.reduce((suma, item) => {
      return suma + (item.precioUnitario * item.cantidad);
    }, 0);

    res.status(200).json({
      carrito,
      totalItems: carrito.items.length,
      totalPrecio: total
    });

  } catch (error) {
    console.error('Error al obtener carrito:', error);
    res.status(500).json({ error: 'Error interno al obtener el carrito.' });
  }
});

// ============================================================
// DELETE /api/carrito/:productoId
// Elimina un producto específico del carrito del usuario.
// El usuario autenticado solo puede modificar su propio carrito.
// ============================================================
router.delete('/:productoId', verificarToken, async (req, res) => {
  try {
    const usuarioId = req.usuario.id;

    const carrito = await Carrito.findOne({ usuario: usuarioId });

    if (!carrito) {
      return res.status(404).json({ error: 'No se encontró el carrito del usuario.' });
    }

    // Filtrar los items para eliminar el producto indicado
    const longitudAntes = carrito.items.length;
    carrito.items = carrito.items.filter(
      item => item.producto.toString() !== req.params.productoId
    );

    if (carrito.items.length === longitudAntes) {
      return res.status(404).json({ error: 'El producto no se encontró en el carrito.' });
    }

    await carrito.save();

    res.status(200).json({
      mensaje: 'Producto eliminado del carrito.',
      carrito
    });

  } catch (error) {
    console.error('Error al eliminar del carrito:', error);
    res.status(500).json({ error: 'Error interno al eliminar el producto del carrito.' });
  }
});

module.exports = router;
"# Modulo carrito" 
