const bcrypt = require('bcryptjs');
const { User } = require('../models');

const SALT_ROUNDS = 12;


//Función información del usuario
async function me(req, res) {
  try {

    //Buscamos el usuario
    const user = await User.findByPk(req.user.sub);

    //Si el usuario ya no existe
    if (!user) {
      return res.status(401).json({
        error: 'user_not_found',
        message: 'El usuario asociado al token ya no existe',
      });
    }

    //Si ocurre alguna excepción
    return res.status(200).json({ user: user.toSafeJSON() });
  } catch (err) {
    console.error('me error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}

//Funcion para poder cambiar la contraseña
async function changePassword(req, res) {
  try {

    //Obtenemos datos de contraseña actual/nueva
    const { currentPassword, newPassword } = req.validatedBody;

    const user = await User.findByPk(req.user.sub);


    //Si el usuario no existe
    if (!user) {
      return res.status(401).json({
        error: 'user_not_found',
        message: 'El usuario asociado al token ya no existe',
      });
    }


    //Verificiación de contraseña actual
    const matches = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!matches) {
      return res.status(401).json({
        error: 'invalid_current_password',
        message: 'La contraseña actual es incorrecta',
      });
    }

    //Nuev9o hash para la contraseña nueva
    user.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await user.save();

    return res.status(200).json({
      message: 'Contraseña actualizada correctamente',
    });

    //Si ocurre alguna excepción
  } catch (err) {
    console.error('changePassword error:', err.message);
    return res.status(500).json({ error: 'internal_error', message: 'Error interno del servidor' });
  }
}

module.exports = { me, changePassword };
