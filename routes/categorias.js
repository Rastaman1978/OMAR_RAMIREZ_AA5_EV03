// ============================================================
// routes/categorias.js - Rutas de Categorías para Merka Fresh
//
// GET  /api/categorias      → Listar todas las categorías
// POST /api/categorias      → Crear nueva categoría
// ============================================================

const express   = require('express');
const Categoria = require('../models/Categoria');
const { verificarToken } = require('../middleware/auth');

const router = express.Router();

// ============================================================
// GET /api/categorias
// Retorna todas las categorías activas del supermercado
// No requiere autenticación (consulta pública)
// ============================================================
router.get('/', async (req, res) => {
  try {
    // Buscar solo las categorías activas
    const categorias = await Categoria.find({ activa: true });

    res.status(200).json({
      total: categorias.length,
      categorias
    });

  } catch (error) {
    console.error('Error al listar categorías:', error);
    res.status(500).json({ error: 'Error interno al obtener las categorías.' });
  }
});

// ============================================================
// POST /api/categorias
// Permite crear una nueva categoría (requiere autenticación)
// Solo usuarios autenticados pueden crear categorías
// ============================================================
router.post('/', verificarToken, async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;

    // Validar que el nombre esté presente
    if (!nombre) {
      return res.status(400).json({ error: 'El nombre de la categoría es obligatorio.' });
    }

    // Verificar que no exista ya una categoría con ese nombre
    const existente = await Categoria.findOne({ nombre });
    if (existente) {
      return res.status(400).json({ error: 'Ya existe una categoría con ese nombre.' });
    }

    // Crear y guardar la nueva categoría
    const nuevaCategoria = new Categoria({ nombre, descripcion });
    await nuevaCategoria.save();

    res.status(201).json({
      mensaje: 'Categoría creada exitosamente.',
      categoria: nuevaCategoria
    });

  } catch (error) {
    console.error('Error al crear categoría:', error);
    res.status(500).json({ error: 'Error interno al crear la categoría.' });
  }
});

module.exports = router;
"# Modulo categorias" 
