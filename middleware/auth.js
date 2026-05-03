// ============================================================
// middleware/auth.js - Middleware de autenticación JWT
// Verifica que el token enviado en el header sea válido
// Protege las rutas que requieren usuario autenticado
// ============================================================

const jwt = require('jsonwebtoken');

const CLAVE_SECRETA = 'merkafresh_clave_secreta_2024';

const verificarToken = (req, res, next) => {
  // El token se envía en el header: Authorization: Bearer <token>
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
  }

  // Extraer el token quitando el prefijo "Bearer "
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Formato de token inválido. Use: Bearer <token>' });
  }

  try {
    // Verificar y decodificar el token
    const decoded = jwt.verify(token, CLAVE_SECRETA);

    // Adjuntar la info del usuario al request para uso posterior
    req.usuario = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado.' });
  }
};

module.exports = { verificarToken, CLAVE_SECRETA };
