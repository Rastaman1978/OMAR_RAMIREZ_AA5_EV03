// ============================================================
// models/Usuario.js - Modelo de Usuario para Merka Fresh
// Almacena los datos de los clientes registrados en el sistema
// ============================================================

const mongoose = require('mongoose');

const UsuarioSchema = new mongoose.Schema({
  // Nombre completo del cliente
  nombre: {
    type: String,
    required: true,
    trim: true
  },

  // Correo electrónico - único e identificador principal
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  // Contraseña encriptada con bcrypt
  contrasena: {
    type: String,
    required: true
  },

  // Rol del usuario en el sistema (cliente o administrador)
  rol: {
    type: String,
    enum: ['cliente', 'admin'],
    default: 'cliente'
  },

  // Fecha en que se registró el usuario
  fechaRegistro: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Usuario', UsuarioSchema);
