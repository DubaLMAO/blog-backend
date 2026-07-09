const jwt = require('jsonwebtoken');


//Función para obtener el token enviado
function extractToken(req) {
  const header = req.headers.authorization;

  //Validamos el formato
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

//Función para poder proteger las rutas
function requireAuthStrict400(req, res, next) {
  const token = extractToken(req);

  //Si el cliente no envia el encabezado
  if (!token) {
    return res.status(400).json({
      error: 'missing_authorization_header',
      message: 'Se requiere la cabecera Authorization: Bearer <token>',
    });
  }

  try {

    //Verificar token
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({
      error: 'invalid_token',
      message: 'El token proporcionado es inválido o ha expirado',
    });
  }
}


//Función para cuando no existe el encabezado Authorization
function requireAuthForbidden403(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res.status(403).json({
      error: 'forbidden',
      message: 'Acceso prohibido: se requiere la cabecera Authorization',
    });
  }

  try {
    //Verificiación de JWT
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
