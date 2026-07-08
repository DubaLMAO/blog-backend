require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const feedRoutes = require('./routes/feedRoutes');
const { generalLimiter } = require('./middlewares/rateLimiters');

const app = express();

// --- Seguridad HTTP básica ---
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.disable('x-powered-by');

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(generalLimiter);

// Archivos estáticos (fotos de perfil) servidos de forma controlada.
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// --- Rutas de la API ---
app.use('/', authRoutes);
app.use('/', userRoutes);
app.use('/', feedRoutes);

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'not_found', message: 'Recurso no encontrado' });
});

// Manejador de errores centralizado — nunca exponer stack traces al cliente.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.message === 'invalid_file_type') {
    return res.status(400).json({ error: 'invalid_file_type', message: 'Formato de imagen no permitido' });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'file_too_large', message: 'La imagen supera el tamaño máximo (5MB)' });
  }
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
});

module.exports = app;
