// ============================================================
// routes/productos.js - Rutas de Productos para Merka Fresh
//
// GET    /api/productos          → Listar todos los productos
// GET    /api/productos/:id      → Obtener producto por ID
// POST   /api/productos          → Crear nuevo producto
// PUT    /api/productos/:id      → Actualizar producto completo
// PATCH  /api/productos/:id/estado → Cambiar estado (activo/inactivo)
// ============================================================

const express  = require('express');
const Producto = require('../models/Producto');
const { verificarToken } = require('../middleware/auth');

const router = express.Router();

// ============================================================
// GET /api/productos
// Lista todos los productos activos del supermercado
// Opcionalmente filtra por categoría: ?categoria=<id>
// No requiere autenticación (catálogo público)
// ============================================================
router.get('/', async (req, res) => {
  try {
    const filtro = { estado: 'activo' };

    // Si se pasa ?categoria=<id>, filtrar por esa categoría
    if (req.query.categoria) {
      filtro.categoria = req.query.categoria;
    }

    // Poblar el campo categoria para obtener su nombre
    const productos = await Producto.find(filtro).populate('categoria', 'nombre');

    res.status(200).json({
      total: productos.length,
      productos
    });

  } catch (error) {
    console.error('Error al listar productos:', error);
    res.status(500).json({ error: 'Error interno al obtener los productos.' });
  }
});

// ============================================================
// GET /api/productos/:id
// Obtiene el detalle de un producto específico por su ID
// Incluye información de la categoría asociada
// ============================================================
router.get('/:id', async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id).populate('categoria', 'nombre descripcion');

    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    res.status(200).json(producto);

  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({ error: 'Error interno al obtener el producto.' });
  }
});

// ============================================================
// POST /api/productos
// Crea un nuevo producto en el catálogo del supermercado
// Requiere autenticación (solo empleados/admin)
// ============================================================
router.post('/', verificarToken, async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, categoria, imagen } = req.body;

    // Validar campos obligatorios
    if (!nombre || !precio || !categoria) {
      return res.status(400).json({ error: 'Los campos nombre, precio y categoria son obligatorios.' });
    }

    // Crear y guardar el nuevo producto
    const nuevoProducto = new Producto({
      nombre,
      descripcion,
      precio,
      stock: stock || 0,
      categoria,
      imagen: imagen || ''
    });

    await nuevoProducto.save();

    res.status(201).json({
      mensaje: 'Producto creado exitosamente.',
      producto: nuevoProducto
    });

  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ error: 'Error interno al crear el producto.' });
  }
});

// ============================================================
// PUT /api/productos/:id
// Actualiza todos los campos de un producto existente
// Se usa cuando se modifica información general del producto
// Requiere autenticación
// ============================================================
router.put('/:id', verificarToken, async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, categoria, imagen } = req.body;

    // Actualizar el producto y devolver la versión nueva
    const productoActualizado = await Producto.findByIdAndUpdate(
      req.params.id,
      { nombre, descripcion, precio, stock, categoria, imagen },
      { new: true, runValidators: true }
    );

    if (!productoActualizado) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    res.status(200).json({
      mensaje: 'Producto actualizado exitosamente.',
      producto: productoActualizado
    });

  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ error: 'Error interno al actualizar el producto.' });
  }
});

// ============================================================
// PATCH /api/productos/:id/estado
// Cambia el estado del producto entre "activo" e "inactivo"
// En lugar de eliminar el producto, se desactiva (soft delete)
// Requiere autenticación
// ============================================================
router.patch('/:id/estado', verificarToken, async (req, res) => {
  try {
    const { estado } = req.body;

    // Validar que el estado sea uno de los valores permitidos
    if (!estado || !['activo', 'inactivo'].includes(estado)) {
      return res.status(400).json({ error: 'El estado debe ser "activo" o "inactivo".' });
    }

    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      { estado },
      { new: true }
    );

    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    res.status(200).json({
      mensaje: `Estado del producto cambiado a "${estado}".`,
      producto
    });

  } catch (error) {
    console.error('Error al cambiar estado del producto:', error);
    res.status(500).json({ error: 'Error interno al cambiar el estado.' });
  }
});

module.exports = router;
"# Modulo productos" 
