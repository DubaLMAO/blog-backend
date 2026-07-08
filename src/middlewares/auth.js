const jwt = require('jsonwebtoken');

function extractToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

/**
 * Para /me: sin cabecera Authorization -> 400
 * Token presente pero inválido/expirado -> 401
 */
function requireAuthStrict400(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res.status(400).json({
      error: 'missing_authorization_header',
      message: 'Se requiere la cabecera Authorization: Bearer <token>',
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({
      error: 'invalid_token',
      message: 'El token proporcionado es inválido o ha expirado',
    });
  }
}

/**
 * Para /change-password y /feed: sin cabecera Authorization -> 403
 * Token presente pero inválido/expirado -> 401
 */
function requireAuthForbidden403(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res.status(403).json({
      error: 'forbidden',
      message: 'Acceso prohibido: se requiere la cabecera Authorization',
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({
      error: 'invalid_token',
      message: 'El token proporcionado es inválido o ha expirado',
    });
  }
}

module.exports = { requireAuthStrict400, requireAuthForbidden403 };
