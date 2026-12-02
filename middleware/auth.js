const jwt = require('jsonwebtoken');

module.exports = function auth(req, res, next) {
  const authHeader = req.header('Authorization');

  if (!authHeader || typeof authHeader !== 'string') {
    return res.status(401).json({ error: 'Acceso denegado. Token no provisto.' });
  }

  const parts = authHeader.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer' || !parts[1]) {
    return res.status(401).json({ error: 'Formato de token inválido. Use: Bearer <token>.' });
  }

  const token = parts[1];

  if (!process.env.JWT_SECRET) {
    console.error('Error de configuración: JWT_SECRET no está definido en el entorno.');
    return res.status(500).json({ error: 'Error interno de configuración de autenticación.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded || !decoded._id) {
      return res.status(403).json({ error: 'Token inválido: payload incompleto.' });
    }

    req.user = {
      _id: decoded._id,
      role: decoded.role || 'user'
    };

    return next();
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Token expirado. Inicie sesión nuevamente.'
        : 'Token inválido.';
    return res.status(403).json({ error: message });
  }
};