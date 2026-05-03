// ============================================================
// routes/usuarios.js - Rutas de Usuarios para Merka Fresh
//
// POST /api/usuarios/registro → Registrar nuevo cliente
// POST /api/usuarios/login    → Iniciar sesión y obtener token
// ============================================================

const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const Usuario  = require('../models/Usuario');
const { CLAVE_SECRETA } = require('../middleware/auth');

const router = express.Router();

// ============================================================
// POST /api/usuarios/registro
// Permite registrar un nuevo cliente en Merka Fresh
// Valida que el email no exista y encripta la contraseña
// ============================================================
router.post('/registro', async (req, res) => {
  try {
    const { nombre, email, contrasena } = req.body;

    // Validar que todos los campos requeridos estén presentes
    if (!nombre || !email || !contrasena) {
      return res.status(400).json({ error: 'Los campos nombre, email y contrasena son obligatorios.' });
    }

    // Verificar si ya existe un usuario con ese email
    const usuarioExistente = await Usuario.findOne({ email });
    if (usuarioExistente) {
      return res.status(400).json({ error: 'Ya existe un usuario registrado con ese email.' });
    }

    // Encriptar la contraseña antes de guardarla (10 rondas de salt)
    const contrasenaHash = await bcrypt.hash(contrasena, 10);

    // Crear y guardar el nuevo usuario
    const nuevoUsuario = new Usuario({ nombre, email, contrasena: contrasenaHash });
    await nuevoUsuario.save();

    res.status(201).json({
      mensaje: 'Usuario registrado exitosamente.',
      usuario: {
        id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        email: nuevoUsuario.email,
        rol: nuevoUsuario.rol,
        fechaRegistro: nuevoUsuario.fechaRegistro
      }
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error interno del servidor al registrar el usuario.' });
  }
});

// ============================================================
// POST /api/usuarios/login
// Permite iniciar sesión con email y contraseña
// Retorna un token JWT válido por 24 horas
// ============================================================
router.post('/login', async (req, res) => {
  try {
    const { email, contrasena } = req.body;

    // Validar que email y contraseña estén presentes
    if (!email || !contrasena) {
      return res.status(400).json({ error: 'Email y contraseña son obligatorios.' });
    }

    // Buscar el usuario por email
    const usuario = await Usuario.findOne({ email });
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    // Comparar la contraseña ingresada con el hash almacenado
    const esValida = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!esValida) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    // Generar token JWT con información básica del usuario
    const token = jwt.sign(
      { id: usuario._id, email: usuario.email, rol: usuario.rol },
      CLAVE_SECRETA,
      { expiresIn: '24h' }
    );

    res.status(200).json({
      mensaje: 'Inicio de sesión exitoso.',
      token,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error interno del servidor al iniciar sesión.' });
  }
});

module.exports = router;
"# Modulo usuarios" 
