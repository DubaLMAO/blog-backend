const rateLimit = require('express-rate-limit');


//Middleware oara proyteger rutas como la de login/register
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,

  //Si un cliente supera el límite permitido
  message: {
    error: 'too_many_requests',
    message: 'Demasiados intentos. Intenta de nuevo más tarde.',
  },
});

//Middleware que protege el resto de las rutas de la aplicación
const generalLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
  //Encabeazados
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { authLimiter, generalLimiter };
