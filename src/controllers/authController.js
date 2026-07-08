const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { signAccessToken } = require('../utils/token');

const SALT_ROUNDS = 12;

async function register(req, res) {
  try {
    const { fullName, email, username, password } = req.validatedBody;
    const profilePhoto = req.file ? `/uploads/${req.file.filename}` : null;

    const existing = await User.findOne({
      where: { [require('sequelize').Op.or]: [{ email }, { username }] },
    });

    if (existing) {
      return res.status(400).json({
        error: 'user_already_exists',
        message: 'El correo o el nombre de usuario ya están registrados',
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    await User.create({
      fullName,
      email,
      username,
      passwordHash,
      profilePhoto,
    });

    return res.status(201).json({
      message: 'Usuario registrado correctamente',
      redirect: '/login',
    });
  } catch (err) {
    if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        error: 'validation_error',
        message: 'Los datos proporcionados no son válidos',
      });
    }
    console.error('register error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}

async function login(req, res) {
  try {
    const { username, password } = req.validatedBody;

    const user = await User.findOne({ where: { username } });

    // Mensaje genérico: nunca revelar si fue el usuario o la contraseña.
    if (!user) {
      return res.status(401).json({
        error: 'invalid_credentials',
        message: 'Usuario o contraseña incorrectos',
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        error: 'invalid_credentials',
        message: 'Usuario o contraseña incorrectos',
      });
    }

    const tokenData = signAccessToken({ sub: user.id, username: user.username });
    return res.status(200).json(tokenData);
  } catch (err) {
    console.error('login error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}

module.exports = { register, login };
