module.exports = function authorizeRole(...allowedRoles) {
  const normalizedAllowedRoles = allowedRoles
    .flat()
    .map((role) => String(role).toLowerCase().trim())
    .filter(Boolean);

  return function roleGuard(req, res, next) {
    if (!req.user) {
      return res.status(401).json({ error: 'Acceso denegado. Usuario no autenticado.' });
    }

    const userRole = req.user.role ? String(req.user.role).toLowerCase().trim() : '';

    if (!userRole) {
      return res.status(403).json({ error: 'Acceso denegado. El usuario no tiene un rol asignado.' });
    }

    if (normalizedAllowedRoles.length > 0 && !normalizedAllowedRoles.includes(userRole)) {
      return res.status(403).json({
        error: `Acceso denegado. Se requiere uno de los siguientes roles: ${normalizedAllowedRoles.join(', ')}.`
      });
    }

    return next();
  };
};