const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { signAccessToken } = require('../utils/token');

const SALT_ROUNDS = 12;


//Función de registro de usuario
async function register(req, res) {
  try {
    const { fullName, email, username, password } = req.validatedBody; //Datos
    const profilePhoto = req.file ? `/uploads/${req.file.filename}` : null; //Foto

    // Verificar si el correo o el nombre de usuario ya existen
    const existing = await User.findOne({
      where: { [require('sequelize').Op.or]: [{ email }, { username }] }, 
    });


    if (existing) {
      return res.status(400).json({
        error: 'user_already_exists',
        message: 'El correo o el nombre de usuario ya están registrados',
      });
    }

    //Hash de la contraseña antes de guardarla
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);


    //Crear el usuario en la base de datos
    await User.create({
      fullName,
      email,
      username,
      passwordHash,
      profilePhoto,
    });


    //Mensajes/alertas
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

//Función de inicio de sesión de usuario
async function login(req, res) {
  try {
    const { username, password } = req.validatedBody;

    const user = await User.findOne({ where: { username } });

    //Si no se encuentra el usuario, devolver error de credenciales inválidas
    if (!user) {
      return res.status(401).json({
        error: 'invalid_credentials',
        message: 'Usuario o contraseña incorrectos',
      });
    }

    //Comparar la contraseña proporcionada con el hash almacenado en la base de datos
    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        error: 'invalid_credentials',
        message: 'Usuario o contraseña incorrectos',
      });
    }

    //Generar token de acceso
    const tokenData = signAccessToken({ sub: user.id, username: user.username });
    return res.status(200).json(tokenData);
  } catch (err) {
    console.error('login error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}

module.exports = { register, login };
